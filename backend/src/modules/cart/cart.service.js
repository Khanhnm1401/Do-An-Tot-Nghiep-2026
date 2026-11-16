import { prisma } from '../../config/prisma.js';
import { ApiError } from '../../utils/ApiError.js';

const mapItem = (item) => {
  const { costPrice: _cost, ...product } = item.product;
  return {
    id: item.id,
    quantity: item.quantity,
    product: {
      ...product,
      originalPrice: Number(item.product.originalPrice),
      price: Number(item.product.price),
      ratingAvg: Number(item.product.ratingAvg),
    },
  };
};

export const getCart = async (userId) => {
  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: { images: { where: { isMain: true }, take: 1 } },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  return items
    .filter((i) => !i.product.isDeleted && i.product.isActive)
    .map(mapItem);
};

export const addItem = async (userId, productId, quantity = 1) => {
  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true, isDeleted: false },
  });
  if (!product) throw new ApiError(404, 'Sản phẩm không tồn tại');
  if (product.stockQuantity < quantity) {
    throw new ApiError(400, 'Không đủ tồn kho');
  }

  const existing = await prisma.cartItem.findUnique({
    where: { userId_productId: { userId, productId } },
  });

  if (existing) {
    const nextQty = existing.quantity + quantity;
    if (nextQty > product.stockQuantity) {
      throw new ApiError(400, 'Không đủ tồn kho');
    }
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { userId, productId, quantity },
    });
  }

  return getCart(userId);
};

export const updateItem = async (userId, productId, quantity) => {
  if (quantity <= 0) return removeItem(userId, productId);

  const product = await prisma.product.findFirst({
    where: { id: productId, isActive: true, isDeleted: false },
  });
  if (!product) throw new ApiError(404, 'Sản phẩm không tồn tại');
  if (quantity > product.stockQuantity) {
    throw new ApiError(400, 'Không đủ tồn kho');
  }

  await prisma.cartItem.update({
    where: { userId_productId: { userId, productId } },
    data: { quantity },
  });
  return getCart(userId);
};

export const removeItem = async (userId, productId) => {
  await prisma.cartItem.deleteMany({ where: { userId, productId } });
  return getCart(userId);
};

export const clearCart = async (userId) => {
  await prisma.cartItem.deleteMany({ where: { userId } });
  return [];
};

export const mergeCart = async (userId, localItems = []) => {
  for (const item of localItems) {
    try {
      await addItem(userId, Number(item.productId), Number(item.quantity) || 1);
    } catch {
      // bỏ qua item lỗi khi merge
    }
  }
  return getCart(userId);
};
