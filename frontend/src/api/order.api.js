import axiosClient from './axiosClient';

export const orderApi = {
  create: (payload) => axiosClient.post('/orders', payload),
  myOrders: (params) => axiosClient.get('/orders/my', { params }),
  getByCode: (code) => axiosClient.get(`/orders/${code}`),
  cancel: (code, reason) => axiosClient.post(`/orders/${code}/cancel`, { reason }),
  notifyPaid: (code) => axiosClient.post(`/orders/${code}/paid-notify`),
};

export const adminOrderApi = {
  list: (params) => axiosClient.get('/admin/orders', { params }),
  getById: (id) => axiosClient.get(`/admin/orders/${id}`),
  updateStatus: (id, payload) => axiosClient.patch(`/admin/orders/${id}/status`, payload),
  confirmPayment: (id) => axiosClient.patch(`/admin/orders/${id}/confirm-payment`),
};
