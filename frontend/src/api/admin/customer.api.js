import axiosClient from '../axiosClient';

export const customerApi = {
  list: (params) => axiosClient.get('/admin/customers', { params }),
  toggleActive: (id) => axiosClient.patch(`/admin/customers/${id}/toggle-active`),
  orders: (id) => axiosClient.get(`/admin/customers/${id}/orders`),
};
