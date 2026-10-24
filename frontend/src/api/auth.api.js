import axiosClient from './axiosClient';

export const authApi = {
  login: (payload) => axiosClient.post('/auth/login', payload),
  register: (payload) => axiosClient.post('/auth/register', payload),
  googleLogin: (idToken) => axiosClient.post('/auth/google', { idToken }),
  me: () => axiosClient.get('/auth/me'),
};
