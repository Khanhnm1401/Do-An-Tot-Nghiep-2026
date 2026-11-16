/**
 * Bật extension vector, tạo cột embedding_vec + HNSW, backfill từ JSON.
 * Chạy sau khi docker compose đã dùng image pgvector/pgvector:pg16.
 *
 *   node scripts/setup-pgvector.mjs
 *   node scripts/setup-pgvector.mjs --reindex
 */
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';
import { ensurePgvector, backfillEmbeddingVec } from '../src/ai/pgvector.js';
import { reindexAll } from '../src/ai/rag.js';

dotenv.config();

const prisma = new PrismaClient();
const wantReindex = process.argv.includes('--reindex');

async function main() {
  console.log('=== setup-pgvector ===');

  const avail = await prisma.$queryRawUnsafe(
    "SELECT name, default_version FROM pg_available_extensions WHERE name='vector'",
  );
  console.log('available:', avail);
  if (!avail?.length) {
    throw new Error(
      'Extension vector không có. Đổi docker-compose image → pgvector/pgvector:pg16, rồi: docker compose up -d',
    );
  }

  const ensured = await ensurePgvector();
  console.log('ensure:', {
    ok: ensured.ok,
    extension: ensured.extension,
    column: ensured.column,
    indexed: ensured.indexed,
    reason: ensured.reason,
  });
  if (!ensured.ok) {
    throw new Error(ensured.reason || 'ensurePgvector failed');
  }

  const backfill = await backfillEmbeddingVec({ limit: 5000 });
  console.log('backfill:', backfill);

  const stats = await prisma.$queryRawUnsafe(
    `SELECT
       COUNT(*)::int AS total,
       COUNT(embedding_vec)::int AS with_vec
     FROM product_chunks`,
  );
  console.log('chunks:', stats[0]);

  if (wantReindex) {
    console.log('Reindex toàn bộ (embedding 768 + dual-write)...');
    const result = await reindexAll();
    console.log('reindex:', result);
  } else {
    console.log('Gợi ý: node scripts/setup-pgvector.mjs --reindex  (đồng bộ dim 768)');
  }

  console.log('OK');
}

main()
  .catch((e) => {
    console.error('FAIL:', e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
