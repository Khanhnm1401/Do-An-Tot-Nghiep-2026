import axiosClient from './axiosClient';

export const cartApi = {
  get: () => axiosClient.get('/cart'),
  add: (payload) => axiosClient.post('/cart', payload),
  update: (productId, quantity) =>
    axiosClient.put(`/cart/${productId}`, { quantity }),
  remove: (productId) => axiosClient.delete(`/cart/${productId}`),
  clear: () => axiosClient.delete('/cart'),
  merge: (items) => axiosClient.post('/cart/merge', { items }),
};
