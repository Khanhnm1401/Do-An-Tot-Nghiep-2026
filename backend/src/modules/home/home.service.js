import { prisma } from '../../config/prisma.js';

const mapProduct = (p) => {
  const { costPrice: _cost, ...rest } = p;
  return {
    ...rest,
    originalPrice: Number(p.originalPrice),
    price: Number(p.price),
    ratingAvg: Number(p.ratingAvg),
  };
};

const productSelect = {
  include: {
    images: { orderBy: { sortOrder: 'asc' } },
    brand: true,
    category: true,
  },
};

export const getHome = async () => {
  const settings = await prisma.setting.findMany();
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]));

  const featuredLimit = Number(map.home_featured_limit ?? 8);
  const bestSellerLimit = Number(map.home_best_seller_limit ?? 8);
  const newLimit = Number(map.home_new_limit ?? 8);

  const baseWhere = { isActive: true, isDeleted: false };

  const [featured, bestSellers, newest, banners, categories] = await Promise.all([
    prisma.product.findMany({
      where: { ...baseWhere, isFeatured: true },
      ...productSelect,
      take: featuredLimit,
      orderBy: { updatedAt: 'desc' },
    }),
    prisma.product.findMany({
      where: baseWhere,
      ...productSelect,
      take: bestSellerLimit,
      orderBy: { soldCount: 'desc' },
    }),
    prisma.product.findMany({
      where: baseWhere,
      ...productSelect,
      take: newLimit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.banner.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: 'asc' },
      take: 8,
    }),
  ]);

  return {
    banners,
    categories,
    featured: featured.map(mapProduct),
    bestSellers: bestSellers.map(mapProduct),
    newest: newest.map(mapProduct),
    store: map.store_info || {},
  };
};
