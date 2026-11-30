import axiosClient from './axiosClient';

export const reviewApi = {
  create: (payload) => axiosClient.post('/reviews', payload),
  byProduct: (productId, params) =>
    axiosClient.get(`/reviews/product/${productId}`, { params }),
  eligibility: (productId) =>
    axiosClient.get(`/reviews/eligibility/${productId}`),
};

export const adminReviewApi = {
  list: (params) => axiosClient.get('/admin/reviews', { params }),
  toggleHidden: (id) => axiosClient.patch(`/admin/reviews/${id}/toggle-hidden`),
};
