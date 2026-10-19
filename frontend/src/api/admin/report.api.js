import axiosClient from '../axiosClient';

export const reportApi = {
  sales: (params) => axiosClient.get('/admin/reports/sales', { params }),
  products: (params) => axiosClient.get('/admin/reports/products', { params }),
  categories: (params) => axiosClient.get('/admin/reports/categories', { params }),
  payments: (params) => axiosClient.get('/admin/reports/payments', { params }),
};
