/** Đồng bộ với backend/src/constants/orderStatus.js */
export const ALLOWED_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['shipping', 'cancelled'],
  shipping: ['completed', 'returned'],
  completed: [],
  cancelled: [],
  returned: [],
};
