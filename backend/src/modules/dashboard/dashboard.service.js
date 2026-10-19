import { prisma } from '../../config/prisma.js';

const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const getStats = async () => {
  const today = startOfDay();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const [
    ordersToday,
    revenueTodayAgg,
    productsSoldToday,
    newCustomersToday,
    pendingOrders,
    totalProducts,
    totalCustomers,
    lowStock,
  ] = await Promise.all([
    prisma.order.count({
      where: { createdAt: { gte: today, lt: tomorrow } },
    }),
    prisma.order.aggregate({
      where: {
        status: 'completed',
        completedAt: { gte: today, lt: tomorrow },
      },
      _sum: { total: true },
    }),
    prisma.orderItem.aggregate({
      where: {
        order: {
          status: 'completed',
          completedAt: { gte: today, lt: tomorrow },
        },
      },
      _sum: { quantity: true },
    }),
    prisma.user.count({
      where: { role: 'customer', createdAt: { gte: today, lt: tomorrow } },
    }),
    prisma.order.count({ where: { status: 'pending' } }),
    prisma.product.count({ where: { isDeleted: false } }),
    prisma.user.count({ where: { role: 'customer' } }),
    prisma.$queryRaw`
      SELECT id, name, stock_quantity as "stockQuantity", low_stock_threshold as "lowStockThreshold"
      FROM products
      WHERE is_deleted = false AND stock_quantity <= low_stock_threshold
      ORDER BY stock_quantity ASC
      LIMIT 10
    `,
  ]);

  return {
    today: {
      orders: ordersToday,
      revenue: Number(revenueTodayAgg._sum.total || 0),
      productsSold: productsSoldToday._sum.quantity || 0,
      newCustomers: newCustomersToday,
    },
    pendingOrders,
    totalProducts,
    totalCustomers,
    lowStock,
    revenueSeries: [],
  };
};
