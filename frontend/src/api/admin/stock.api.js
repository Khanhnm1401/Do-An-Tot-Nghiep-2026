import axiosClient from '../axiosClient';

export const stockApi = {
  inventory: (params) => axiosClient.get('/admin/stock/inventory', { params }),
  receipts: (params) => axiosClient.get('/admin/stock/receipts', { params }),
  getReceipt: (id) => axiosClient.get(`/admin/stock/receipts/${id}`),
  createReceipt: (payload) => axiosClient.post('/admin/stock/receipts', payload),
  issues: (params) => axiosClient.get('/admin/stock/issues', { params }),
  createIssue: (payload) => axiosClient.post('/admin/stock/issues', payload),
  adjust: (payload) => axiosClient.post('/admin/stock/adjust', payload),
  movements: (params) => axiosClient.get('/admin/stock/movements', { params }),
  suppliers: () => axiosClient.get('/admin/stock/suppliers'),
  createSupplier: (payload) => axiosClient.post('/admin/stock/suppliers', payload),
};
