"use client"

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface HeaderVisibilityContextType {
  isHeaderVisible: boolean;
  setHeaderVisible: (visible: boolean) => void;
}

const HeaderVisibilityContext = createContext<HeaderVisibilityContextType | undefined>(undefined);

export const HeaderVisibilityProvider = ({ children }: { children: ReactNode }) => {
  const [isHeaderVisible, setHeaderVisible] = useState(true);

  return (
    <HeaderVisibilityContext.Provider value={{ isHeaderVisible, setHeaderVisible }}>
      {children}
    </HeaderVisibilityContext.Provider>
  );
};

export const useHeaderVisibility = () => {
  const context = useContext(HeaderVisibilityContext);
  if (context === undefined) {
    throw new Error('useHeaderVisibility must be used within a HeaderVisibilityProvider');
  }
  return context;
};
