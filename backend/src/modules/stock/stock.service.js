import ExcelJS from 'exceljs';
import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateIssueCode, generateReceiptCode } from '../../utils/generateStockCode.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { generateJson } from '../../ai/llm.js';

const mapReceipt = (r) => ({
  ...r,
  totalAmount: Number(r.totalAmount),
  items: r.items?.map((i) => ({
    ...i,
    unitCost: Number(i.unitCost),
  })),
});

const applyReceiptToStock = async (tx, receipt, adminId) => {
  for (const item of receipt.items) {
    const product = await tx.product.findUnique({ where: { id: item.productId } });
    if (!product || product.isDeleted) {
      throw new ApiError(404, `Sản phẩm #${item.productId} không tồn tại`);
    }
    const newCost = updateCostPrice(
      product.stockQuantity,
      product.costPrice,
      item.quantity,
      item.unitCost,
    );
    const updated = await tx.product.update({
      where: { id: product.id },
      data: {
        stockQuantity: { increment: Number(item.quantity) },
        costPrice: newCost,
      },
    });
    await tx.stockMovement.create({
      data: {
        productId: product.id,
        type: 'import',
        quantityChange: Number(item.quantity),
        stockAfter: updated.stockQuantity,
        refType: 'receipt',
        refId: receipt.id,
        createdBy: adminId,
        note: `Nhập kho ${receipt.code}`,
      },
    });
  }
};

/** Weighted average cost after import */
const updateCostPrice = (oldQty, oldCost, addQty, addCost) => {
  const oq = Number(oldQty);
  const oc = Number(oldCost);
  const aq = Number(addQty);
  const ac = Number(addCost);
  const totalQty = oq + aq;
  if (totalQty <= 0) return ac;
  return Math.round((oq * oc + aq * ac) / totalQty);
};

export const listSuppliers = async () =>
  prisma.supplier.findMany({ orderBy: { name: 'asc' } });

export const createSupplier = async (data) =>
  prisma.supplier.create({
    data: {
      name: data.name,
      phone: data.phone || null,
      email: data.email || null,
      address: data.address || null,
    },
  });

export const listInventory = async (query) => {
  const { page, limit, skip } = getPagination(query, 50);
  const where = { isDeleted: false };
  if (query.lowStock === 'true') {
    // filtered in raw-ish way via findMany then filter is messy; use queryRaw or approximate
  }

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        images: { where: { isMain: true }, take: 1 },
        category: true,
        brand: true,
      },
      orderBy: { stockQuantity: 'asc' },
      skip,
      take: limit,
    }),
  ]);

  let mapped = items.map((p) => ({
    id: p.id,
    sku: p.sku,
    name: p.name,
    stockQuantity: p.stockQuantity,
    lowStockThreshold: p.lowStockThreshold,
    costPrice: Number(p.costPrice),
    stockValue: Number(p.costPrice) * p.stockQuantity,
    isLow: p.stockQuantity <= p.lowStockThreshold,
    category: p.category?.name,
    brand: p.brand?.name,
    imageUrl: p.images?.[0]?.imageUrl,
  }));

  if (query.lowStock === 'true') {
    mapped = mapped.filter((p) => p.isLow);
  }

  return { items: mapped, meta: paginationMeta(total, page, limit) };
};

export const listReceipts = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.source) where.source = query.source;
  const [total, items] = await Promise.all([
    prisma.stockReceipt.count({ where }),
    prisma.stockReceipt.findMany({
      where,
      include: {
        supplier: true,
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items: items.map(mapReceipt), meta: paginationMeta(total, page, limit) };
};

export const getReceipt = async (id) => {
  const receipt = await prisma.stockReceipt.findUnique({
    where: { id },
    include: {
      supplier: true,
      items: { include: { product: { select: { id: true, name: true, sku: true } } } },
    },
  });
  if (!receipt) throw new ApiError(404, 'Không tìm thấy phiếu nhập');
  return mapReceipt(receipt);
};

export const createReceipt = async (adminId, payload) => {
  const items = payload.items || [];
  if (!items.length) throw new ApiError(400, 'Phiếu nhập cần ít nhất 1 sản phẩm');

  for (const item of items) {
    if (!item.productId || !item.quantity || item.quantity <= 0) {
      throw new ApiError(400, 'Số lượng nhập không hợp lệ');
    }
    if (item.unitCost == null || Number(item.unitCost) < 0) {
      throw new ApiError(400, 'Giá nhập không hợp lệ');
    }
  }

  const asDraft = payload.status === 'draft' || payload.asDraft === true;
  const code = await generateReceiptCode();
  const totalAmount = items.reduce(
    (s, i) => s + Number(i.quantity) * Number(i.unitCost),
    0,
  );

  const receipt = await prisma.$transaction(async (tx) => {
    const created = await tx.stockReceipt.create({
      data: {
        code,
        supplierId: payload.supplierId ? Number(payload.supplierId) : null,
        createdBy: adminId,
        totalAmount,
        note: payload.note || null,
        status: asDraft ? 'draft' : 'approved',
        source: payload.source || 'manual',
        aiSummary: payload.aiSummary || null,
        approvedAt: asDraft ? null : new Date(),
        approvedBy: asDraft ? null : adminId,
        items: {
          create: items.map((i) => ({
            productId: Number(i.productId),
            quantity: Number(i.quantity),
            unitCost: Number(i.unitCost),
          })),
        },
      },
      include: {
        supplier: true,
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    if (!asDraft) {
      await applyReceiptToStock(tx, created, adminId);
    }

    return created;
  });

  return mapReceipt(receipt);
};

export const approveReceipt = async (adminId, id) => {
  const receipt = await prisma.stockReceipt.findUnique({
    where: { id: Number(id) },
    include: {
      supplier: true,
      items: { include: { product: { select: { id: true, name: true, sku: true } } } },
    },
  });
  if (!receipt) throw new ApiError(404, 'Không tìm thấy phiếu nhập');
  if (receipt.status !== 'draft') {
    throw new ApiError(400, 'Chỉ duyệt được phiếu ở trạng thái chờ duyệt');
  }

  const updated = await prisma.$transaction(async (tx) => {
    await applyReceiptToStock(tx, receipt, adminId);
    return tx.stockReceipt.update({
      where: { id: receipt.id },
      data: {
        status: 'approved',
        approvedAt: new Date(),
        approvedBy: adminId,
      },
      include: {
        supplier: true,
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });
  });

  return mapReceipt(updated);
};

export const rejectReceipt = async (adminId, id, reason) => {
  const receipt = await prisma.stockReceipt.findUnique({ where: { id: Number(id) } });
  if (!receipt) throw new ApiError(404, 'Không tìm thấy phiếu nhập');
  if (receipt.status !== 'draft') {
    throw new ApiError(400, 'Chỉ từ chối được phiếu chờ duyệt');
  }
  const updated = await prisma.stockReceipt.update({
    where: { id: receipt.id },
    data: {
      status: 'rejected',
      note: [receipt.note, reason ? `Từ chối: ${reason}` : 'Admin từ chối phiếu AI']
        .filter(Boolean)
        .join(' | '),
      approvedBy: adminId,
      approvedAt: new Date(),
    },
    include: {
      supplier: true,
      items: { include: { product: { select: { id: true, name: true, sku: true } } } },
    },
  });
  return mapReceipt(updated);
};

/** Thống kê bán hàng + tồn để AI / cảnh báo */
export const getInventoryInsights = async (days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - Number(days || 30));

  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    select: {
      id: true,
      sku: true,
      name: true,
      stockQuantity: true,
      lowStockThreshold: true,
      costPrice: true,
      soldCount: true,
      price: true,
    },
    orderBy: { name: 'asc' },
  });

  const soldRows = await prisma.$queryRaw`
    SELECT oi.product_id AS "productId",
           COALESCE(SUM(oi.quantity), 0)::int AS qty
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.status = 'completed'
      AND o.completed_at >= ${since}
    GROUP BY oi.product_id
  `;
  const soldMap = Object.fromEntries(
    soldRows.map((r) => [Number(r.productId), Number(r.qty)]),
  );

  const periodDays = Number(days) || 30;
  const items = products.map((p) => {
    const soldPeriod = soldMap[p.id] || 0;
    const dailyAvg = soldPeriod / periodDays;
    const daysOfStock =
      dailyAvg > 0 ? Math.round(p.stockQuantity / dailyAvg) : p.stockQuantity > 0 ? 999 : 0;
    // Gợi ý nhập: đủ bán ~21 ngày hoặc ít nhất gấp đôi ngưỡng thấp
    const targetCover = Math.max(Math.ceil(dailyAvg * 21), p.lowStockThreshold * 2, 10);
    const suggestQty = Math.max(0, targetCover - p.stockQuantity);
    let tag = 'normal';
    if (soldPeriod >= 5 && (p.stockQuantity <= p.lowStockThreshold || daysOfStock <= 14)) {
      tag = 'hot_restock'; // bán chạy / cần nhập
    } else if (soldPeriod === 0 && p.stockQuantity > p.lowStockThreshold) {
      tag = 'slow'; // bán chậm
    } else if (soldPeriod > 0 && soldPeriod < 3 && p.stockQuantity > p.lowStockThreshold * 3) {
      tag = 'slow';
    } else if (p.stockQuantity <= p.lowStockThreshold) {
      tag = 'low';
    }

    return {
      productId: p.id,
      sku: p.sku,
      name: p.name,
      stockQuantity: p.stockQuantity,
      lowStockThreshold: p.lowStockThreshold,
      costPrice: Number(p.costPrice),
      price: Number(p.price),
      soldPeriod,
      dailyAvg: Math.round(dailyAvg * 100) / 100,
      daysOfStock,
      suggestQty,
      tag,
    };
  });

  const alerts = items
    .filter((i) => i.tag === 'slow' || i.tag === 'low' || i.tag === 'hot_restock')
    .map((i) => ({
      productId: i.productId,
      sku: i.sku,
      name: i.name,
      stockQuantity: i.stockQuantity,
      soldPeriod: i.soldPeriod,
      tag: i.tag,
      message:
        i.tag === 'hot_restock'
          ? `Bán chạy (${i.soldPeriod} sp/${periodDays} ngày) — tồn ${i.stockQuantity}, nên nhập thêm ~${i.suggestQty}`
          : i.tag === 'slow'
            ? `Bán chậm/không chạy (${i.soldPeriod} sp/${periodDays} ngày) — còn tồn ${i.stockQuantity}, cân nhắc giảm nhập hoặc khuyến mãi`
            : `Sắp hết hàng — tồn ${i.stockQuantity} ≤ ngưỡng ${i.lowStockThreshold}`,
    }));

  return { days: periodDays, items, alerts };
};

export const exportInventoryExcel = async () => {
  const products = await prisma.product.findMany({
    where: { isDeleted: false },
    include: { category: true, brand: true },
    orderBy: { name: 'asc' },
  });
  const insights = await getInventoryInsights(30);
  const tagMap = Object.fromEntries(insights.items.map((i) => [i.productId, i]));

  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'GlowSkin';
  const sheet = workbook.addWorksheet('Ton-kho');
  sheet.columns = [
    { header: 'SKU', key: 'sku', width: 14 },
    { header: 'Sản phẩm', key: 'name', width: 40 },
    { header: 'Danh mục', key: 'category', width: 18 },
    { header: 'Thương hiệu', key: 'brand', width: 16 },
    { header: 'Tồn kho', key: 'stockQuantity', width: 12 },
    { header: 'Ngưỡng thấp', key: 'lowStockThreshold', width: 12 },
    { header: 'Giá vốn', key: 'costPrice', width: 14 },
    { header: 'Giá trị tồn', key: 'stockValue', width: 14 },
    { header: 'SL bán 30 ngày', key: 'soldPeriod', width: 14 },
    { header: 'Gợi ý nhập', key: 'suggestQty', width: 12 },
    { header: 'Nhãn AI', key: 'tag', width: 14 },
  ];

  products.forEach((p) => {
    const insight = tagMap[p.id] || {};
    sheet.addRow({
      sku: p.sku,
      name: p.name,
      category: p.category?.name || '',
      brand: p.brand?.name || '',
      stockQuantity: p.stockQuantity,
      lowStockThreshold: p.lowStockThreshold,
      costPrice: Number(p.costPrice),
      stockValue: Number(p.costPrice) * p.stockQuantity,
      soldPeriod: insight.soldPeriod ?? 0,
      suggestQty: insight.suggestQty ?? 0,
      tag: insight.tag || 'normal',
    });
  });

  return workbook.xlsx.writeBuffer();
};

export const aiSuggestImport = async (adminId, query = {}) => {
  const days = Number(query.days || 30);
  const insights = await getInventoryInsights(days);
  const candidates = insights.items.filter(
    (i) => i.tag === 'hot_restock' || i.tag === 'low' || i.suggestQty > 0,
  );
  const slowAlerts = insights.alerts.filter((a) => a.tag === 'slow');

  const compact = insights.items.map((i) => ({
    productId: i.productId,
    sku: i.sku,
    name: i.name,
    stock: i.stockQuantity,
    threshold: i.lowStockThreshold,
    soldPeriod: i.soldPeriod,
    suggestQty: i.suggestQty,
    tag: i.tag,
    costPrice: i.costPrice,
  }));

  const { data: ai, model } = await generateJson({
    system: `Bạn là trợ lý quản lý kho mỹ phẩm. Dựa trên tồn kho và doanh số, đề xuất phiếu nhập hợp lý.
Chỉ trả JSON: {
  "summary": "tóm tắt ngắn",
  "importItems": [{"productId": number, "quantity": number, "reason": "string"}],
  "slowWarnings": [{"productId": number, "message": "string"}]
}
Chỉ đề xuất nhập cho hàng bán chạy hoặc sắp hết. Quantity phải > 0 và hợp lý (không quá 5 lần suggestQty nếu có).`,
    user: `Kỳ ${days} ngày gần đây:\n${JSON.stringify(compact)}`,
    mockFactory: () => ({
      summary: `AI đề xuất nhập ${candidates.length} mặt hàng bán chạy/sắp hết; cảnh báo ${slowAlerts.length} mặt hàng bán chậm.`,
      importItems: candidates
        .filter((c) => c.suggestQty > 0)
        .slice(0, 15)
        .map((c) => ({
          productId: c.productId,
          quantity: c.suggestQty,
          reason:
            c.tag === 'hot_restock'
              ? `Bán chạy (${c.soldPeriod}/${days} ngày), tồn ${c.stockQuantity}`
              : `Tồn thấp / dưới ngưỡng, gợi ý nhập ${c.suggestQty}`,
        })),
      slowWarnings: slowAlerts.map((a) => ({
        productId: a.productId,
        message: a.message,
      })),
    }),
  });

  const productMap = Object.fromEntries(insights.items.map((i) => [i.productId, i]));
  const importItems = (ai.importItems || [])
    .map((it) => {
      const p = productMap[Number(it.productId)];
      if (!p) return null;
      const qty = Math.max(1, Math.min(Number(it.quantity) || p.suggestQty || 10, 500));
      return {
        productId: p.productId,
        quantity: qty,
        unitCost: p.costPrice || 0,
        reason: it.reason || '',
        name: p.name,
        sku: p.sku,
      };
    })
    .filter(Boolean);

  let receipt = null;
  if (importItems.length) {
    const noteLines = importItems
      .map((i) => `${i.sku}: +${i.quantity}${i.reason ? ` (${i.reason})` : ''}`)
      .join('; ');
    receipt = await createReceipt(adminId, {
      asDraft: true,
      source: 'ai',
      aiSummary: ai.summary || null,
      note: `Phiếu đề xuất AI (${model}). ${noteLines}`.slice(0, 2000),
      items: importItems.map((i) => ({
        productId: i.productId,
        quantity: i.quantity,
        unitCost: i.unitCost,
      })),
    });
  }

  return {
    model,
    days,
    summary: ai.summary,
    receipt,
    suggestedItems: importItems,
    slowWarnings: ai.slowWarnings?.length
      ? ai.slowWarnings
      : slowAlerts.map((a) => ({ productId: a.productId, message: a.message })),
    alerts: insights.alerts,
  };
};

export const listIssues = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.type) where.type = query.type;

  const [total, items] = await Promise.all([
    prisma.stockIssue.count({ where }),
    prisma.stockIssue.findMany({
      where,
      include: {
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);
  return { items, meta: paginationMeta(total, page, limit) };
};

export const createIssue = async (adminId, payload) => {
  const items = payload.items || [];
  if (!items.length) throw new ApiError(400, 'Phiếu xuất cần ít nhất 1 sản phẩm');
  if (!['damaged', 'return_supplier', 'sale'].includes(payload.type)) {
    throw new ApiError(400, 'Loại xuất không hợp lệ');
  }

  const code = await generateIssueCode();

  const issue = await prisma.$transaction(async (tx) => {
    const created = await tx.stockIssue.create({
      data: {
        code,
        type: payload.type,
        createdBy: adminId,
        note: payload.note || null,
        items: {
          create: items.map((i) => ({
            productId: Number(i.productId),
            quantity: Number(i.quantity),
          })),
        },
      },
      include: {
        items: { include: { product: { select: { id: true, name: true, sku: true } } } },
      },
    });

    for (const item of items) {
      const qty = Number(item.quantity);
      const { count } = await tx.product.updateMany({
        where: { id: Number(item.productId), stockQuantity: { gte: qty }, isDeleted: false },
        data: { stockQuantity: { decrement: qty } },
      });
      if (count === 0) {
        throw new ApiError(400, `Sản phẩm #${item.productId} không đủ tồn kho`);
      }
      const product = await tx.product.findUnique({ where: { id: Number(item.productId) } });
      await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: 'export',
          quantityChange: -qty,
          stockAfter: product.stockQuantity,
          refType: 'issue',
          refId: created.id,
          createdBy: adminId,
          note: payload.note || `Xuất kho ${code}`,
        },
      });
    }

    return created;
  });

  return issue;
};

export const adjustStock = async (adminId, { productId, actualQuantity, note }) => {
  if (actualQuantity == null || actualQuantity < 0) {
    throw new ApiError(400, 'Số lượng thực tế không hợp lệ');
  }
  if (!note) throw new ApiError(400, 'Bắt buộc nhập lý do điều chỉnh');

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.findFirst({
      where: { id: Number(productId), isDeleted: false },
    });
    if (!product) throw new ApiError(404, 'Không tìm thấy sản phẩm');

    const diff = Number(actualQuantity) - product.stockQuantity;
    const updated = await tx.product.update({
      where: { id: product.id },
      data: { stockQuantity: Number(actualQuantity) },
    });

    await tx.stockMovement.create({
      data: {
        productId: product.id,
        type: 'adjust',
        quantityChange: diff,
        stockAfter: updated.stockQuantity,
        refType: 'adjust',
        createdBy: adminId,
        note,
      },
    });

    return {
      productId: product.id,
      name: product.name,
      before: product.stockQuantity,
      after: updated.stockQuantity,
      change: diff,
    };
  });
};

export const listMovements = async (query) => {
  const { page, limit, skip } = getPagination(query, 30);
  const where = {};
  if (query.productId) where.productId = Number(query.productId);

  const [total, items] = await Promise.all([
    prisma.stockMovement.count({ where }),
    prisma.stockMovement.findMany({
      where,
      include: { product: { select: { id: true, name: true, sku: true } } },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return { items, meta: paginationMeta(total, page, limit) };
};

/** Gọi từ orders khi xác nhận đơn – trừ kho + phiếu xuất bán + movement */
export const exportForSale = async (tx, { orderId, orderCode, items, adminId }) => {
  const code = `PX${String(Date.now()).slice(-8)}`;
  const issue = await tx.stockIssue.create({
    data: {
      code,
      type: 'sale',
      orderId,
      createdBy: adminId || null,
      note: `Xuất bán đơn ${orderCode}`,
      items: {
        create: items.map((i) => ({
          productId: i.productId,
          quantity: i.quantity,
        })),
      },
    },
  });

  for (const item of items) {
    const { count } = await tx.product.updateMany({
      where: { id: item.productId, stockQuantity: { gte: item.quantity } },
      data: {
        stockQuantity: { decrement: item.quantity },
        soldCount: { increment: item.quantity },
      },
    });
    if (count === 0) {
      throw new ApiError(400, `Sản phẩm "${item.productName}" không đủ tồn kho`);
    }
    const product = await tx.product.findUnique({ where: { id: item.productId } });
    await tx.stockMovement.create({
      data: {
        productId: item.productId,
        type: 'export',
        quantityChange: -item.quantity,
        stockAfter: product.stockQuantity,
        refType: 'order',
        refId: orderId,
        createdBy: adminId || null,
        note: `Xuất bán ${orderCode}`,
      },
    });
  }

  return issue;
};

export const restoreForOrder = async (tx, { orderId, orderCode, items, adminId, reason }) => {
  for (const item of items) {
    const updated = await tx.product.update({
      where: { id: item.productId },
      data: {
        stockQuantity: { increment: item.quantity },
        soldCount: { decrement: item.quantity },
      },
    });
    await tx.stockMovement.create({
      data: {
        productId: item.productId,
        type: 'return',
        quantityChange: item.quantity,
        stockAfter: updated.stockQuantity,
        refType: 'order',
        refId: orderId,
        createdBy: adminId || null,
        note: reason || `Hoàn kho đơn ${orderCode}`,
      },
    });
  }
};
