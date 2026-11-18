import axiosClient from './axiosClient';

export const productApi = {
  list: (params) => axiosClient.get('/products', { params }),
  suggest: (q) => axiosClient.get('/products/suggest', { params: { q } }),
  getBySlug: (slug) => axiosClient.get(`/products/${slug}`),
};

export const adminProductApi = {
  list: (params) => axiosClient.get('/admin/products', { params }),
  getById: (id) => axiosClient.get(`/admin/products/${id}`),
  create: (payload) => axiosClient.post('/admin/products', payload),
  update: (id, payload) => axiosClient.put(`/admin/products/${id}`, payload),
  remove: (id) => axiosClient.delete(`/admin/products/${id}`),
  restore: (id) => axiosClient.post(`/admin/products/${id}/restore`),
  toggleActive: (id) => axiosClient.patch(`/admin/products/${id}/toggle-active`),
  toggleFeatured: (id) => axiosClient.patch(`/admin/products/${id}/toggle-featured`),
};
