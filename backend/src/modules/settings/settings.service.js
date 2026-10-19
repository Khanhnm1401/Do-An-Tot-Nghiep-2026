import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

export const getPublic = async () => {
  const keys = [
    'products_per_page',
    'home_featured_limit',
    'home_best_seller_limit',
    'home_new_limit',
    'show_stock_quantity',
    'shipping_fee',
    'free_shipping_threshold',
    'store_info',
    'bank_info',
  ];
  const rows = await prisma.setting.findMany({ where: { key: { in: keys } } });
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
};

export const getAll = async () => {
  const rows = await prisma.setting.findMany();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
};

export const upsertMany = async (payload) => {
  if (!payload || typeof payload !== 'object') {
    throw new ApiError(400, 'Dữ liệu cài đặt không hợp lệ');
  }

  await prisma.$transaction(
    Object.entries(payload).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        create: { key, value },
        update: { value },
      }),
    ),
  );

  return getAll();
};
