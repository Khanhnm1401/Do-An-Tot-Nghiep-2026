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
    axiosClient.post('/admin/ai-marketing/compare-rag', payload, {
      // 10–15 SP × 2 lần Gemini có thể mất vài phút
      timeout: 10 * 60 * 1000,
    }),
  suggestAssets: (payload) =>
    axiosClient.post('/admin/ai-marketing/suggest-assets', payload),
  applyVoucherSuggestion: (payload) =>
    axiosClient.post('/admin/ai-marketing/suggest-assets/apply-voucher', payload),
  applyBannerSuggestion: (payload) =>
    axiosClient.post('/admin/ai-marketing/suggest-assets/apply-banner', payload),
  listContents: (params) =>
    axiosClient.get('/admin/ai-marketing/contents', { params }),
  saveContent: (payload) => axiosClient.post('/admin/ai-marketing/contents', payload),
  reindex: (productId) =>
    axiosClient.post('/admin/ai-marketing/reindex', productId ? { productId } : {}),
};
