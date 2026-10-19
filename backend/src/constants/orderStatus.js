export const ORDER_STATUS = {
  pending: 'pending',
  confirmed: 'confirmed',
  shipping: 'shipping',
  completed: 'completed',
  cancelled: 'cancelled',
  returned: 'returned',
};

export const ORDER_STATUS_LABEL = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  shipping: 'Đang giao',
  completed: 'Hoàn thành',
  cancelled: 'Đã huỷ',
  returned: 'Hoàn hàng',
};

/** Chuyển trạng thái hợp lệ: from -> [to...] */
export const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed', 'returned'],
  completed: [],
  cancelled: [],
  returned: [],
};
