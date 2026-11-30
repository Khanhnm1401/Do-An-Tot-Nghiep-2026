import axios from 'axios';

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

axiosClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

axiosClient.interceptors.response.use(
  (res) => res.data,
  async (error) => {
    const message = error.response?.data?.message || error.message || 'Có lỗi xảy ra';
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // Đồng bộ Zustand — tránh admin UI còn mở trong khi API đã 401 (bảng trống)
      try {
        const { useAuthStore } = await import('../stores/authStore');
        useAuthStore.getState().logout();
      } catch {
        /* ignore */
      }
    }
    return Promise.reject(new Error(message));
  },
);

export default axiosClient;
