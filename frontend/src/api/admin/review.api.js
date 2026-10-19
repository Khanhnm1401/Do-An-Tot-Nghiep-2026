import axiosClient from '../axiosClient';

export const adminReviewApi = {
  list: (params) => axiosClient.get('/admin/reviews', { params }),
  toggleHidden: (id) => axiosClient.patch(`/admin/reviews/${id}/toggle-hidden`),
};
