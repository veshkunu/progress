import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '@/api/auth';
import { tokenStore } from '@/api/client';

/**
 * Auth store. Holds the current user and drives login/register/logout.
 * The JWT itself lives in localStorage via tokenStore (read by the axios interceptor).
 */
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: !!tokenStore.get(),
      loading: false,

      login: async (credentials) => {
        const data = await authApi.login(credentials);
        tokenStore.set(data.access_token);
        set({ user: data.user, isAuthenticated: true });
        return data.user;
      },

      register: async (payload) => {
        const data = await authApi.register(payload);
        tokenStore.set(data.access_token);
        set({ user: data.user, isAuthenticated: true });
        return data.user;
      },

      // Re-hydrate the user from the token on app boot.
      fetchMe: async () => {
        if (!tokenStore.get()) return null;
        set({ loading: true });
        try {
          const user = await authApi.me();
          set({ user, isAuthenticated: true });
          return user;
        } catch {
          tokenStore.clear();
          set({ user: null, isAuthenticated: false });
          return null;
        } finally {
          set({ loading: false });
        }
      },

      logout: () => {
        tokenStore.clear();
        set({ user: null, isAuthenticated: false });
      },

      setUser: (user) => set({ user }),
    }),
    {
      name: 'rev147-auth',
      partialize: (s) => ({ user: s.user }),
    }
  )
);
