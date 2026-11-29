export const highlightColorNames = [
  "mint",
  "peach",
  "butter",
  "sky",
  "lilac",
  "rose",
  "coral",
  "lime",
  "orchid",
  "sage",
] as const;

export type HighlightColorName = (typeof highlightColorNames)[number];

export function highlightVar(name: HighlightColorName): string {
  return `var(--highlight-${name})`;
}

export function paletteColorAt(position: number): string {
  return highlightVar(highlightColorNames[position % highlightColorNames.length]);
}
