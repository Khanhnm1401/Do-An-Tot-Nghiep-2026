import axiosClient from '../axiosClient';

export const voucherApi = {
  list: () => axiosClient.get('/admin/vouchers'),
  create: (data) => axiosClient.post('/admin/vouchers', data),
  update: (id, data) => axiosClient.put(`/admin/vouchers/${id}`, data),
  remove: (id) => axiosClient.delete(`/admin/vouchers/${id}`),
};
