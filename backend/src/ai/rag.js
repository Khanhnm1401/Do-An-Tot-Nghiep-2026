import { prisma } from '../config/prisma.js';
import { cosineSimilarity, embedText } from './embedding.js';
import {
  ensurePgvector,
  isPgvectorReady,
  retrieveByPgvector,
  writeEmbeddingVec,
} from './pgvector.js';

const buildChunks = (product) => {
  const chunks = [];
  const base = [
    `Tên: ${product.name}`,
    product.brand?.name ? `Thương hiệu: ${product.brand.name}` : null,
    product.category?.name ? `Danh mục: ${product.category.name}` : null,
    `Giá: ${product.price}`,
  ]
    .filter(Boolean)
    .join('. ');

  chunks.push({ chunkType: 'overview', content: base });

  if (product.description) {
    chunks.push({ chunkType: 'description', content: product.description });
  }
  if (product.ingredients) {
    chunks.push({ chunkType: 'ingredients', content: `Thành phần: ${product.ingredients}` });
  }
  if (product.uses) {
    chunks.push({ chunkType: 'uses', content: `Công dụng: ${product.uses}` });
  }
  if (product.skinType) {
    chunks.push({ chunkType: 'skin_type', content: `Loại da phù hợp: ${product.skinType}` });
  }
  if (product.howToUse) {
    chunks.push({ chunkType: 'how_to_use', content: `Cách dùng: ${product.howToUse}` });
  }

  for (const review of product.reviews || []) {
    if (review.content) {
      chunks.push({
        chunkType: 'review',
        content: `Đánh giá ${review.rating}/5: ${review.content}`,
      });
    }
  }

  return chunks;
};

export const reindexProduct = async (productId) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, isDeleted: false },
    include: {
      brand: true,
      category: true,
      reviews: { where: { isHidden: false }, take: 30 },
    },
  });
  if (!product) return { count: 0 };

  const parts = buildChunks(product);
  await prisma.productChunk.deleteMany({ where: { productId } });

  const pgReady = await isPgvectorReady();
  let vecWritten = 0;

  for (const part of parts) {
    const { vector } = await embedText(part.content);
    const row = await prisma.productChunk.create({
      data: {
        productId,
        chunkType: part.chunkType,
        content: part.content,
        embedding: vector,
      },
    });
    if (pgReady) {
      try {
        const ok = await writeEmbeddingVec(row.id, vector);
        if (ok) vecWritten += 1;
      } catch (e) {
        console.warn('writeEmbeddingVec', row.id, e.message);
      }
    }
  }

  return {
    count: parts.length,
    productId,
    pgvectorWritten: vecWritten,
    backend: pgReady ? 'pgvector+json' : 'json',
  };
};

export const reindexAll = async () => {
  await ensurePgvector().catch(() => null);

  const products = await prisma.product.findMany({
    where: { isDeleted: false, isActive: true },
    select: { id: true },
  });
  let total = 0;
  let vecTotal = 0;
  for (const p of products) {
    const r = await reindexProduct(p.id);
    total += r.count;
    vecTotal += r.pgvectorWritten || 0;
  }
  return {
    products: products.length,
    chunks: total,
    pgvectorChunks: vecTotal,
    backend: (await isPgvectorReady()) ? 'pgvector+json' : 'json',
  };
};

const retrieveJsonCosine = async ({ productId, vector, topK }) => {
  const chunks = await prisma.productChunk.findMany({
    where: productId ? { productId } : undefined,
    take: 500,
  });

  return chunks
    .map((c) => ({
      ...c,
      score: cosineSimilarity(vector, Array.isArray(c.embedding) ? c.embedding : []),
      backend: 'json-cosine',
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
};

export const retrieveContext = async ({ productId, query, topK = 5 }) => {
  const { vector } = await embedText(query);

  const fromPg = await retrieveByPgvector({ productId, vector, topK });
  if (Array.isArray(fromPg) && fromPg.length) {
    return fromPg;
  }

  // pgvector sẵn sàng nhưng chưa có embedding_vec → fallback JSON rồi thử lại sau reindex
  let ranked = await retrieveJsonCosine({ productId, vector, topK });

  if (!ranked.length && productId) {
    await reindexProduct(productId);
    const again = await retrieveByPgvector({ productId, vector, topK });
    if (Array.isArray(again) && again.length) return again;
    return retrieveJsonCosine({ productId, vector, topK });
  }

  return ranked;
};

export const formatContext = (chunks = []) =>
  chunks
    .map((c, i) => `[${i + 1}] (${c.chunkType}, score=${c.score?.toFixed?.(3) || '?'})\n${c.content}`)
    .join('\n\n');

export const getRagBackendStatus = async () => {
  const status = await ensurePgvector();
  return {
    mode: status.ok ? 'pgvector' : 'json-cosine',
    pgvector: status,
    embeddingDim: status.dim || 768,
  };
};
