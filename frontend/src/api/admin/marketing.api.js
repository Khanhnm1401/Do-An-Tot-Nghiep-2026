import axiosClient from '../axiosClient';

export const marketingApi = {
  stats: () => axiosClient.get('/admin/ai-marketing/stats'),
  status: () => axiosClient.get('/admin/ai-marketing/status'),
  history: (params) => axiosClient.get('/admin/ai-marketing/history', { params }),
  campaigns: (params) => axiosClient.get('/admin/ai-marketing/campaigns', { params }),
  getCampaign: (id) => axiosClient.get(`/admin/ai-marketing/campaigns/${id}`),
  analyze: (payload) => axiosClient.post('/admin/ai-marketing/analyze-product', payload),
  generateContent: (payload) =>
    axiosClient.post('/admin/ai-marketing/generate-content', payload),
  plan: (payload) => axiosClient.post('/admin/ai-marketing/marketing-plan', payload),
  compareRag: (payload) =>
    axiosClient.post('/admin/ai-marketing/compare-rag', payload),
  saveContent: (payload) => axiosClient.post('/admin/ai-marketing/contents', payload),
  reindex: (productId) =>
    axiosClient.post('/admin/ai-marketing/reindex', productId ? { productId } : {}),
};
