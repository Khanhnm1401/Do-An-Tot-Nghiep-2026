import { prisma } from '../config/prisma.js';
import { cosineSimilarity, embedText } from './embedding.js';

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

  for (const part of parts) {
    const { vector } = await embedText(part.content);
    await prisma.productChunk.create({
      data: {
        productId,
        chunkType: part.chunkType,
        content: part.content,
        embedding: vector,
      },
    });
  }

  return { count: parts.length, productId };
};

export const reindexAll = async () => {
  const products = await prisma.product.findMany({
    where: { isDeleted: false, isActive: true },
    select: { id: true },
  });
  let total = 0;
  for (const p of products) {
    const r = await reindexProduct(p.id);
    total += r.count;
  }
  return { products: products.length, chunks: total };
};

export const retrieveContext = async ({ productId, query, topK = 5 }) => {
  const { vector } = await embedText(query);
  const chunks = await prisma.productChunk.findMany({
    where: productId ? { productId } : undefined,
    take: 200,
  });

  const ranked = chunks
    .map((c) => ({
      ...c,
      score: cosineSimilarity(vector, Array.isArray(c.embedding) ? c.embedding : []),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);

  // Nếu chưa index, lấy text thô từ sản phẩm
  if (!ranked.length && productId) {
    await reindexProduct(productId);
    return retrieveContext({ productId, query, topK });
  }

  return ranked;
};

export const formatContext = (chunks = []) =>
  chunks
    .map((c, i) => `[${i + 1}] (${c.chunkType}, score=${c.score?.toFixed?.(3) || '?'})\n${c.content}`)
    .join('\n\n');
