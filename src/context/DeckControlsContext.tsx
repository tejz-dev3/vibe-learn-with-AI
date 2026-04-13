"use client";

import { createContext, useContext, type ReactNode } from "react";

export type DeckControlsValue = {
  skip: () => void;
  next: () => void;
  /** False when top card is a quiz and no answer chosen yet */
  keyboardEnabled: boolean;
  hasDeck: boolean;
};

const DeckControlsContext = createContext<DeckControlsValue | null>(null);

export function DeckControlsProvider({
  value,
  children,
}: {
  value: DeckControlsValue;
  children: ReactNode;
}) {
  return (
    <DeckControlsContext.Provider value={value}>
      {children}
    </DeckControlsContext.Provider>
  );
}

export function useDeckControls(): DeckControlsValue | null {
  return useContext(DeckControlsContext);
}
