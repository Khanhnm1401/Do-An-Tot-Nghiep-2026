import axiosClient from '../axiosClient';

const downloadBlob = async (path, filename) => {
  const token = localStorage.getItem('token');
  const base = import.meta.env.VITE_API_URL || '/api';
  const res = await fetch(`${base}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Tải file thất bại');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
};

export const stockApi = {
  inventory: (params) => axiosClient.get('/admin/stock/inventory', { params }),
  inventoryAlerts: (params) =>
    axiosClient.get('/admin/stock/inventory/alerts', { params }),
  exportInventory: () => downloadBlob('/admin/stock/inventory/export', 'ton-kho.xlsx'),
  aiSuggestImport: (payload) =>
    axiosClient.post('/admin/stock/inventory/ai-suggest-import', payload),
  receipts: (params) => axiosClient.get('/admin/stock/receipts', { params }),
  getReceipt: (id) => axiosClient.get(`/admin/stock/receipts/${id}`),
  createReceipt: (payload) => axiosClient.post('/admin/stock/receipts', payload),
  approveReceipt: (id) => axiosClient.post(`/admin/stock/receipts/${id}/approve`),
  rejectReceipt: (id, reason) =>
    axiosClient.post(`/admin/stock/receipts/${id}/reject`, { reason }),
  issues: (params) => axiosClient.get('/admin/stock/issues', { params }),
  createIssue: (payload) => axiosClient.post('/admin/stock/issues', payload),
  adjust: (payload) => axiosClient.post('/admin/stock/adjust', payload),
  movements: (params) => axiosClient.get('/admin/stock/movements', { params }),
  suppliers: () => axiosClient.get('/admin/stock/suppliers'),
  createSupplier: (payload) => axiosClient.post('/admin/stock/suppliers', payload),
};
