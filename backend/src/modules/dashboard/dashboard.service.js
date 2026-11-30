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

  // Doanh thu 14 ngày gần nhất (đơn completed theo completedAt) — key theo ngày local
  const dateKey = (d) => {
    const x = startOfDay(d);
    const y = x.getFullYear();
    const m = String(x.getMonth() + 1).padStart(2, '0');
    const day = String(x.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const seriesStart = startOfDay();
  seriesStart.setDate(seriesStart.getDate() - 13);
  const completedInRange = await prisma.order.findMany({
    where: {
      status: 'completed',
      completedAt: { gte: seriesStart },
    },
    select: { completedAt: true, total: true },
  });

  const byDay = new Map();
  for (let i = 0; i < 14; i += 1) {
    const d = new Date(seriesStart);
    d.setDate(seriesStart.getDate() + i);
    byDay.set(dateKey(d), 0);
  }
  for (const o of completedInRange) {
    if (!o.completedAt) continue;
    const key = dateKey(o.completedAt);
    if (byDay.has(key)) {
      byDay.set(key, byDay.get(key) + Number(o.total || 0));
    }
  }
  const revenueSeries = [...byDay.entries()].map(([date, revenue]) => ({
    date,
    revenue,
  }));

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
    revenueSeries,
  };
};
