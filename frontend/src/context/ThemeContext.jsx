import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  BIOLAB: 'biolab'
};

const THEME_STORAGE_KEY = 'gv_theme';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved && (saved === THEMES.LIGHT || saved === THEMES.DARK || saved === THEMES.BIOLAB)) {
        return saved;
      }
    } catch (e) {
      console.error('Failed to read theme from localStorage', e);
    }
    return THEMES.LIGHT;
  });

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (e) {
      console.error('Failed to save theme to localStorage', e);
    }

    // Apply or remove dark class on <html> root
    const root = document.documentElement;
    if (theme === THEMES.DARK || theme === THEMES.BIOLAB) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    // Set dataset attribute for CSS hooks if needed
    root.setAttribute('data-theme', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}
