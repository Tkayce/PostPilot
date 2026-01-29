/**
 * Navigation Context Provider for tracking active screen state
 * Provides current active screen information throughout the app
 */

import React, { createContext, ReactNode, useContext, useState } from 'react';

interface NavigationContextType {
  activeScreen: string;
  setActiveScreen: (screen: string) => void;
  previousScreen: string | null;
  setPreviousScreen: (screen: string | null) => void;
}

const NavigationContext = createContext<NavigationContextType | undefined>(undefined);

interface NavigationProviderProps {
  children: ReactNode;
}

export function NavigationProvider({ children }: NavigationProviderProps) {
  const [activeScreen, setActiveScreen] = useState<string>('Home');
  const [previousScreen, setPreviousScreen] = useState<string | null>(null);

  return (
    <NavigationContext.Provider 
      value={{
        activeScreen,
        setActiveScreen,
        previousScreen,
        setPreviousScreen,
      }}
    >
      {children}
    </NavigationContext.Provider>
  );
}

export function useNavigationContext() {
  const context = useContext(NavigationContext);
  if (context === undefined) {
    throw new Error('useNavigationContext must be used within a NavigationProvider');
  }
  return context;
}

// Custom hook for checking if a specific screen is active
export function useIsActiveScreen(screenName: string): boolean {
  const { activeScreen } = useNavigationContext();
  return activeScreen === screenName;
}