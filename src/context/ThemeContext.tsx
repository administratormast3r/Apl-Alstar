import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { adminSaveSettingsPatch } from '../services/alumniService';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'alstar_theme_v1';
const LEGACY_THEME_STORAGE_KEY = 'jejak_tarki_theme_v1';

interface ThemeContextValue {
  theme: ThemeMode;
  isDark: boolean;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored =
      localStorage.getItem(THEME_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, stored);
      } catch {
        // ignore
      }
      return stored;
    }
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
      localStorage.setItem(LEGACY_THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    const handleSync = (ev: Event) => {
      const detail = (ev as CustomEvent<unknown>).detail;
      if (detail === 'light' || detail === 'dark') {
        setThemeState(detail);
      }
    };
    window.addEventListener('alstar-theme-sync', handleSync);
    window.addEventListener('jejak-tarki-theme-sync', handleSync);
    return () => {
      window.removeEventListener('alstar-theme-sync', handleSync);
      window.removeEventListener('jejak-tarki-theme-sync', handleSync);
    };
  }, []);

  const setTheme = (mode: ThemeMode) => {
    setThemeState(mode);
    void adminSaveSettingsPatch({ theme_mode: mode });
  };

  const toggleTheme = () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setThemeState(next);
    void adminSaveSettingsPatch({ theme_mode: next });
  };

  return (
    <ThemeContext.Provider value={{ theme, isDark: theme === 'dark', setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
}
