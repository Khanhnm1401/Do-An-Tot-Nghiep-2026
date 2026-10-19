import axiosClient from './axiosClient';

export const voucherApi = {
  apply: (code, subtotal) =>
    axiosClient.post('/vouchers/apply', { code, subtotal }),
};
