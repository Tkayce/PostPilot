import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';

export interface ThemeColors {
  primary: string;
  primaryDeep: string;
  primaryLight: string;
  accent: string;
  accentLight: string;
  background: string;
  card: string;
  text: string;
  textLight: string;
  border: string;
  success: string;
  error: string;
  warning: string;
}

export const lightColors: ThemeColors = {
  primary: '#64748B', // Navy blue
  primaryDeep: '#0F172A', // Deep navy
  primaryLight: '#CBD5E1', // Light navy
  accent: '#1E40AF', // Blue accent
  accentLight: '#EFF6FF', // Light blue
  background: '#F8FAFC', // App background
  card: '#FFFFFF', // Card background
  text: '#1E293B', // Deep navy text
  textLight: '#475569', // Medium navy text
  border: '#E2E8F0', // Border color
  success: '#10B981', // Green
  error: '#EF4444', // Red
  warning: '#F59E0B', // Yellow
};

export const darkColors: ThemeColors = {
  primary: '#94A3B8', // Light slate
  primaryDeep: '#F1F5F9', // Very light slate
  primaryLight: '#475569', // Dark slate
  accent: '#60A5FA', // Light blue
  accentLight: '#1E3A8A', // Dark blue
  background: '#0F172A', // Dark navy
  card: '#1E293B', // Dark slate
  text: '#F1F5F9', // Light text
  textLight: '#94A3B8', // Medium light text
  border: '#334155', // Dark border
  success: '#34D399', // Light green
  error: '#F87171', // Light red
  warning: '#FBBF24', // Light yellow
};

export type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  colors: ThemeColors;
  toggleTheme: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
}

interface ThemeProviderProps {
  children: React.ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadTheme();
  }, []);

  const loadTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('app_theme');
      if (savedTheme === 'dark' || savedTheme === 'light') {
        setTheme(savedTheme);
      }
    } catch (error) {
      // Silently handle theme loading errors
    } finally {
      setIsLoading(false);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      await AsyncStorage.setItem('app_theme', newTheme);
    } catch (error) {
      // Silently handle theme saving errors, theme will remain as is
    }
  };

  const colors = theme === 'light' ? lightColors : darkColors;
  const isDark = theme === 'dark';

  if (isLoading) {
    return null; // or a loading component
  }

  return (
    <ThemeContext.Provider
      value={{
        theme,
        colors,
        toggleTheme,
        isDark,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}