import { prisma } from '../config/prisma.js';

export const generateOrderCode = async () => {
  const last = await prisma.order.findFirst({
    orderBy: { id: 'desc' },
    select: { id: true },
  });
  const next = (last?.id || 0) + 1;
  return `DH${String(next).padStart(6, '0')}`;
};
