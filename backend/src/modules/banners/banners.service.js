import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

export const list = async () =>
  prisma.banner.findMany({ orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }] });

export const create = async (data) => {
  if (!data.imageUrl) throw new ApiError(400, 'Thiếu ảnh banner');
  return prisma.banner.create({
    data: {
      imageUrl: data.imageUrl,
      link: data.link || null,
      sortOrder: Number(data.sortOrder || 0),
      isActive: data.isActive ?? true,
    },
  });
};

export const update = async (id, data) => {
  const banner = await prisma.banner.findUnique({ where: { id: Number(id) } });
  if (!banner) throw new ApiError(404, 'Không tìm thấy banner');
  return prisma.banner.update({
    where: { id: banner.id },
    data: {
      imageUrl: data.imageUrl ?? banner.imageUrl,
      link: data.link !== undefined ? data.link || null : banner.link,
      sortOrder:
        data.sortOrder !== undefined ? Number(data.sortOrder) : banner.sortOrder,
      isActive: data.isActive ?? banner.isActive,
    },
  });
};

export const remove = async (id) => {
  const banner = await prisma.banner.findUnique({ where: { id: Number(id) } });
  if (!banner) throw new ApiError(404, 'Không tìm thấy banner');
  await prisma.banner.delete({ where: { id: banner.id } });
};
