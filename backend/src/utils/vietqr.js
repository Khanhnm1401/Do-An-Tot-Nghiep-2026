import { env } from '../config/env.js';

export const buildVietQrUrl = ({ amount, addInfo, accountName }) => {
  const bankId = env.bank.bankId;
  const accountNo = env.bank.accountNo;
  const name = encodeURIComponent(accountName || env.bank.accountName || '');
  const info = encodeURIComponent(addInfo || '');
  return `https://img.vietqr.io/image/${bankId}-${accountNo}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${name}`;
};
