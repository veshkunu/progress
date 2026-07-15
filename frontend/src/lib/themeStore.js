import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Global theme store (light | dark).
 * Persisted to localStorage and applied to <html> via the `dark` class.
 */
export const useThemeStore = create(
  persist(
    (set, get) => ({
      theme: 'light',
      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },
      toggle: () => {
        const next = get().theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        set({ theme: next });
      },
    }),
    {
      name: 'rev147-theme',
      onRehydrateStorage: () => (state) => {
        // Re-apply persisted theme once the store rehydrates
        applyTheme(state?.theme ?? 'light');
      },
    }
  )
);

function applyTheme(theme) {
  const root = document.documentElement;
  root.classList.toggle('dark', theme === 'dark');
}
