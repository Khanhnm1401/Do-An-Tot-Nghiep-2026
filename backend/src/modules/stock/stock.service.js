import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateIssueCode, generateReceiptCode } from '../../utils/generateStockCode.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

const mapReceipt = (r) => ({
  ...r,
  totalAmount: Number(r.totalAmount),
  items: r.items?.map((i) => ({
    ...i,
    unitCost: Number(i.unitCost),
  })),
});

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
  const [total, items] = await Promise.all([
    prisma.stockReceipt.count(),
    prisma.stockReceipt.findMany({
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

    for (const item of items) {
      const product = await tx.product.findUnique({
        where: { id: Number(item.productId) },
      });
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
          refId: created.id,
          createdBy: adminId,
          note: `Nhập kho ${code}`,
        },
      });
    }

    return created;
  });

  return mapReceipt(receipt);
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
