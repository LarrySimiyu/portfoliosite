import { useCallback, useState } from "react";

export type WindowBox = { x: number; y: number; width: number; height: number };

export type StackedWindow<Item> = {
  item: Item;
  stackOrder: number;
  box: WindowBox | null;
};

type WindowStack<Item> = {
  windows: StackedWindow<Item>[];
  raise: (item: Item) => void;
  close: (id: string) => void;
  setBox: (id: string, box: WindowBox) => void;
};

// Windows keep their insertion order so the DOM never reorders under a drag; stackOrder
// alone decides which one sits on top.
export function useWindowStack<Item extends { id: string }>(): WindowStack<Item> {
  const [windows, setWindows] = useState<StackedWindow<Item>[]>([]);

  const raise = useCallback((item: Item) => {
    setWindows((previous) => {
      const top = previous.reduce((highest, entry) => Math.max(highest, entry.stackOrder), 0);
      const existing = previous.find((entry) => entry.item.id === item.id);
      if (!existing) return [...previous, { item, stackOrder: top + 1, box: null }];
      if (existing.stackOrder === top) return previous;
      return previous.map((entry) =>
        entry === existing ? { ...entry, stackOrder: top + 1 } : entry,
      );
    });
  }, []);

  const close = useCallback((id: string) => {
    setWindows((previous) => previous.filter((entry) => entry.item.id !== id));
  }, []);

  const setBox = useCallback((id: string, box: WindowBox) => {
    setWindows((previous) =>
      previous.map((entry) => (entry.item.id === id ? { ...entry, box } : entry)),
    );
  }, []);

  return { windows, raise, close, setBox };
}
