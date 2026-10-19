import axiosClient from './axiosClient';

export const homeApi = {
  get: () => axiosClient.get('/home'),
};
