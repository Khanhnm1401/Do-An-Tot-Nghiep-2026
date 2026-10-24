import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { cartApi } from '../api/cart.api';
import { useCartStore } from './cartStore';
import { disconnectSocket } from '../lib/socket';

export const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('token'),
  loading: false,

  setSession: (user, token) => {
    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('token', token);
    set({ user, token });
  },

  logout: () => {
    disconnectSocket();
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    set({ user: null, token: null });
  },

  login: async (payload) => {
    set({ loading: true });
    try {
      const res = await authApi.login(payload);
      get().setSession(res.data.user, res.data.token);
      const localItems = useCartStore.getState().items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
      }));
      if (localItems.length) {
        const merged = await cartApi.merge(localItems);
        useCartStore.getState().setServerItems(merged.data);
      } else {
        await useCartStore.getState().fetchCart();
      }
      return res.data.user;
    } finally {
      set({ loading: false });
    }
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const res = await authApi.register(payload);
      get().setSession(res.data.user, res.data.token);
      return res.data.user;
    } finally {
      set({ loading: false });
    }
  },
}));
