import axiosClient from './axiosClient';

export const authApi = {
  login: (payload) => axiosClient.post('/auth/login', payload),
  register: (payload) => axiosClient.post('/auth/register', payload),
  googleLogin: (idToken) => axiosClient.post('/auth/google', { idToken }),
  forgotPassword: (payload) => axiosClient.post('/auth/forgot-password', payload),
  resetPassword: (payload) => axiosClient.post('/auth/reset-password', payload),
  verifyEmail: (payload) => axiosClient.post('/auth/verify-email', payload),
  resendVerification: (payload) =>
    axiosClient.post('/auth/resend-verification', payload),
  changePassword: (payload) => axiosClient.post('/auth/change-password', payload),
  me: () => axiosClient.get('/auth/me'),
  updateProfile: (payload) => axiosClient.put('/auth/me', payload),
};
