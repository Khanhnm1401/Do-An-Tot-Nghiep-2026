import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { slugify } from '../../utils/slugify.js';

export const listTree = async () => {
  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

  const roots = categories.filter((c) => !c.parentId);
  return roots.map((root) => ({
    ...root,
    children: categories.filter((c) => c.parentId === root.id),
  }));
};

export const adminList = async () =>
  prisma.category.findMany({
    include: { children: true, parent: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
  });

export const create = async (data) => {
  const slug = data.slug || slugify(data.name);
  const exists = await prisma.category.findUnique({ where: { slug } });
  if (exists) throw new ApiError(409, 'Slug danh mục đã tồn tại');

  return prisma.category.create({
    data: {
      name: data.name,
      slug,
      parentId: data.parentId || null,
      imageUrl: data.imageUrl || null,
      sortOrder: data.sortOrder ?? 0,
      isActive: data.isActive ?? true,
    },
  });
};

export const update = async (id, data) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new ApiError(404, 'Không tìm thấy danh mục');

  return prisma.category.update({
    where: { id },
    data: {
      name: data.name ?? category.name,
      slug: data.slug ?? (data.name ? slugify(data.name) : category.slug),
      parentId: data.parentId === undefined ? category.parentId : data.parentId,
      imageUrl: data.imageUrl ?? category.imageUrl,
      sortOrder: data.sortOrder ?? category.sortOrder,
      isActive: data.isActive ?? category.isActive,
    },
  });
};

export const remove = async (id) => {
  const productCount = await prisma.product.count({
    where: { categoryId: id, isDeleted: false },
  });
  if (productCount > 0) {
    throw new ApiError(400, 'Không thể xóa danh mục còn sản phẩm');
  }

  const childCount = await prisma.category.count({ where: { parentId: id } });
  if (childCount > 0) {
    throw new ApiError(400, 'Hãy xóa danh mục con trước');
  }

  await prisma.category.delete({ where: { id } });
};
