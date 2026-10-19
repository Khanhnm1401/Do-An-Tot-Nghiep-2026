import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

const PERIOD_MAP = {
  day: 'day',
  month: 'month',
  quarter: 'quarter',
  year: 'year',
};

const parseRange = (query) => {
  const to = query.to ? new Date(query.to) : new Date();
  const from = query.from
    ? new Date(query.from)
    : new Date(new Date().setMonth(to.getMonth() - 6));
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime())) {
    throw new ApiError(400, 'Khoảng thời gian không hợp lệ');
  }
  // inclusive end of day
  const toEnd = new Date(to);
  toEnd.setHours(23, 59, 59, 999);
  return { from, to: toEnd };
};

export const salesByPeriod = async (query) => {
  const period = PERIOD_MAP[query.period] || 'month';
  const { from, to } = parseRange(query);

  const rows = await prisma.$queryRawUnsafe(
    `
    SELECT date_trunc($1, o.completed_at) AS ky,
           COUNT(DISTINCT o.id)::int AS so_don,
           COALESCE(SUM(oi.quantity), 0)::int AS so_luong_ban,
           COALESCE(SUM(oi.line_total), 0)::numeric AS doanh_thu,
           COALESCE(SUM(oi.line_total - oi.cost_price * oi.quantity), 0)::numeric AS loi_nhuan
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    WHERE o.status = 'completed'
      AND o.completed_at BETWEEN $2 AND $3
    GROUP BY ky
    ORDER BY ky
    `,
    period,
    from,
    to,
  );

  return {
    period,
    from,
    to,
    series: rows.map((r) => ({
      period: r.ky,
      orders: Number(r.so_don),
      quantity: Number(r.so_luong_ban),
      revenue: Number(r.doanh_thu),
      profit: Number(r.loi_nhuan),
    })),
    totals: rows.reduce(
      (acc, r) => ({
        orders: acc.orders + Number(r.so_don),
        quantity: acc.quantity + Number(r.so_luong_ban),
        revenue: acc.revenue + Number(r.doanh_thu),
        profit: acc.profit + Number(r.loi_nhuan),
      }),
      { orders: 0, quantity: 0, revenue: 0, profit: 0 },
    ),
  };
};

export const salesByProduct = async (query) => {
  const { from, to } = parseRange(query);

  const rows = await prisma.$queryRaw`
    SELECT p.id,
           p.name,
           p.sku,
           COALESCE(SUM(oi.quantity), 0)::int AS so_luong_ban,
           COALESCE(SUM(oi.line_total), 0)::numeric AS doanh_thu,
           COALESCE(SUM(oi.line_total - oi.cost_price * oi.quantity), 0)::numeric AS loi_nhuan
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    WHERE o.status = 'completed'
      AND o.completed_at BETWEEN ${from} AND ${to}
    GROUP BY p.id, p.name, p.sku
    ORDER BY doanh_thu DESC
    LIMIT 50
  `;

  return rows.map((r) => ({
    productId: r.id,
    name: r.name,
    sku: r.sku,
    quantity: Number(r.so_luong_ban),
    revenue: Number(r.doanh_thu),
    profit: Number(r.loi_nhuan),
  }));
};

export const salesByCategory = async (query) => {
  const { from, to } = parseRange(query);

  const rows = await prisma.$queryRaw`
    SELECT c.id,
           c.name,
           COALESCE(SUM(oi.quantity), 0)::int AS so_luong_ban,
           COALESCE(SUM(oi.line_total), 0)::numeric AS doanh_thu
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    JOIN categories c ON c.id = p.category_id
    WHERE o.status = 'completed'
      AND o.completed_at BETWEEN ${from} AND ${to}
    GROUP BY c.id, c.name
    ORDER BY doanh_thu DESC
  `;

  return rows.map((r) => ({
    categoryId: r.id,
    name: r.name,
    quantity: Number(r.so_luong_ban),
    revenue: Number(r.doanh_thu),
  }));
};

export const paymentMethodStats = async (query) => {
  const { from, to } = parseRange(query);

  const rows = await prisma.$queryRaw`
    SELECT payment_method AS method,
           COUNT(*)::int AS so_don,
           COALESCE(SUM(total), 0)::numeric AS doanh_thu
    FROM orders
    WHERE status = 'completed'
      AND completed_at BETWEEN ${from} AND ${to}
    GROUP BY payment_method
  `;

  return rows.map((r) => ({
    method: r.method,
    orders: Number(r.so_don),
    revenue: Number(r.doanh_thu),
  }));
};
