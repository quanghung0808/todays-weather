import { useEffect, useState, useMemo, useCallback, ReactNode } from 'react';
import type { Theme } from './types';
import { ThemeProviderContext } from './theme-context';

const STORAGE_KEY = 'todays-weather-theme';

export interface ThemeProviderProps {
  children: ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

function isValidTheme(value: unknown): value is Theme {
  return value === 'light' || value === 'dark';
}

function getStoredTheme(key: string, fallback: Theme): Theme {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return isValidTheme(item) ? item : fallback;
  } catch (error) {
    console.warn(`[ThemeProvider] Failed to read key "${key}" from localStorage:`, error);
    return fallback;
  }
}

export function ThemeProvider({
  children,
  defaultTheme = 'light',
  storageKey = STORAGE_KEY,
}: ThemeProviderProps) {
  const [theme, setThemeState] = useState<Theme>(() => getStoredTheme(storageKey, defaultTheme));

  // Re-read stored theme if storageKey or defaultTheme changes after mount
  useEffect(() => {
    setThemeState(getStoredTheme(storageKey, defaultTheme));
  }, [storageKey, defaultTheme]);

  // DOM class-toggling
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.add('light');
    }
  }, [theme]);

  // Cross-tab theme sync
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === storageKey && isValidTheme(e.newValue)) {
        setThemeState(e.newValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [storageKey]);

  const setTheme = useCallback(
    (newTheme: Theme) => {
      if (typeof window !== 'undefined') {
        try {
          localStorage.setItem(storageKey, newTheme);
        } catch (error) {
          console.warn(`[ThemeProvider] Failed to save theme "${newTheme}" to localStorage:`, error);
        }
      }
      setThemeState(newTheme);
    },
    [storageKey]
  );

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <ThemeProviderContext.Provider value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

