import type { ReactNode } from "react";
import type { WordHighlight } from "@/hooks/useRotatingHighlights";
import { highlightVar } from "@/lib/highlightPalette";

type HighlightedWordProps = {
  text: string;
  highlight?: WordHighlight;
};

// The hidden sans letter keeps the slot width, so swapping to the serif never reflows the paragraph.
function SwappedLetter({ character }: { character: string }) {
  return (
    <span className="inline-grid items-baseline indent-0">
      <span className="invisible col-start-1 row-start-1">{character}</span>
      <span className="col-start-1 row-start-1 flex w-0 justify-center justify-self-center font-serif leading-[0] font-[350] italic">
        {character}
      </span>
    </span>
  );
}

function renderLetters(text: string, swappedLetters: number[]): ReactNode[] {
  const swapped = new Set(swappedLetters);
  const segments: ReactNode[] = [];
  let plainRun = "";

  Array.from(text).forEach((character, index) => {
    if (!swapped.has(index)) {
      plainRun += character;
      return;
    }
    if (plainRun) segments.push(plainRun);
    plainRun = "";
    segments.push(<SwappedLetter key={index} character={character} />);
  });
  if (plainRun) segments.push(plainRun);

  return segments;
}

export function HighlightedWord({ text, highlight }: HighlightedWordProps) {
  return (
    <span
      className={`-mx-[0.1em] px-[0.1em] pt-[0.03em] pb-[0.07em] whitespace-nowrap transition-colors duration-500 ease-out ${
        highlight ? "text-highlight-ink" : ""
      }`}
      style={{ backgroundColor: highlight ? highlightVar(highlight.color) : "transparent" }}
    >
      {highlight ? renderLetters(text, highlight.swappedLetters) : text}
    </span>
  );
}
