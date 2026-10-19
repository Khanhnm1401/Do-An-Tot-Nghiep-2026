import axiosClient from './axiosClient';

export const addressApi = {
  list: () => axiosClient.get('/addresses'),
  create: (payload) => axiosClient.post('/addresses', payload),
  update: (id, payload) => axiosClient.put(`/addresses/${id}`, payload),
  remove: (id) => axiosClient.delete(`/addresses/${id}`),
};
