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
