import axiosClient from './axiosClient';

export const brandApi = {
  list: () => axiosClient.get('/brands'),
  getById: (id) => axiosClient.get(`/brands/${id}`),
};

export const adminBrandApi = {
  list: () => axiosClient.get('/admin/brands'),
  create: (payload) => axiosClient.post('/admin/brands', payload),
  update: (id, payload) => axiosClient.put(`/admin/brands/${id}`, payload),
  remove: (id) => axiosClient.delete(`/admin/brands/${id}`),
};
