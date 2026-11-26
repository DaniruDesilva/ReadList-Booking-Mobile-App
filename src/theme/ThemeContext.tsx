import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { getTheme, type AppTheme, type ThemeMode } from './tokens';

interface ThemeContextValue {
  theme: AppTheme;
  mode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  children: React.ReactNode;
  mode?: ThemeMode;
  onToggleTheme?: () => void;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  mode: controlledMode,
  onToggleTheme,
}) => {
  const [internalMode, setInternalMode] = useState<ThemeMode>('light');
  const activeMode = controlledMode ?? internalMode;

  const handleToggle = useCallback(() => {
    if (onToggleTheme) {
      onToggleTheme();
      return;
    }
    setInternalMode(prev => (prev === 'light' ? 'dark' : 'light'));
  }, [onToggleTheme]);

  const value = useMemo<ThemeContextValue>(() => {
    const theme = getTheme(activeMode);
    return {
      theme,
      mode: activeMode,
      isDark: theme.isDark,
      toggleTheme: handleToggle,
    };
  }, [activeMode, handleToggle]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = (): ThemeContextValue => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside a ThemeProvider');
  }
  return ctx;
};
