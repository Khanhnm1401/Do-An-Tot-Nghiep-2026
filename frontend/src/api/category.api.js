import axiosClient from './axiosClient';

export const categoryApi = {
  tree: () => axiosClient.get('/categories'),
};

export const adminCategoryApi = {
  list: () => axiosClient.get('/admin/categories'),
  create: (payload) => axiosClient.post('/admin/categories', payload),
  update: (id, payload) => axiosClient.put(`/admin/categories/${id}`, payload),
  remove: (id) => axiosClient.delete(`/admin/categories/${id}`),
};
