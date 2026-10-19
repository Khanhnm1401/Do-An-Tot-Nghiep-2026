import { prisma } from '../config/prisma.js';

export const generateReceiptCode = async () => {
  const last = await prisma.stockReceipt.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
  return `PN${String((last?.id || 0) + 1).padStart(6, '0')}`;
};

export const generateIssueCode = async () => {
  const last = await prisma.stockIssue.findFirst({ orderBy: { id: 'desc' }, select: { id: true } });
  return `PX${String((last?.id || 0) + 1).padStart(6, '0')}`;
};
