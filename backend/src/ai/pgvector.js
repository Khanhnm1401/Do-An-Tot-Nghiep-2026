import { prisma } from '../config/prisma.js';
import { EMBEDDING_DIM, toPgVectorLiteral } from './embedding.js';

let cache = {
  checkedAt: 0,
  ready: false,
  extension: false,
  column: false,
  indexed: false,
  error: null,
};

const CACHE_MS = 30_000;

const refreshCache = async () => {
  const now = Date.now();
  if (cache.checkedAt && now - cache.checkedAt < CACHE_MS) return cache;

  try {
    const avail = await prisma.$queryRawUnsafe(
      "SELECT 1 AS ok FROM pg_available_extensions WHERE name = 'vector' LIMIT 1",
    );
    const extensionAvailable = Array.isArray(avail) && avail.length > 0;

    const installed = await prisma.$queryRawUnsafe(
      "SELECT extversion FROM pg_extension WHERE extname = 'vector' LIMIT 1",
    );
    const extension = Array.isArray(installed) && installed.length > 0;

    const cols = await prisma.$queryRawUnsafe(
      `SELECT 1 AS ok
       FROM information_schema.columns
       WHERE table_name = 'product_chunks' AND column_name = 'embedding_vec'
       LIMIT 1`,
    );
    const column = Array.isArray(cols) && cols.length > 0;

    let indexed = false;
    if (column) {
      const idx = await prisma.$queryRawUnsafe(
        `SELECT 1 AS ok FROM pg_indexes
         WHERE tablename = 'product_chunks'
           AND indexname = 'product_chunks_embedding_vec_hnsw_idx'
         LIMIT 1`,
      );
      indexed = Array.isArray(idx) && idx.length > 0;
    }

    cache = {
      checkedAt: now,
      ready: Boolean(extension && column),
      extensionAvailable,
      extension,
      column,
      indexed,
      error: null,
      dim: EMBEDDING_DIM,
    };
  } catch (e) {
    cache = {
      checkedAt: now,
      ready: false,
      extensionAvailable: false,
      extension: false,
      column: false,
      indexed: false,
      error: e.message,
      dim: EMBEDDING_DIM,
    };
  }
  return cache;
};

/** Tạo extension + cột + HNSW nếu image Docker đã có pgvector. Idempotent. */
export const ensurePgvector = async () => {
  const before = await refreshCache();
  if (!before.extensionAvailable && !before.extension) {
    return {
      ok: false,
      reason:
        'Extension vector không có trên Postgres hiện tại. Đổi docker-compose image sang pgvector/pgvector:pg16 rồi docker compose up -d.',
      ...before,
    };
  }

  try {
    await prisma.$executeRawUnsafe('CREATE EXTENSION IF NOT EXISTS vector');
    await prisma.$executeRawUnsafe(
      `ALTER TABLE product_chunks
       ADD COLUMN IF NOT EXISTS embedding_vec vector(${EMBEDDING_DIM})`,
    );
    // HNSW cho cosine distance (<=>). Bỏ qua nếu chưa có dữ liệu / bản pgvector cũ.
    try {
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS product_chunks_embedding_vec_hnsw_idx
         ON product_chunks
         USING hnsw (embedding_vec vector_cosine_ops)`,
      );
    } catch (idxErr) {
      console.warn('pgvector HNSW index:', idxErr.message);
    }

    cache.checkedAt = 0;
    const after = await refreshCache();
    return { ok: after.ready, ...after };
  } catch (e) {
    cache.checkedAt = 0;
    return { ok: false, reason: e.message, error: e.message };
  }
};

export const getPgvectorStatus = async () => refreshCache();

export const isPgvectorReady = async () => {
  const s = await refreshCache();
  return Boolean(s.ready);
};

/** Ghi dual-write vector sau khi Prisma đã lưu JSON embedding. */
export const writeEmbeddingVec = async (chunkId, vector) => {
  if (!(await isPgvectorReady())) return false;
  const literal = toPgVectorLiteral(vector);
  if (!literal) return false;
  await prisma.$executeRawUnsafe(
    `UPDATE product_chunks
     SET embedding_vec = $1::vector
     WHERE id = $2`,
    literal,
    Number(chunkId),
  );
  return true;
};

/**
 * Retrieve top-k bằng chỉ mục pgvector (cosine distance <=>).
 * Trả null nếu chưa sẵn sàng / lỗi → caller fallback JSON cosine.
 */
export const retrieveByPgvector = async ({ productId, vector, topK = 5 }) => {
  if (!(await isPgvectorReady())) return null;
  const literal = toPgVectorLiteral(vector);
  if (!literal) return null;

  const limit = Math.max(1, Math.min(50, Number(topK) || 5));
  const pid = productId != null ? Number(productId) : null;

  try {
    const rows = pid
      ? await prisma.$queryRawUnsafe(
          `SELECT id, product_id AS "productId", chunk_type AS "chunkType",
                  content, created_at AS "createdAt",
                  (1 - (embedding_vec <=> $1::vector))::float AS score
           FROM product_chunks
           WHERE embedding_vec IS NOT NULL AND product_id = $2
           ORDER BY embedding_vec <=> $1::vector
           LIMIT $3`,
          literal,
          pid,
          limit,
        )
      : await prisma.$queryRawUnsafe(
          `SELECT id, product_id AS "productId", chunk_type AS "chunkType",
                  content, created_at AS "createdAt",
                  (1 - (embedding_vec <=> $1::vector))::float AS score
           FROM product_chunks
           WHERE embedding_vec IS NOT NULL
           ORDER BY embedding_vec <=> $1::vector
           LIMIT $2`,
          literal,
          limit,
        );

    if (!Array.isArray(rows)) return [];
    return rows.map((r) => ({
      id: Number(r.id),
      productId: Number(r.productId),
      chunkType: r.chunkType,
      content: r.content,
      createdAt: r.createdAt,
      score: Number(r.score) || 0,
      backend: 'pgvector',
    }));
  } catch (e) {
    console.warn('pgvector retrieve fallback JSON:', e.message);
    return null;
  }
};

/** Backfill embedding_vec từ cột JSON cho chunk chưa có vector. */
export const backfillEmbeddingVec = async ({ limit = 500 } = {}) => {
  if (!(await isPgvectorReady())) {
    return { updated: 0, skipped: true, reason: 'pgvector not ready' };
  }

  const rows = await prisma.$queryRawUnsafe(
    `SELECT id, embedding
     FROM product_chunks
     WHERE embedding_vec IS NULL
     ORDER BY id
     LIMIT $1`,
    Math.max(1, Math.min(5000, Number(limit) || 500)),
  );

  let updated = 0;
  for (const row of rows) {
    const emb = row.embedding;
    const arr = typeof emb === 'string' ? JSON.parse(emb) : emb;
    if (!Array.isArray(arr) || !arr.length) continue;
    const ok = await writeEmbeddingVec(row.id, arr);
    if (ok) updated += 1;
  }
  return { updated, total: rows.length };
};
