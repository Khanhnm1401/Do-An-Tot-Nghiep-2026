import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

export const list = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = { role: 'customer' };
  if (query.q) {
    where.OR = [
      { fullName: { contains: query.q, mode: 'insensitive' } },
      { email: { contains: query.q, mode: 'insensitive' } },
      { phone: { contains: query.q } },
    ];
  }
  if (query.active === 'true') where.isActive = true;
  if (query.active === 'false') where.isActive = false;

  const [total, users] = await Promise.all([
    prisma.user.count({ where }),
    prisma.user.findMany({
      where,
      select: {
        id: true,
        fullName: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  const withSpend = await Promise.all(
    users.map(async (u) => {
      const spent = await prisma.order.aggregate({
        where: { userId: u.id, status: 'completed' },
        _sum: { total: true },
      });
      return {
        ...u,
        orderCount: u._count.orders,
        totalSpent: Number(spent._sum.total || 0),
      };
    }),
  );

  return { items: withSpend, meta: paginationMeta(total, page, limit) };
};

export const toggleActive = async (id) => {
  const user = await prisma.user.findFirst({
    where: { id: Number(id), role: 'customer' },
  });
  if (!user) throw new ApiError(404, 'Không tìm thấy khách hàng');
  return prisma.user.update({
    where: { id: user.id },
    data: { isActive: !user.isActive },
    select: {
      id: true,
      fullName: true,
      email: true,
      isActive: true,
    },
  });
};

export const getOrders = async (id) => {
  const user = await prisma.user.findFirst({
    where: { id: Number(id), role: 'customer' },
  });
  if (!user) throw new ApiError(404, 'Không tìm thấy khách hàng');
  return prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { items: true },
  });
};
