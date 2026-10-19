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
    const token = localStorage.getItem('token');
    if (token) {
      const res = await cartApi.add({ productId: product.id, quantity });
      set({ items: res.data });
      return;
    }

    const items = [...get().items];
    const idx = items.findIndex((i) => i.product.id === product.id);
    if (idx >= 0) items[idx] = { ...items[idx], quantity: items[idx].quantity + quantity };
    else items.push({ id: product.id, quantity, product });
    saveLocal(items);
    set({ items });
  },

  updateQty: async (productId, quantity) => {
    const token = localStorage.getItem('token');
    if (token) {
      const res = await cartApi.update(productId, quantity);
      set({ items: res.data });
      return;
    }
    let items = get().items.map((i) =>
      i.product.id === productId ? { ...i, quantity } : i,
    );
    items = items.filter((i) => i.quantity > 0);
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
