import axiosClient from '../axiosClient';

export const bannerApi = {
  list: () => axiosClient.get('/admin/banners'),
  create: (data) => axiosClient.post('/admin/banners', data),
  update: (id, data) => axiosClient.put(`/admin/banners/${id}`, data),
  remove: (id) => axiosClient.delete(`/admin/banners/${id}`),
};
