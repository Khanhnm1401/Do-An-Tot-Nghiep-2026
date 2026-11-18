import cron from 'node-cron';
import {
  cancelExpiredBankOrders,
  normalizeCancelledPayments,
} from './cancelExpiredOrders.js';

export const startJobs = () => {
  // Chuẩn hoá data lệch payment/status ngay khi boot (demo ổn định)
  normalizeCancelledPayments().catch((err) =>
    console.error('[boot] normalizeCancelledPayments:', err.message),
  );

  // Mỗi 15 phút
  cron.schedule('*/15 * * * *', async () => {
    try {
      await cancelExpiredBankOrders();
    } catch (err) {
      console.error('[cron] Lỗi huỷ đơn quá hạn:', err.message);
    }
  });

  console.log('[cron] Đã đăng ký: huỷ đơn CK quá 24h (mỗi 15 phút)');
};
