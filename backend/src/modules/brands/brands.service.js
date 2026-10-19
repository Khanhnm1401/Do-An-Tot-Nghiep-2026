import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

export const list = async () => prisma.brand.findMany({ orderBy: { name: 'asc' } });

export const create = async ({ name, logoUrl }) => {
  const exists = await prisma.brand.findUnique({ where: { name } });
  if (exists) throw new ApiError(409, 'Thương hiệu đã tồn tại');
  return prisma.brand.create({ data: { name, logoUrl: logoUrl || null } });
};

export const update = async (id, data) => {
  const brand = await prisma.brand.findUnique({ where: { id } });
  if (!brand) throw new ApiError(404, 'Không tìm thấy thương hiệu');
  return prisma.brand.update({
    where: { id },
    data: { name: data.name ?? brand.name, logoUrl: data.logoUrl ?? brand.logoUrl },
  });
};

export const remove = async (id) => {
  const count = await prisma.product.count({ where: { brandId: id, isDeleted: false } });
  if (count > 0) throw new ApiError(400, 'Không thể xóa thương hiệu còn sản phẩm');
  await prisma.brand.delete({ where: { id } });
};
