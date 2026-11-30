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

  afterLogin: async (user, token) => {
    get().setSession(user, token);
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
    return user;
  },

  login: async (payload) => {
    set({ loading: true });
    try {
      const res = await authApi.login(payload);
      return await get().afterLogin(res.data.user, res.data.token);
    } finally {
      set({ loading: false });
    }
  },

  loginWithGoogle: async (idToken) => {
    set({ loading: true });
    try {
      const res = await authApi.googleLogin(idToken);
      const user = await get().afterLogin(res.data.user, res.data.token);
      return { user, isNewUser: Boolean(res.data.isNewUser) };
    } finally {
      set({ loading: false });
    }
  },

  register: async (payload) => {
    set({ loading: true });
    try {
      const res = await authApi.register(payload);
      // Không tự đăng nhập trước khi xác minh email
      return {
        user: res.data.user,
        requiresEmailVerification: Boolean(res.data.requiresEmailVerification),
        message: res.data.message,
        devVerifyUrl: res.data.devVerifyUrl || null,
      };
    } finally {
      set({ loading: false });
    }
  },

  resendVerification: async (email) => {
    const res = await authApi.resendVerification({ email });
    return res.data;
  },
}));
