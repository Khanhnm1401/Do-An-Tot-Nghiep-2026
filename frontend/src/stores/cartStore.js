import { create } from 'zustand';
import { cartApi } from '../api/cart.api';

const LOCAL_KEY = 'guest_cart';

const loadLocal = () => {
  try {
    return JSON.parse(localStorage.getItem(LOCAL_KEY) || '[]');
  } catch {
    return [];
  }
};

const saveLocal = (items) => localStorage.setItem(LOCAL_KEY, JSON.stringify(items));

const stockOf = (product) => {
  const n = Number(product?.stockQuantity);
  return Number.isFinite(n) ? n : null;
};

const assertGuestStock = (product, nextQty) => {
  const stock = stockOf(product);
  if (stock == null) return;
  if (stock <= 0) {
    throw new Error(`“${product.name}” đã hết hàng`);
  }
  if (nextQty > stock) {
    throw new Error(`Chỉ còn ${stock} sản phẩm “${product.name}” trong kho`);
  }
};

export const useCartStore = create((set, get) => ({
  items: loadLocal(),

  count: () => get().items.reduce((s, i) => s + i.quantity, 0),

  setServerItems: (items) => {
    localStorage.removeItem(LOCAL_KEY);
    set({ items });
  },

  fetchCart: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    const res = await cartApi.get();
    set({ items: res.data });
  },

  addItem: async (product, quantity = 1) => {
    const qty = Math.max(1, Number(quantity) || 1);
    const token = localStorage.getItem('token');
    if (token) {
      const res = await cartApi.add({ productId: product.id, quantity: qty });
      set({ items: res.data });
      return;
    }

    const items = [...get().items];
    const idx = items.findIndex((i) => i.product.id === product.id);
    const currentQty = idx >= 0 ? items[idx].quantity : 0;
    const nextQty = currentQty + qty;
    assertGuestStock(product, nextQty);

    if (idx >= 0) {
      items[idx] = {
        ...items[idx],
        quantity: nextQty,
        product: { ...items[idx].product, ...product },
      };
    } else {
      items.push({ id: product.id, quantity: nextQty, product });
    }
    saveLocal(items);
    set({ items });
  },

  updateQty: async (productId, quantity) => {
    const qty = Number(quantity);
    const token = localStorage.getItem('token');
    if (token) {
      const res = await cartApi.update(productId, qty);
      set({ items: res.data });
      return;
    }

    if (!Number.isFinite(qty) || qty <= 0) {
      const items = get().items.filter((i) => i.product.id !== productId);
      saveLocal(items);
      set({ items });
      return;
    }

    const current = get().items.find((i) => i.product.id === productId);
    if (!current) return;
    assertGuestStock(current.product, qty);

    const items = get().items.map((i) =>
      i.product.id === productId ? { ...i, quantity: qty } : i,
    );
    saveLocal(items);
    set({ items });
  },

  removeItem: async (productId) => {
    const token = localStorage.getItem('token');
    if (token) {
      const res = await cartApi.remove(productId);
      set({ items: res.data });
      return;
    }
    const items = get().items.filter((i) => i.product.id !== productId);
    saveLocal(items);
    set({ items });
  },
}));
