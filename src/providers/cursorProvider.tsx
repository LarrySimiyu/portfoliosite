"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";

type CursorContextValue = {
  activeColor: string | null;
  setActiveColor: (color: string | null) => void;
  label: string | null;
  setLabel: (label: string | null) => void;
};

const CursorContext = createContext<CursorContextValue | null>(null);

export function CursorProvider({ children }: { children: ReactNode }) {
  const [activeColor, setActiveColor] = useState<string | null>(null);
  const [label, setLabel] = useState<string | null>(null);
  const value = useMemo(
    () => ({ activeColor, setActiveColor, label, setLabel }),
    [activeColor, label],
  );

  return <CursorContext value={value}>{children}</CursorContext>;
}

export function useCursor(): CursorContextValue {
  const context = use(CursorContext);
  if (!context) throw new Error("useCursor must be used inside CursorProvider");
  return context;
}
