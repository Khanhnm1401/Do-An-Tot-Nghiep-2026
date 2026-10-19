import axiosClient from '../axiosClient';

export const settingApi = {
  getAll: () => axiosClient.get('/admin/settings'),
  update: (payload) => axiosClient.put('/admin/settings', payload),
};
