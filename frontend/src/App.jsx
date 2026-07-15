import { useEffect } from 'react';
import AppRouter from './routes/AppRouter';
import { useThemeStore } from './lib/themeStore';
import { useAuthStore } from './lib/authStore';

export default function App() {
  const theme = useThemeStore((s) => s.theme);
  const fetchMe = useAuthStore((s) => s.fetchMe);

  // Apply persisted theme and re-hydrate the user from the stored token on boot.
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return <AppRouter />;
}
