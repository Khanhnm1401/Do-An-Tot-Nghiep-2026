import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

export const list = async () =>
  prisma.voucher.findMany({ orderBy: { createdAt: 'desc' } }).then((rows) =>
    rows.map((v) => ({
      ...v,
      value: Number(v.value),
      maxDiscount: v.maxDiscount != null ? Number(v.maxDiscount) : null,
      minOrder: Number(v.minOrder),
    })),
  );

export const create = async (data) => {
  const code = String(data.code || '').trim().toUpperCase();
  if (!code) throw new ApiError(400, 'Thiếu mã voucher');
  const exists = await prisma.voucher.findUnique({ where: { code } });
  if (exists) throw new ApiError(409, 'Mã voucher đã tồn tại');

  const voucher = await prisma.voucher.create({
    data: {
      code,
      type: data.type || 'percent',
      value: Number(data.value),
      maxDiscount: data.maxDiscount != null ? Number(data.maxDiscount) : null,
      minOrder: Number(data.minOrder || 0),
      usageLimit: data.usageLimit != null ? Number(data.usageLimit) : null,
      startAt: data.startAt ? new Date(data.startAt) : null,
      endAt: data.endAt ? new Date(data.endAt) : null,
      isActive: data.isActive ?? true,
    },
  });
  return {
    ...voucher,
    value: Number(voucher.value),
    maxDiscount: voucher.maxDiscount != null ? Number(voucher.maxDiscount) : null,
    minOrder: Number(voucher.minOrder),
  };
};

export const update = async (id, data) => {
  const voucher = await prisma.voucher.findUnique({ where: { id: Number(id) } });
  if (!voucher) throw new ApiError(404, 'Không tìm thấy voucher');
  const updated = await prisma.voucher.update({
    where: { id: voucher.id },
    data: {
      type: data.type ?? voucher.type,
      value: data.value != null ? Number(data.value) : voucher.value,
      maxDiscount:
        data.maxDiscount !== undefined
          ? data.maxDiscount == null
            ? null
            : Number(data.maxDiscount)
          : voucher.maxDiscount,
      minOrder: data.minOrder != null ? Number(data.minOrder) : voucher.minOrder,
      usageLimit:
        data.usageLimit !== undefined
          ? data.usageLimit == null
            ? null
            : Number(data.usageLimit)
          : voucher.usageLimit,
      startAt: data.startAt !== undefined ? (data.startAt ? new Date(data.startAt) : null) : voucher.startAt,
      endAt: data.endAt !== undefined ? (data.endAt ? new Date(data.endAt) : null) : voucher.endAt,
      isActive: data.isActive ?? voucher.isActive,
    },
  });
  return {
    ...updated,
    value: Number(updated.value),
    maxDiscount: updated.maxDiscount != null ? Number(updated.maxDiscount) : null,
    minOrder: Number(updated.minOrder),
  };
};

export const remove = async (id) => {
  await prisma.voucher.delete({ where: { id: Number(id) } });
};

export const applyVoucher = async (code, subtotal) => {
  const voucher = await prisma.voucher.findUnique({
    where: { code: String(code || '').trim().toUpperCase() },
  });
  if (!voucher || !voucher.isActive) {
    throw new ApiError(400, 'Mã giảm giá không hợp lệ');
  }
  const now = new Date();
  if (voucher.startAt && now < voucher.startAt) {
    throw new ApiError(400, 'Mã giảm giá chưa đến hạn dùng');
  }
  if (voucher.endAt && now > voucher.endAt) {
    throw new ApiError(400, 'Mã giảm giá đã hết hạn');
  }
  if (voucher.usageLimit != null && voucher.usedCount >= voucher.usageLimit) {
    throw new ApiError(400, 'Mã giảm giá đã hết lượt dùng');
  }
  if (Number(subtotal) < Number(voucher.minOrder)) {
    throw new ApiError(
      400,
      `Đơn tối thiểu ${Number(voucher.minOrder).toLocaleString('vi-VN')}đ`,
    );
  }

  let discount =
    voucher.type === 'percent'
      ? Math.round((Number(subtotal) * Number(voucher.value)) / 100)
      : Number(voucher.value);
  if (voucher.maxDiscount != null) {
    discount = Math.min(discount, Number(voucher.maxDiscount));
  }
  discount = Math.min(discount, Number(subtotal));

  return {
    voucherId: voucher.id,
    code: voucher.code,
    discount,
    type: voucher.type,
    value: Number(voucher.value),
  };
};
