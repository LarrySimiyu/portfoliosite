import { useEffect, useRef, useState } from "react";

export type ScramblePhase = "pending" | "running" | "settled";

type ScrambleFrame = {
  display: string;
  phase: ScramblePhase;
};

type ScrambleOptions = {
  startDelayMs?: number;
  replayToken?: number;
  isEnabled?: boolean;
};

const NOISE_CHARSET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const KEPT_CHARACTERS = /[\s_.–-]/;
const NOISE_SWAP_MS = 50;
const BASE_DURATION_MS = 350;
const PER_CHARACTER_MS = 55;

function noiseFor(text: string): string {
  return Array.from(text, (character) =>
    KEPT_CHARACTERS.test(character)
      ? character
      : NOISE_CHARSET[Math.floor(Math.random() * NOISE_CHARSET.length)],
  ).join("");
}

export function useScrambleText(
  text: string,
  { startDelayMs = 0, replayToken = 0, isEnabled = true }: ScrambleOptions = {},
): ScrambleFrame {
  const [frame, setFrame] = useState<ScrambleFrame>({ display: text, phase: "pending" });
  const hasRevealed = useRef(false);

  useEffect(() => {
    if (!isEnabled) return;

    let animationFrame = 0;
    const durationMs = BASE_DURATION_MS + text.length * PER_CHARACTER_MS;

    const run = () => {
      hasRevealed.current = true;
      let startedAt: number | null = null;
      let noise = noiseFor(text);
      let noiseSwappedAt = 0;
      let lastDisplay = "";

      const tick = (now: number) => {
        startedAt ??= now;
        const progress = Math.min((now - startedAt) / durationMs, 1);

        if (progress >= 1) {
          setFrame({ display: text, phase: "settled" });
          return;
        }

        if (now - noiseSwappedAt >= NOISE_SWAP_MS) {
          noise = noiseFor(text);
          noiseSwappedAt = now;
        }

        const revealedCount = Math.floor(progress * text.length);
        const display = text.slice(0, revealedCount) + noise.slice(revealedCount);
        if (display !== lastDisplay) {
          lastDisplay = display;
          setFrame({ display, phase: "running" });
        }

        animationFrame = requestAnimationFrame(tick);
      };

      animationFrame = requestAnimationFrame(tick);
    };

    // Only the first reveal waits for its stagger slot; replays start right away.
    const timer = window.setTimeout(run, hasRevealed.current ? 0 : startDelayMs);

    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(animationFrame);
    };
  }, [text, startDelayMs, replayToken, isEnabled]);

  return isEnabled ? frame : { display: text, phase: "settled" };
}
