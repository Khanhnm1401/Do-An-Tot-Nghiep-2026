import axiosClient from '../axiosClient';

export const reportApi = {
  sales: (params) => axiosClient.get('/admin/reports/sales', { params }),
  products: (params) => axiosClient.get('/admin/reports/products', { params }),
  categories: (params) => axiosClient.get('/admin/reports/categories', { params }),
  payments: (params) => axiosClient.get('/admin/reports/payments', { params }),
  inventory: (params) => axiosClient.get('/admin/reports/inventory', { params }),
  exportExcel: async (params) => {
    const token = localStorage.getItem('token');
    const base = import.meta.env.VITE_API_URL || '/api';
    const qs = new URLSearchParams(
      Object.fromEntries(
        Object.entries(params || {}).filter(([, v]) => v != null && v !== ''),
      ),
    ).toString();
    const res = await fetch(`${base}/admin/reports/export?${qs}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Xuất Excel thất bại');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `report-${params?.type || 'sales'}.xlsx`;
    a.click();
    URL.revokeObjectURL(url);
  },
};
