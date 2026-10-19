import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import ExcelJS from 'exceljs';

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
    SELECT p.id, p.name, p.sku,
           COALESCE(SUM(oi.quantity), 0)::int AS so_luong_ban,
           COALESCE(SUM(oi.line_total), 0)::numeric AS doanh_thu,
           COALESCE(SUM(oi.line_total - oi.cost_price * oi.quantity), 0)::numeric AS loi_nhuan
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    WHERE o.status = 'completed' AND o.completed_at BETWEEN ${from} AND ${to}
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
    SELECT c.id, c.name,
           COALESCE(SUM(oi.quantity), 0)::int AS so_luong_ban,
           COALESCE(SUM(oi.line_total), 0)::numeric AS doanh_thu
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    JOIN products p ON p.id = oi.product_id
    JOIN categories c ON c.id = p.category_id
    WHERE o.status = 'completed' AND o.completed_at BETWEEN ${from} AND ${to}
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
    WHERE status = 'completed' AND completed_at BETWEEN ${from} AND ${to}
    GROUP BY payment_method
  `;
  return rows.map((r) => ({
    method: r.method,
    orders: Number(r.so_don),
    revenue: Number(r.doanh_thu),
  }));
};

/** Báo cáo nhập – xuất – tồn theo kỳ */
export const inventoryPeriod = async (query) => {
  const { from, to } = parseRange(query);
  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    select: {
      id: true,
      sku: true,
      name: true,
      stockQuantity: true,
      costPrice: true,
    },
    orderBy: { name: 'asc' },
  });

  const movements = await prisma.stockMovement.findMany({
    where: { createdAt: { gte: from } },
    select: { productId: true, quantityChange: true, createdAt: true },
  });

  const rows = products.map((p) => {
    const afterTo = movements
      .filter((m) => m.productId === p.id && m.createdAt > to)
      .reduce((s, m) => s + m.quantityChange, 0);
    const inPeriod = movements.filter(
      (m) => m.productId === p.id && m.createdAt >= from && m.createdAt <= to,
    );
    const changeInPeriod = inPeriod.reduce((s, m) => s + m.quantityChange, 0);
    const imported = inPeriod
      .filter((m) => m.quantityChange > 0)
      .reduce((s, m) => s + m.quantityChange, 0);
    const exported = inPeriod
      .filter((m) => m.quantityChange < 0)
      .reduce((s, m) => s + Math.abs(m.quantityChange), 0);
    const closing = p.stockQuantity - afterTo;
    const opening = closing - changeInPeriod;

    return {
      productId: p.id,
      sku: p.sku,
      name: p.name,
      opening,
      imported,
      exported,
      closing,
      costPrice: Number(p.costPrice),
      closingValue: closing * Number(p.costPrice),
    };
  });

  return { from, to, items: rows };
};

export const exportExcel = async (query) => {
  const type = query.type || 'sales';
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'GlowSkin';

  if (type === 'inventory') {
    const data = await inventoryPeriod(query);
    const sheet = workbook.addWorksheet('Nhap-Xuat-Ton');
    sheet.columns = [
      { header: 'SKU', key: 'sku', width: 14 },
      { header: 'Sản phẩm', key: 'name', width: 40 },
      { header: 'Tồn đầu', key: 'opening', width: 12 },
      { header: 'Nhập', key: 'imported', width: 12 },
      { header: 'Xuất', key: 'exported', width: 12 },
      { header: 'Tồn cuối', key: 'closing', width: 12 },
      { header: 'Giá trị tồn', key: 'closingValue', width: 16 },
    ];
    data.items.forEach((r) => sheet.addRow(r));
  } else if (type === 'products') {
    const data = await salesByProduct(query);
    const sheet = workbook.addWorksheet('Theo-san-pham');
    sheet.columns = [
      { header: 'SKU', key: 'sku', width: 14 },
      { header: 'Sản phẩm', key: 'name', width: 40 },
      { header: 'SL bán', key: 'quantity', width: 12 },
      { header: 'Doanh thu', key: 'revenue', width: 16 },
      { header: 'Lợi nhuận', key: 'profit', width: 16 },
    ];
    data.forEach((r) => sheet.addRow(r));
  } else {
    const data = await salesByPeriod(query);
    const sheet = workbook.addWorksheet('Doanh-thu');
    sheet.columns = [
      { header: 'Kỳ', key: 'period', width: 22 },
      { header: 'Số đơn', key: 'orders', width: 12 },
      { header: 'SL bán', key: 'quantity', width: 12 },
      { header: 'Doanh thu', key: 'revenue', width: 16 },
      { header: 'Lợi nhuận', key: 'profit', width: 16 },
    ];
    data.series.forEach((r) =>
      sheet.addRow({
        ...r,
        period: r.period ? new Date(r.period).toISOString() : '',
      }),
    );
  }

  return workbook.xlsx.writeBuffer();
};
