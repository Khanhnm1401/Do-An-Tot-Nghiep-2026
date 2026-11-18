export const ORDER_STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
  returned: 'Hoàn hàng',
};

export const ORDER_STATUS_COLOR = {
  pending: 'gold',
  confirmed: 'blue',
  shipping: 'processing',
  completed: 'success',
  cancelled: 'default',
  returned: 'magenta',
};

export const PAYMENT_STATUS_LABEL = {
  unpaid: 'Chưa thanh toán',
  awaiting_payment: 'Chờ chuyển khoản',
  paid: 'Đã thanh toán',
  refunded: 'Đã hoàn tiền',
};

export const PAYMENT_METHOD_LABEL = {
  cod: 'COD – Thanh toán khi nhận hàng',
  bank_transfer: 'Chuyển khoản trước',
};

/**
 * Rule hiển thị:
 * - Đơn huỷ/hoàn: awaiting → “Không áp dụng”; paid → hoàn tiền.
 * - COD đã xác nhận nhưng chưa completed: “COD — thu khi giao”.
 * - Bank: chỉ confirmed khi đã paid (backend enforce).
 */
export const displayPaymentStatus = (order) => {
  if (!order) return '—';
  const { status, paymentStatus, paymentMethod } = order;

  if (status === 'cancelled' || status === 'returned') {
    if (paymentStatus === 'refunded') return PAYMENT_STATUS_LABEL.refunded;
    if (paymentStatus === 'paid') return 'Đã thanh toán (cần hoàn)';
    return 'Không áp dụng (đơn đã huỷ)';
  }

  if (
    paymentMethod === 'cod' &&
    paymentStatus === 'unpaid' &&
    ['confirmed', 'shipping'].includes(status)
  ) {
    return 'COD — thu khi giao';
  }

  return PAYMENT_STATUS_LABEL[paymentStatus] || paymentStatus || '—';
};
