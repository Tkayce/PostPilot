/**
 * PostPilot - AI Social Media Content Generator
 * Main entry point and type definitions
 */

import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationProvider } from './contexts/NavigationContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import RootNavigator from './navigation/RootNavigator';

// Themed StatusBar component
function ThemedStatusBar() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

// Navigation type definitions
export type RootStackParamList = {
  Welcome: undefined;
  Main: undefined;
  History: undefined;
  Tags: undefined;
  Settings: undefined;
  Home: undefined;
};

export type TabParamList = {
  Home: undefined;
  Tags: undefined;
  History: undefined;
  Settings: undefined;
};

// Content generation types
export type ContentType = 'caption' | 'hashtags' | 'post-idea' | 'image-prompt';

export type PlatformType = 'instagram' | 'tiktok' | 'linkedin' | 'x' | 'facebook' | 'any';

export type ToneType = 'default' | 'funny' | 'professional' | 'inspirational' | 'casual' | 'serious' | 'friendly' | 'mean';

// History item structure
export type HistoryItem = {
  id?: string;
  prompt: string;
  platform: string;
  types: string[];
  audience?: string;
  tone?: string;
  result: string;
  createdAt?: Date;
};

// App theme configuration
export type AppTheme = {
  primary: string;
  primaryDeep: string;
  primaryLight: string;
  accent: string;
  accentLight: string;
  background: string;
  card: string;
  text: string;
  textLight: string;
};

/**
 * Main App Component
 * Provides navigation structure with proper providers and active screen tracking
 */
export default function App(): React.ReactElement {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <NavigationProvider>
          <ThemedStatusBar />
          <RootNavigator />
        </NavigationProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
