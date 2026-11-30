import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';
import { removeAccents } from '../../utils/removeAccents.js';
import { slugify } from '../../utils/slugify.js';
import { getPagination, paginationMeta } from '../../utils/pagination.js';

const productInclude = {
  images: { orderBy: { sortOrder: 'asc' } },
  category: true,
  brand: true,
};

const toNumber = (p) => ({
  ...p,
  originalPrice: Number(p.originalPrice),
  price: Number(p.price),
  costPrice: Number(p.costPrice),
  ratingAvg: Number(p.ratingAvg),
});

/** Public API — không lộ giá vốn */
const toPublic = (p) => {
  const { costPrice: _cost, ...rest } = toNumber(p);
  return rest;
};

export const listPublic = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const where = {
    isActive: true,
    isDeleted: false,
  };

  if (query.q) {
    where.nameUnaccent = { contains: removeAccents(query.q) };
  }
  if (query.category) {
    const category = await prisma.category.findFirst({
      where: {
        OR: [{ slug: query.category }, { id: Number(query.category) || -1 }],
      },
    });
    if (category) {
      const childIds = (
        await prisma.category.findMany({ where: { parentId: category.id } })
      ).map((c) => c.id);
      where.categoryId = { in: [category.id, ...childIds] };
    }
  }
  if (query.brand || query.brandId) {
    where.brandId = Number(query.brand || query.brandId);
  }
  const minPrice = query.min_price ?? query.minPrice;
  const maxPrice = query.max_price ?? query.maxPrice;
  if (minPrice || maxPrice) {
    where.price = {};
    if (minPrice) where.price.gte = Number(minPrice);
    if (maxPrice) where.price.lte = Number(maxPrice);
  }

  let orderBy = { createdAt: 'desc' };
  switch (query.sort) {
    case 'price_asc':
      orderBy = { price: 'asc' };
      break;
    case 'price_desc':
      orderBy = { price: 'desc' };
      break;
    case 'bestseller':
      orderBy = { soldCount: 'desc' };
      break;
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' };
  }

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy,
      skip,
      take: limit,
    }),
  ]);

  return {
    items: items.map(toPublic),
    meta: paginationMeta(total, page, limit),
  };
};

export const suggest = async (q) => {
  const raw = String(q || '').trim();
  const term = removeAccents(raw);
  if (!term || term.length < 1) return [];

  // Khớp danh mục (vd: "makeup", "chăm sóc da") → gợi ý SP thuộc danh mục đó
  const matchedCats = await prisma.category.findMany({
    where: {
      OR: [
        { name: { contains: raw, mode: 'insensitive' } },
        { slug: { contains: term.replace(/\s+/g, '-'), mode: 'insensitive' } },
      ],
    },
    select: { id: true, parentId: true },
    take: 8,
  });
  const parentIds = matchedCats.map((c) => c.id);
  const childCats =
    parentIds.length > 0
      ? await prisma.category.findMany({
          where: { parentId: { in: parentIds } },
          select: { id: true },
        })
      : [];
  const categoryIds = [
    ...new Set([
      ...parentIds,
      ...childCats.map((c) => c.id),
      ...matchedCats.map((c) => c.parentId).filter(Boolean),
    ]),
  ];

  const items = await prisma.product.findMany({
    where: {
      isActive: true,
      isDeleted: false,
      OR: [
        { nameUnaccent: { contains: term } },
        { brand: { name: { contains: raw, mode: 'insensitive' } } },
        { sku: { contains: raw, mode: 'insensitive' } },
        ...(categoryIds.length ? [{ categoryId: { in: categoryIds } }] : []),
      ],
    },
    include: {
      images: { where: { isMain: true }, take: 1 },
      brand: true,
      category: true,
    },
    take: 10,
    orderBy: [{ soldCount: 'desc' }, { name: 'asc' }],
  });
  return items.map(toPublic);
};

export const getBySlug = async (slug) => {
  const product = await prisma.product.findFirst({
    where: { slug, isDeleted: false, isActive: true },
    include: {
      ...productInclude,
      reviews: {
        where: { isHidden: false },
        include: { user: { select: { id: true, fullName: true } } },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });
  if (!product) throw new ApiError(404, 'Không tìm thấy sản phẩm');

  const related = await prisma.product.findMany({
    where: {
      isActive: true,
      isDeleted: false,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: productInclude,
    take: 8,
    orderBy: { soldCount: 'desc' },
  });

  return { ...toPublic(product), related: related.map(toPublic) };
};

const normalizeImageUrls = (data) => {
  if (Array.isArray(data.imageUrls) && data.imageUrls.length) {
    return data.imageUrls.map(String).filter(Boolean);
  }
  if (data.imageUrl) return [String(data.imageUrl)];
  return [];
};

export const adminList = async (query) => {
  const { page, limit, skip } = getPagination(query);
  const deletedOnly =
    query.deleted === '1' ||
    query.deleted === 'true' ||
    query.status === 'deleted';
  const where = { isDeleted: deletedOnly };
  if (query.q) where.nameUnaccent = { contains: removeAccents(query.q) };
  if (query.category) where.categoryId = Number(query.category);
  if (!deletedOnly && query.status === 'active') where.isActive = true;
  if (!deletedOnly && query.status === 'inactive') where.isActive = false;

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: productInclude,
      orderBy: { updatedAt: 'desc' },
      skip,
      take: limit,
    }),
  ]);

  return {
    items: items.map(toNumber),
    meta: paginationMeta(total, page, limit),
  };
};

export const getById = async (id) => {
  const product = await prisma.product.findFirst({
    where: { id, isDeleted: false },
    include: productInclude,
  });
  if (!product) throw new ApiError(404, 'Không tìm thấy sản phẩm');
  return toNumber(product);
};

const assertCategoryExists = async (categoryId) => {
  const cat = await prisma.category.findUnique({
    where: { id: Number(categoryId) },
  });
  if (!cat) throw new ApiError(400, 'Danh mục không tồn tại');
  return cat;
};

export const create = async (data, adminId = null) => {
  const name = String(data.name || '').trim();
  if (!name) throw new ApiError(400, 'Tên sản phẩm là bắt buộc');

  const categoryId = Number(data.categoryId);
  if (!Number.isFinite(categoryId) || categoryId <= 0) {
    throw new ApiError(400, 'Danh mục là bắt buộc');
  }
  await assertCategoryExists(categoryId);

  const price = Number(data.price);
  if (!Number.isFinite(price) || price < 0) {
    throw new ApiError(400, 'Giá bán không hợp lệ');
  }

  const stockQuantity = Number(data.stockQuantity || 0);
  if (!Number.isFinite(stockQuantity) || stockQuantity < 0 || !Number.isInteger(stockQuantity)) {
    throw new ApiError(400, 'Tồn kho không hợp lệ');
  }

  const slugBase = data.slug || slugify(name);
  let slug = slugBase;
  let i = 1;
  while (await prisma.product.findUnique({ where: { slug } })) {
    slug = `${slugBase}-${i++}`;
  }

  const sku = data.sku || `SKU${Date.now()}`;
  const imageUrls = normalizeImageUrls(data);

  const product = await prisma.$transaction(async (tx) => {
    const created = await tx.product.create({
      data: {
        sku,
        name,
        slug,
        nameUnaccent: removeAccents(name),
        categoryId,
        brandId: data.brandId ? Number(data.brandId) : null,
        originalPrice: Number(
          data.originalPrice != null && data.originalPrice !== ''
            ? data.originalPrice
            : price,
        ),
        price,
        costPrice: Number(data.costPrice || 0),
        stockQuantity,
        lowStockThreshold: Number(data.lowStockThreshold || 10),
        description: data.description || null,
        ingredients: data.ingredients || null,
        uses: data.uses || null,
        skinType: data.skinType || null,
        howToUse: data.howToUse || null,
        isActive: data.isActive ?? true,
        isFeatured: data.isFeatured ?? false,
        images: imageUrls.length
          ? {
              create: imageUrls.map((imageUrl, idx) => ({
                imageUrl,
                isMain: idx === 0,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
      include: productInclude,
    });

    if (stockQuantity > 0) {
      await tx.stockMovement.create({
        data: {
          productId: created.id,
          type: 'adjust',
          quantityChange: stockQuantity,
          stockAfter: stockQuantity,
          refType: 'product_create',
          refId: created.id,
          createdBy: adminId ? Number(adminId) : null,
          note: 'Tồn đầu khi tạo sản phẩm',
        },
      });
    }

    return created;
  });

  return toNumber(product);
};

export const update = async (id, data, adminId = null) => {
  const existing = await prisma.product.findFirst({
    where: { id, isDeleted: false },
  });
  if (!existing) throw new ApiError(404, 'Không tìm thấy sản phẩm');

  if (data.name !== undefined) {
    const n = String(data.name || '').trim();
    if (n.length < 2) throw new ApiError(400, 'Tên sản phẩm tối thiểu 2 ký tự');
  }
  if (data.categoryId !== undefined) {
    await assertCategoryExists(data.categoryId);
  }
  if (data.price !== undefined) {
    const price = Number(data.price);
    if (!Number.isFinite(price) || price < 0) {
      throw new ApiError(400, 'Giá bán không hợp lệ');
    }
  }

  const nextStock =
    data.stockQuantity !== undefined
      ? Number(data.stockQuantity)
      : existing.stockQuantity;
  if (
    data.stockQuantity !== undefined &&
    (!Number.isFinite(nextStock) || nextStock < 0 || !Number.isInteger(nextStock))
  ) {
    throw new ApiError(400, 'Tồn kho không hợp lệ');
  }

  const stockChanged =
    data.stockQuantity !== undefined && nextStock !== existing.stockQuantity;

  await prisma.$transaction(async (tx) => {
    const name = data.name !== undefined ? String(data.name).trim() : existing.name;
    await tx.product.update({
      where: { id },
      data: {
        name,
        nameUnaccent: removeAccents(name),
        slug: data.slug || existing.slug,
        categoryId:
          data.categoryId !== undefined
            ? Number(data.categoryId)
            : existing.categoryId,
        brandId:
          data.brandId === undefined
            ? existing.brandId
            : data.brandId
              ? Number(data.brandId)
              : null,
        originalPrice:
          data.originalPrice !== undefined
            ? Number(data.originalPrice)
            : existing.originalPrice,
        price: data.price !== undefined ? Number(data.price) : existing.price,
        costPrice:
          data.costPrice !== undefined ? Number(data.costPrice) : existing.costPrice,
        stockQuantity: nextStock,
        lowStockThreshold:
          data.lowStockThreshold !== undefined
            ? Number(data.lowStockThreshold)
            : existing.lowStockThreshold,
        description: data.description ?? existing.description,
        ingredients: data.ingredients ?? existing.ingredients,
        uses: data.uses ?? existing.uses,
        skinType: data.skinType ?? existing.skinType,
        howToUse: data.howToUse ?? existing.howToUse,
        isActive: data.isActive ?? existing.isActive,
        isFeatured: data.isFeatured ?? existing.isFeatured,
      },
    });

    if (stockChanged) {
      const diff = nextStock - existing.stockQuantity;
      await tx.stockMovement.create({
        data: {
          productId: id,
          type: 'adjust',
          quantityChange: diff,
          stockAfter: nextStock,
          refType: 'product_update',
          refId: id,
          createdBy: adminId ? Number(adminId) : null,
          note:
            (data.stockNote && String(data.stockNote).trim()) ||
            'Điều chỉnh tồn khi cập nhật sản phẩm',
        },
      });
    }

    const imageUrls = normalizeImageUrls(data);
    if (imageUrls.length) {
      await tx.productImage.deleteMany({ where: { productId: id } });
      await tx.productImage.createMany({
        data: imageUrls.map((imageUrl, idx) => ({
          productId: id,
          imageUrl,
          isMain: idx === 0,
          sortOrder: idx,
        })),
      });
    }
  });

  return getById(id);
};

export const softDelete = async (id) => {
  const existing = await prisma.product.findFirst({
    where: { id, isDeleted: false },
  });
  if (!existing) throw new ApiError(404, 'Không tìm thấy sản phẩm');
  await prisma.product.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
  });
};

export const restore = async (id) => {
  const existing = await prisma.product.findFirst({
    where: { id, isDeleted: true },
  });
  if (!existing) throw new ApiError(404, 'Không tìm thấy sản phẩm đã xóa');

  const restored = await prisma.product.update({
    where: { id },
    data: { isDeleted: false, isActive: true },
    include: productInclude,
  });
  return toNumber(restored);
};

export const toggleActive = async (id) => {
  const product = await getById(id);
  return prisma.product.update({
    where: { id },
    data: { isActive: !product.isActive },
    include: productInclude,
  }).then(toNumber);
};

export const toggleFeatured = async (id) => {
  const product = await getById(id);
  return prisma.product.update({
    where: { id },
    data: { isFeatured: !product.isFeatured },
    include: productInclude,
  }).then(toNumber);
};
