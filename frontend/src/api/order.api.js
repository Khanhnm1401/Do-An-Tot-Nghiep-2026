import axiosClient from './axiosClient';

export const orderApi = {
  create: (payload) => axiosClient.post('/orders', payload),
  myOrders: (params) => axiosClient.get('/orders/my', { params }),
  getByCode: (code) => axiosClient.get(`/orders/${code}`),
  cancel: (code, reason) => axiosClient.post(`/orders/${code}/cancel`, { reason }),
  notifyPaid: (code) => axiosClient.post(`/orders/${code}/paid-notify`),
  downloadInvoice: async (code) => {
    const base = import.meta.env.VITE_API_URL || '/api';
    const token = localStorage.getItem('token');
    const res = await fetch(`${base}/orders/${code}/invoice.pdf`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Không tải được hoá đơn');
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice-${code}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  },
};

export const adminOrderApi = {
  list: (params) => axiosClient.get('/admin/orders', { params }),
  getById: (id) => axiosClient.get(`/admin/orders/${id}`),
  updateStatus: (id, payload) => axiosClient.patch(`/admin/orders/${id}/status`, payload),
  confirmPayment: (id) => axiosClient.patch(`/admin/orders/${id}/confirm-payment`),
};
