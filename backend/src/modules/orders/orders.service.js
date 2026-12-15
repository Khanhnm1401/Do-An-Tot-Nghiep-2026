import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { generateOrderCode } from '../../utils/generateCode.js';
import { buildVietQrUrl } from '../../utils/vietqr.js';
import { ALLOWED_TRANSITIONS } from '../../constants/orderStatus.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';
import { exportForSale, restoreForOrder } from '../stock/stock.service.js';
import { applyVoucher } from '../vouchers/vouchers.service.js';
import {
  orderCreatedEmailHtml,
  orderStatusEmailHtml,
  orderPurchaseConfirmedEmailHtml,
  sendMail,
} from '../../services/mail.service.js';

const notifyCustomer = (email, subject, html, orderCode) => {
  if (!email) {
    console.warn(`[mail] Đơn ${orderCode || '?'} không có email khách — bỏ qua`);
    return;
  }
  sendMail({ to: email, subject, html }).catch(() => {});
};

const statusLabelVi = (s) =>
  ({
    pending: 'Chờ xác nhận',
    confirmed: 'Đã xác nhận',
    shipping: 'Đang giao',
    completed: 'Hoàn thành',
    cancelled: 'Đã huỷ',
    returned: 'Trả hàng',
  })[s] || s;

/** Khi huỷ đơn: paid → refunded; awaiting_payment/unpaid → unpaid (xoá “chờ CK”). */
export const paymentStatusOnCancel = (current) =>
  current === 'paid' ? 'refunded' : 'unpaid';

const mapMoney = (order, { includeCost = false } = {}) => ({
  ...order,
  subtotal: Number(order.subtotal),
  shippingFee: Number(order.shippingFee),
  discount: Number(order.discount),
  total: Number(order.total),
  items: order.items?.map((i) => {
    const { costPrice, ...rest } = i;
    const mapped = {
      ...rest,
      price: Number(i.price),
      lineTotal: Number(i.lineTotal),
    };
    if (includeCost) mapped.costPrice = Number(costPrice);
    return mapped;
  }),
});

const withQr = async (order, opts) => {
  const mapped = mapMoney(order, opts);
  if (
    mapped.paymentMethod === 'bank_transfer' &&
    ['awaiting_payment', 'unpaid'].includes(mapped.paymentStatus) &&
    mapped.status === 'pending'
  ) {
    const bankRow = await prisma.setting.findUnique({ where: { key: 'bank_info' } });
    const bank = bankRow?.value || {};
    mapped.qrUrl = buildVietQrUrl({
      amount: mapped.total,
      addInfo: mapped.code,
      accountName: bank.account_name,
      bankId: bank.bank_id,
      accountNo: bank.account_no,
    });
  }
  return mapped;
};

const getSettingNumber = async (key, fallback) => {
  const row = await prisma.setting.findUnique({ where: { key } });
  if (row == null) return fallback;
  return Number(row.value);
};

const addHistory = (tx, { orderId, fromStatus, toStatus, changedBy, note }) =>
  tx.orderStatusHistory.create({
    data: { orderId, fromStatus, toStatus, changedBy, note },
  });

const orderInclude = {
  items: true,
  statusHistory: { orderBy: { createdAt: 'asc' } },
  user: { select: { id: true, fullName: true, email: true, phone: true } },
};

export const createOrder = async (userId, payload, user = null) => {
  if (user?.role === 'admin') {
    throw new ApiError(
      403,
      'Tài khoản quản trị không được đặt hàng trên storefront. Dùng tài khoản khách để demo.',
    );
  }

  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: { include: { images: { where: { isMain: true }, take: 1 } } },
    },
  });

  if (!cartItems.length) throw new ApiError(400, 'Giỏ hàng trống');

  for (const item of cartItems) {
    const p = item.product;
    if (!p.isActive || p.isDeleted) {
      throw new ApiError(400, `Sản phẩm "${p.name}" không còn bán`);
    }
    if (p.stockQuantity < item.quantity) {
      throw new ApiError(400, `Sản phẩm "${p.name}" không đủ tồn kho`);
    }
  }

  const subtotal = cartItems.reduce(
    (s, i) => s + Number(i.product.price) * i.quantity,
    0,
  );
  const shippingFeeBase = await getSettingNumber('shipping_fee', 30000);
  const freeThreshold = await getSettingNumber('free_shipping_threshold', 500000);
  const shippingFee = subtotal >= freeThreshold ? 0 : shippingFeeBase;

  let discount = 0;
  let voucherId = null;
  if (payload.voucherCode) {
    const applied = await applyVoucher(payload.voucherCode, subtotal);
    discount = applied.discount;
    voucherId = applied.voucherId;
  }

  const total = Math.max(0, subtotal + shippingFee - discount);

  const paymentMethod = payload.paymentMethod;
  const paymentStatus =
    paymentMethod === 'bank_transfer' ? 'awaiting_payment' : 'unpaid';

  const code = await generateOrderCode();

  const order = await prisma.$transaction(async (tx) => {
    const created = await tx.order.create({
      data: {
        code,
        userId,
        receiverName: payload.receiverName,
        phone: payload.phone,
        address: payload.address,
        note: payload.note || null,
        subtotal,
        shippingFee,
        discount,
        total,
        voucherId,
        paymentMethod,
        paymentStatus,
        status: 'pending',
        items: {
          create: cartItems.map((i) => ({
            productId: i.productId,
            productName: i.product.name,
            productImage: i.product.images?.[0]?.imageUrl || null,
            price: i.product.price,
            costPrice: i.product.costPrice,
            quantity: i.quantity,
            lineTotal: Number(i.product.price) * i.quantity,
          })),
        },
      },
      include: { items: true },
    });

    if (voucherId) {
      await tx.voucher.update({
        where: { id: voucherId },
        data: { usedCount: { increment: 1 } },
      });
    }

    await addHistory(tx, {
      orderId: created.id,
      fromStatus: null,
      toStatus: 'pending',
      changedBy: userId,
      note: 'Khách đặt hàng',
    });

    await tx.cartItem.deleteMany({ where: { userId } });
    return created;
  });

  const full = await withQr(
    await prisma.order.findUnique({
      where: { id: order.id },
      include: orderInclude,
    }),
  );

  const customerEmail = full.user?.email;
  if (customerEmail) {
    sendMail({
      to: customerEmail,
      subject: `[GlowSkin] Đặt hàng thành công — ${full.code}`,
      html: orderCreatedEmailHtml(full),
    }).catch(() => {});
  }

  return full;
};

export const myOrders = async (userId, query) => {
  const { page, limit, skip } = getPagination(query);
  const where = { userId };
  if (query.status) where.status = query.status;

  const [total, items] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    items: items.map(mapMoney),
    meta: paginationMeta(total, page, limit),
  };
};

export const getByCodeForUser = async (userId, code) => {
  const order = await prisma.order.findFirst({
    where: { code, userId },
    include: orderInclude,
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');

  const reviewed = await prisma.review.findMany({
    where: { orderId: order.id, userId },
    select: { productId: true },
  });
  const withQrOrder = await withQr(order);
  return {
    ...withQrOrder,
    reviewedProductIds: reviewed.map((r) => r.productId),
  };
};

export const cancelByCustomer = async (userId, code, reason) => {
  const order = await prisma.order.findFirst({
    where: { code, userId },
    include: { items: true },
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');
  if (order.status !== 'pending') {
    throw new ApiError(400, 'Chỉ huỷ được đơn đang chờ xác nhận');
  }

  const updated = await prisma.$transaction(async (tx) => {
    const result = await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'cancelled',
        cancelReason: reason || 'Khách huỷ đơn',
        paymentStatus: paymentStatusOnCancel(order.paymentStatus),
      },
      include: orderInclude,
    });
    await addHistory(tx, {
      orderId: order.id,
      fromStatus: 'pending',
      toStatus: 'cancelled',
      changedBy: userId,
      note: reason || 'Khách huỷ đơn',
    });
    return result;
  });

  return mapMoney(updated);
};

export const notifyPaid = async (userId, code) => {
  const order = await prisma.order.findFirst({ where: { code, userId } });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');
  if (order.paymentMethod !== 'bank_transfer') {
    throw new ApiError(400, 'Đơn này không phải chuyển khoản');
  }
  if (order.status !== 'pending') {
    throw new ApiError(400, 'Đơn không còn ở trạng thái chờ thanh toán');
  }
  // Giữ awaiting_payment; admin sẽ xác nhận. Chỉ ghi note lịch sử.
  await prisma.orderStatusHistory.create({
    data: {
      orderId: order.id,
      fromStatus: order.status,
      toStatus: order.status,
      changedBy: userId,
      note: 'Khách báo đã chuyển khoản',
    },
  });
  return getByCodeForUser(userId, code);
};

export const adminList = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {};
  if (query.status) where.status = query.status;
  if (query.paymentMethod) where.paymentMethod = query.paymentMethod;
  if (query.paymentStatus) where.paymentStatus = query.paymentStatus;
  if (query.q) {
    where.OR = [
      { code: { contains: query.q, mode: 'insensitive' } },
      { phone: { contains: query.q } },
      { receiverName: { contains: query.q, mode: 'insensitive' } },
    ];
  }

  const [total, items] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: {
        items: true,
        user: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    items: items.map((o) => mapMoney(o, { includeCost: true })),
    meta: paginationMeta(total, page, limit),
  };
};

export const adminGetById = async (id) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: orderInclude,
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');
  return await withQr(order, { includeCost: true });
};

export const confirmPayment = async (adminId, id, note) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');
  if (order.paymentMethod !== 'bank_transfer') {
    throw new ApiError(400, 'Chỉ áp dụng cho đơn chuyển khoản');
  }
  if (order.paymentStatus === 'paid') {
    throw new ApiError(400, 'Đơn đã được thanh toán');
  }

  const shouldConfirm = order.status === 'pending';
  const nextStatus = shouldConfirm ? 'confirmed' : order.status;

  const updated = await prisma.$transaction(async (tx) => {
    if (shouldConfirm) {
      await exportForSale(tx, {
        orderId: order.id,
        orderCode: order.code,
        items: order.items,
        adminId: adminId || null,
      });
    }
    const result = await tx.order.update({
      where: { id },
      data: {
        paymentStatus: 'paid',
        paidAt: new Date(),
        ...(shouldConfirm
          ? { status: 'confirmed', confirmedAt: new Date() }
          : {}),
      },
      include: orderInclude,
    });
    await addHistory(tx, {
      orderId: id,
      fromStatus: order.status,
      toStatus: nextStatus,
      changedBy: adminId || null,
      note:
        note ||
        (shouldConfirm
          ? 'Xác nhận đã nhận tiền CK → đơn chuyển sang Đã xác nhận'
          : 'Admin xác nhận đã nhận tiền chuyển khoản'),
    });
    return result;
  });

  const mapped = mapMoney(updated, { includeCost: true });
  notifyCustomer(
    mapped.user?.email,
    `[GlowSkin] Xác nhận mua hàng thành công — ${mapped.code}`,
    orderPurchaseConfirmedEmailHtml(mapped),
    mapped.code,
  );

  return mapped;
};

/** Tìm mã DH...... trong nội dung chuyển khoản (SePay / Casso) */
export const extractOrderCode = (text = '') => {
  const m = String(text).toUpperCase().match(/DH\d{6,}/);
  return m ? m[0] : null;
};

export const confirmPaymentByTransfer = async ({ content, amount, source }) => {
  const code = extractOrderCode(content);
  if (!code) {
    return { matched: false, message: 'Không tìm thấy mã đơn trong nội dung CK' };
  }

  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) {
    return { matched: false, message: `Không có đơn ${code}` };
  }
  if (order.paymentStatus === 'paid') {
    return { matched: true, alreadyPaid: true, orderCode: code };
  }
  if (order.paymentMethod !== 'bank_transfer' || order.status === 'cancelled') {
    return { matched: false, message: `Đơn ${code} không hợp lệ để xác nhận CK` };
  }
  // Bắt buộc có số tiền và đủ (hoặc dư) so với tổng đơn — tránh mark paid khi thiếu/không gửi amount
  if (amount == null || amount === '' || Number.isNaN(Number(amount))) {
    return {
      matched: true,
      rejected: true,
      reason: 'missing_amount',
      orderCode: code,
      expected: Number(order.total),
      message: 'Webhook thiếu số tiền chuyển khoản — từ chối xác nhận',
    };
  }
  if (Number(amount) < Number(order.total)) {
    return {
      matched: true,
      underpaid: true,
      orderCode: code,
      expected: Number(order.total),
      received: Number(amount),
    };
  }

  await confirmPayment(null, order.id, `Webhook ${source || 'bank'}: ${content}`);
  return { matched: true, paid: true, orderCode: code, orderId: order.id };
};

export const updateStatus = async (adminId, id, { status, note, cancelReason }) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });
  if (!order) throw new ApiError(404, 'Không tìm thấy đơn hàng');

  const allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (!allowed.includes(status)) {
    throw new ApiError(
      400,
      `Không thể chuyển từ "${order.status}" sang "${status}"`,
    );
  }

  if (status === 'confirmed') {
    if (
      order.paymentMethod === 'bank_transfer' &&
      order.paymentStatus !== 'paid'
    ) {
      throw new ApiError(400, 'Đơn chuyển khoản phải thanh toán trước khi xác nhận');
    }
  }

  const updated = await prisma.$transaction(async (tx) => {
    if (status === 'confirmed') {
      await exportForSale(tx, {
        orderId: order.id,
        orderCode: order.code,
        items: order.items,
        adminId,
      });
    }

    if (
      (status === 'cancelled' || status === 'returned') &&
      ['confirmed', 'shipping'].includes(order.status)
    ) {
      await restoreForOrder(tx, {
        orderId: order.id,
        orderCode: order.code,
        items: order.items,
        adminId,
        reason: cancelReason || note || status,
      });
    }

    const data = {
      status,
      cancelReason:
        status === 'cancelled'
          ? cancelReason || note || 'Admin huỷ đơn'
          : order.cancelReason,
    };

    if (status === 'confirmed') data.confirmedAt = new Date();
    if (status === 'completed') {
      data.completedAt = new Date();
      if (order.paymentMethod === 'cod') {
        data.paymentStatus = 'paid';
        data.paidAt = new Date();
      }
    }
    if (status === 'cancelled') {
      data.paymentStatus = paymentStatusOnCancel(order.paymentStatus);
    }
    if (status === 'returned' && order.paymentStatus === 'paid') {
      data.paymentStatus = 'refunded';
    }

    const result = await tx.order.update({
      where: { id },
      data,
      include: orderInclude,
    });

    await addHistory(tx, {
      orderId: id,
      fromStatus: order.status,
      toStatus: status,
      changedBy: adminId,
      note: note || cancelReason || null,
    });

    return result;
  });

  const mapped = mapMoney(updated, { includeCost: true });
  const customerEmail = mapped.user?.email;

  // Admin xác nhận đơn (COD / sau khi đủ điều kiện) → email cảm ơn mua hàng
  if (status === 'confirmed') {
    notifyCustomer(
      customerEmail,
      `[GlowSkin] Xác nhận mua hàng thành công — ${mapped.code}`,
      orderPurchaseConfirmedEmailHtml(mapped),
      mapped.code,
    );
  } else {
    notifyCustomer(
      customerEmail,
      `[GlowSkin] Cập nhật đơn ${mapped.code} — ${statusLabelVi(mapped.status)}`,
      orderStatusEmailHtml(mapped, order.status),
      mapped.code,
    );
  }

  return mapped;
};
