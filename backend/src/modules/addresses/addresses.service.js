import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

export const list = async (userId) =>
  prisma.address.findMany({
    where: { userId },
    orderBy: [{ isDefault: 'desc' }, { id: 'desc' }],
  });

export const create = async (userId, data) => {
  const count = await prisma.address.count({ where: { userId } });
  const isDefault = data.isDefault ?? count === 0;

  return prisma.$transaction(async (tx) => {
    if (isDefault) {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    return tx.address.create({
      data: {
        userId,
        receiverName: data.receiverName,
        phone: data.phone,
        province: data.province,
        district: data.district,
        ward: data.ward,
        street: data.street,
        isDefault,
      },
    });
  });
};

export const update = async (userId, id, data) => {
  const address = await prisma.address.findFirst({ where: { id, userId } });
  if (!address) throw new ApiError(404, 'Không tìm thấy địa chỉ');

  return prisma.$transaction(async (tx) => {
    if (data.isDefault) {
      await tx.address.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }
    return tx.address.update({
      where: { id },
      data: {
        receiverName: data.receiverName ?? address.receiverName,
        phone: data.phone ?? address.phone,
        province: data.province ?? address.province,
        district: data.district ?? address.district,
        ward: data.ward ?? address.ward,
        street: data.street ?? address.street,
        isDefault: data.isDefault ?? address.isDefault,
      },
    });
  });
};

export const remove = async (userId, id) => {
  const address = await prisma.address.findFirst({ where: { id, userId } });
  if (!address) throw new ApiError(404, 'Không tìm thấy địa chỉ');
  await prisma.address.delete({ where: { id } });

  if (address.isDefault) {
    const next = await prisma.address.findFirst({
      where: { userId },
      orderBy: { id: 'desc' },
    });
    if (next) {
      await prisma.address.update({
        where: { id: next.id },
        data: { isDefault: true },
      });
    }
  }
};
