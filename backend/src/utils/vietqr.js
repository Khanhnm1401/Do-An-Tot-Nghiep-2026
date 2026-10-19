import { env } from '../config/env.js';

export const buildVietQrUrl = ({ amount, addInfo, accountName, bankId, accountNo }) => {
  const id = bankId || env.bank.bankId;
  const no = accountNo || env.bank.accountNo;
  const name = encodeURIComponent(accountName || env.bank.accountName || '');
  const info = encodeURIComponent(addInfo || '');
  return `https://img.vietqr.io/image/${id}-${no}-compact2.png?amount=${amount}&addInfo=${info}&accountName=${name}`;
};
