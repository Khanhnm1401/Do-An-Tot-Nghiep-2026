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

export const update = async (id, data = {}) => {
  const voucher = await prisma.voucher.findUnique({ where: { id: Number(id) } });
  if (!voucher) throw new ApiError(404, 'Không tìm thấy voucher');

  const patch = {};
  if (data.type !== undefined) patch.type = data.type;
  if (data.value !== undefined && data.value !== null) patch.value = Number(data.value);
  if (data.maxDiscount !== undefined) {
    patch.maxDiscount = data.maxDiscount == null || data.maxDiscount === ''
      ? null
      : Number(data.maxDiscount);
  }
  if (data.minOrder !== undefined && data.minOrder !== null) {
    patch.minOrder = Number(data.minOrder);
  }
  if (data.usageLimit !== undefined) {
    patch.usageLimit =
      data.usageLimit == null || data.usageLimit === ''
        ? null
        : Number(data.usageLimit);
  }
  if (data.startAt !== undefined) {
    patch.startAt = data.startAt ? new Date(data.startAt) : null;
  }
  if (data.endAt !== undefined) {
    patch.endAt = data.endAt ? new Date(data.endAt) : null;
  }
  if (data.isActive !== undefined) patch.isActive = Boolean(data.isActive);

  if (!Object.keys(patch).length) {
    throw new ApiError(400, 'Không có trường nào để cập nhật');
  }

  try {
    const updated = await prisma.voucher.update({
      where: { id: voucher.id },
      data: patch,
    });
    return {
      ...updated,
      value: Number(updated.value),
      maxDiscount: updated.maxDiscount != null ? Number(updated.maxDiscount) : null,
      minOrder: Number(updated.minOrder),
    };
  } catch (e) {
    console.error('[voucher.update]', e);
    throw new ApiError(400, e?.message || 'Cập nhật voucher thất bại');
  }
};

export const remove = async (id) => {
  const voucherId = Number(id);
  const voucher = await prisma.voucher.findUnique({ where: { id: voucherId } });
  if (!voucher) throw new ApiError(404, 'Không tìm thấy voucher');

  try {
    await prisma.$transaction(async (tx) => {
      // Gỡ FK đơn hàng → cho phép xóa voucher đã từng dùng
      await tx.order.updateMany({
        where: { voucherId },
        data: { voucherId: null },
      });
      await tx.voucher.delete({ where: { id: voucherId } });
    });
  } catch (e) {
    console.error('[voucher.remove]', e);
    throw new ApiError(
      400,
      e?.code === 'P2003'
        ? 'Không xóa được vì voucher đang được tham chiếu. Hãy tắt Active thay vì xóa.'
        : e?.message || 'Xóa voucher thất bại',
    );
  }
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
