"use client";

import { createContext, useContext } from "react";

const ScreenContext = createContext(false);

export function ScreenProvider({ children, isMobile }) {
  return (
    <ScreenContext.Provider value={isMobile}>
      {children}
    </ScreenContext.Provider>
  );
}

export function useScreen() {
  return useContext(ScreenContext);
}