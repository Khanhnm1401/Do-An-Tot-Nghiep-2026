import { prisma } from '../config/prisma.js';
import { paymentStatusOnCancel } from '../modules/orders/orders.service.js';

/**
 * Đồng bộ paymentStatus cho đơn đã huỷ nhưng còn awaiting_payment (data cũ).
 */
export const normalizeCancelledPayments = async () => {
  const result = await prisma.order.updateMany({
    where: {
      status: { in: ['cancelled', 'returned'] },
      paymentStatus: 'awaiting_payment',
    },
    data: { paymentStatus: 'unpaid' },
  });
  if (result.count > 0) {
    console.log(`[cron] Đã chuẩn hoá paymentStatus cho ${result.count} đơn đã huỷ`);
  }
  return result;
};

/**
 * Huỷ đơn chuyển khoản còn pending + awaiting_payment quá 24 giờ.
 * Đơn pending chưa trừ kho nên không cần hoàn tồn.
 */
export const cancelExpiredBankOrders = async () => {
  await normalizeCancelledPayments();

  const deadline = new Date(Date.now() - 24 * 60 * 60 * 1000);

  const expired = await prisma.order.findMany({
    where: {
      paymentMethod: 'bank_transfer',
      status: 'pending',
      paymentStatus: 'awaiting_payment',
      createdAt: { lt: deadline },
    },
  });

  let cancelled = 0;
  for (const order of expired) {
    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: {
          status: 'cancelled',
          cancelReason: 'Tự huỷ: quá 24 giờ chưa chuyển khoản',
          paymentStatus: paymentStatusOnCancel(order.paymentStatus),
        },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: 'pending',
          toStatus: 'cancelled',
          changedBy: null,
          note: 'Cron tự huỷ đơn CK quá hạn 24h',
        },
      });
    });
    cancelled += 1;
  }

  if (cancelled > 0) {
    console.log(`[cron] Đã huỷ ${cancelled} đơn chuyển khoản quá hạn`);
  }
  return { cancelled };
};
