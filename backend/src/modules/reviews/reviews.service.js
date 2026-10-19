import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

const refreshProductRating = async (productId) => {
  const agg = await prisma.review.aggregate({
    where: { productId, isHidden: false },
    _avg: { rating: true },
    _count: { _all: true },
  });
  await prisma.product.update({
    where: { id: productId },
    data: {
      ratingAvg: agg._avg.rating || 0,
      reviewCount: agg._count._all,
    },
  });
};

export const createReview = async (userId, { productId, orderCode, rating, content }) => {
  if (!rating || rating < 1 || rating > 5) {
    throw new ApiError(400, 'Đánh giá phải từ 1 đến 5 sao');
  }

  const order = await prisma.order.findFirst({
    where: { code: orderCode, userId, status: 'completed' },
    include: { items: true },
  });
  if (!order) throw new ApiError(400, 'Chỉ đánh giá sản phẩm trong đơn đã hoàn thành');

  const inOrder = order.items.some((i) => i.productId === Number(productId));
  if (!inOrder) throw new ApiError(400, 'Sản phẩm không thuộc đơn này');

  const exists = await prisma.review.findFirst({
    where: { userId, productId: Number(productId), orderId: order.id },
  });
  if (exists) throw new ApiError(409, 'Bạn đã đánh giá sản phẩm này cho đơn này');

  const review = await prisma.review.create({
    data: {
      userId,
      productId: Number(productId),
      orderId: order.id,
      rating: Number(rating),
      content: content || null,
    },
    include: { user: { select: { id: true, fullName: true } } },
  });

  await refreshProductRating(Number(productId));
  return review;
};

export const listByProduct = async (productId, query) => {
  const { page, limit, skip } = getPagination(query);
  const where = { productId: Number(productId), isHidden: false };
  if (query.rating) where.rating = Number(query.rating);

  const [total, items] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      include: { user: { select: { id: true, fullName: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
};

export const adminList = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.hidden === 'true') where.isHidden = true;
  if (query.hidden === 'false') where.isHidden = false;
  if (query.q) {
    where.OR = [
      { content: { contains: query.q, mode: 'insensitive' } },
      { product: { name: { contains: query.q, mode: 'insensitive' } } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.review.count({ where }),
    prisma.review.findMany({
      where,
      include: {
        user: { select: { id: true, fullName: true, email: true } },
        product: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
};

export const toggleHidden = async (id) => {
  const review = await prisma.review.findUnique({ where: { id: Number(id) } });
  if (!review) throw new ApiError(404, 'Không tìm thấy đánh giá');
  const updated = await prisma.review.update({
    where: { id: review.id },
    data: { isHidden: !review.isHidden },
  });
  await refreshProductRating(review.productId);
  return updated;
};
