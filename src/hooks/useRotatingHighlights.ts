import { useEffect, useRef, useState } from "react";
import { highlightColorNames, type HighlightColorName } from "@/lib/highlightPalette";
import { hashToUnit } from "@/lib/seededRandom";

export type WordHighlight = {
  color: HighlightColorName;
  swappedLetters: number[];
};

export type HighlightMap = Readonly<Record<number, WordHighlight>>;

type RotatingHighlightOptions = {
  words: readonly string[];
  keyWordIndexes: readonly number[];
  count?: number;
  intervalMs?: number;
  isPaused?: boolean;
};

const MIN_FILLER_WORD_LENGTH = 3;
const MAX_SWAPPED_RATIO = 0.6;
const INITIAL_COLOR_STRIDE = 3;

function shuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

// A contiguous run of letters, biased toward the start of the word.
function swappedRun(wordLength: number, startUnit: number, sizeUnit: number): number[] {
  const maxRun = Math.max(1, Math.ceil(wordLength * MAX_SWAPPED_RATIO));
  const runLength = 1 + Math.floor(sizeUnit * maxRun);
  const start = Math.floor(startUnit ** 2 * (wordLength - runLength + 1));
  return Array.from({ length: runLength }, (_, offset) => start + offset);
}

function initialHighlights(
  words: readonly string[],
  keyWordIndexes: readonly number[],
  count: number,
): HighlightMap {
  const step = Math.max(1, Math.floor(keyWordIndexes.length / count));
  const highlights: Record<number, WordHighlight> = {};

  for (let slot = 0; slot < count; slot += 1) {
    const wordIndex = keyWordIndexes[slot * step];
    if (wordIndex === undefined) break;
    const word = words[wordIndex];
    highlights[wordIndex] = {
      color: highlightColorNames[(slot * INITIAL_COLOR_STRIDE) % highlightColorNames.length],
      swappedLetters: swappedRun(
        word.length,
        hashToUnit(`${word}:start`),
        hashToUnit(`${word}:size`),
      ),
    };
  }

  return highlights;
}

function nextHighlights(
  words: readonly string[],
  keyWordIndexes: readonly number[],
  count: number,
  previous: HighlightMap,
): HighlightMap {
  const keySet = new Set(keyWordIndexes);
  const isFresh = (wordIndex: number) => !(wordIndex in previous);
  const keyPool = shuffle(keyWordIndexes.filter(isFresh));
  const fillerPool = shuffle(
    words
      .map((_, wordIndex) => wordIndex)
      .filter(
        (wordIndex) =>
          !keySet.has(wordIndex) &&
          isFresh(wordIndex) &&
          words[wordIndex].length >= MIN_FILLER_WORD_LENGTH,
      ),
  );

  const fillers = fillerPool.slice(0, 1);
  const picks = [...keyPool.slice(0, count - fillers.length), ...fillers];
  const colors = shuffle(highlightColorNames);

  return Object.fromEntries(
    picks.map((wordIndex, slot) => [
      wordIndex,
      {
        color: colors[slot % colors.length],
        swappedLetters: swappedRun(words[wordIndex].length, Math.random(), Math.random()),
      },
    ]),
  );
}

export function useRotatingHighlights({
  words,
  keyWordIndexes,
  count = 4,
  intervalMs = 3200,
  isPaused = false,
}: RotatingHighlightOptions): HighlightMap {
  const [highlights, setHighlights] = useState<HighlightMap>(() =>
    initialHighlights(words, keyWordIndexes, count),
  );
  const latestHighlights = useRef(highlights);

  useEffect(() => {
    if (isPaused) return;

    const timer = window.setInterval(() => {
      const next = nextHighlights(words, keyWordIndexes, count, latestHighlights.current);
      latestHighlights.current = next;
      setHighlights(next);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [words, keyWordIndexes, count, intervalMs, isPaused]);

  return highlights;
}
