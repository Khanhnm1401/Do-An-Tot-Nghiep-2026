/**
 * Smoke test pgvector RAG retrieve vs JSON cosine.
 *   node scripts/test-pgvector.mjs
 */
import dotenv from 'dotenv';
dotenv.config();

import { ensurePgvector, getPgvectorStatus, retrieveByPgvector } from '../src/ai/pgvector.js';
import { embedText } from '../src/ai/embedding.js';
import { retrieveContext, reindexProduct } from '../src/ai/rag.js';
import { prisma } from '../src/config/prisma.js';

const assert = (cond, msg) => {
  if (!cond) throw new Error(msg);
};

async function main() {
  console.log('=== test-pgvector ===');

  const ensured = await ensurePgvector();
  console.log('ensure ok:', ensured.ok, 'ext:', ensured.extension, 'col:', ensured.column);
  assert(ensured.ok, `pgvector chưa sẵn sàng: ${ensured.reason || ensured.error}`);

  const product = await prisma.product.findFirst({
    where: { isDeleted: false, isActive: true },
    select: { id: true, name: true },
  });
  assert(product, 'Không có sản phẩm để test');
  console.log('product:', product.id, product.name);

  const idx = await reindexProduct(product.id);
  console.log('reindex:', idx);
  assert(idx.count > 0, 'reindex không tạo chunk');
  assert(idx.pgvectorWritten > 0, 'dual-write embedding_vec thất bại');

  const query = product.name.split(/\s+/).slice(0, 4).join(' ') || 'kem dưỡng da';
  const { vector, model } = await embedText(query);
  console.log('embed model:', model, 'dim:', vector.length);

  const pgRows = await retrieveByPgvector({ productId: product.id, vector, topK: 5 });
  assert(Array.isArray(pgRows) && pgRows.length > 0, 'retrieveByPgvector rỗng');
  console.log(
    'pgvector top:',
    pgRows.map((r) => ({ id: r.id, type: r.chunkType, score: Number(r.score).toFixed(4) })),
  );

  const viaRag = await retrieveContext({ productId: product.id, query, topK: 3 });
  assert(viaRag.length > 0, 'retrieveContext rỗng');
  assert(
    viaRag.every((r) => r.backend === 'pgvector'),
    `retrieveContext phải dùng pgvector, nhận: ${viaRag.map((r) => r.backend).join(',')}`,
  );
  console.log(
    'rag backend:',
    viaRag.map((r) => r.backend),
    'scores:',
    viaRag.map((r) => Number(r.score).toFixed(4)),
  );

  // Catalog search (không filter productId)
  const catalog = await retrieveContext({ query: 'kem chống nắng', topK: 5 });
  console.log(
    'catalog hits:',
    catalog.length,
    catalog.slice(0, 3).map((c) => ({
      productId: c.productId,
      type: c.chunkType,
      backend: c.backend,
      score: Number(c.score).toFixed(4),
    })),
  );

  const status = await getPgvectorStatus();
  console.log('status:', {
    ready: status.ready,
    indexed: status.indexed,
    dim: status.dim,
  });

  console.log('OK');
}

main()
  .catch((e) => {
    console.error('FAIL:', e.message);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
