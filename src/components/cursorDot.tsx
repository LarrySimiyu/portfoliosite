"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { FINE_POINTER_QUERY, REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { highlightVar } from "@/lib/highlightPalette";
import { useCursor } from "@/providers/cursorProvider";

const CUSTOM_CURSOR_CLASS = "has-custom-cursor";
const IDLE_COLOR = highlightVar("peach");
const LABEL_COLOR = highlightVar("butter");
const ACTIVE_SCALE = 2.6;
const FOLLOW_SPRING = { stiffness: 700, damping: 45, mass: 0.35 };
const INSTANT_FOLLOW = { stiffness: 10000, damping: 500, mass: 0.1 };

export function CursorDot() {
  const { activeColor, label } = useCursor();
  const hasFinePointer = useMediaQuery(FINE_POINTER_QUERY);
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);
  const [isVisible, setIsVisible] = useState(false);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const followSpring = isReducedMotion ? INSTANT_FOLLOW : FOLLOW_SPRING;
  const x = useSpring(pointerX, followSpring);
  const y = useSpring(pointerY, followSpring);

  useEffect(() => {
    if (!hasFinePointer) return;

    const root = document.documentElement;
    let hasPosition = false;

    const follow = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      if (!hasPosition) {
        hasPosition = true;
        x.jump(event.clientX);
        y.jump(event.clientY);
        root.classList.add(CUSTOM_CURSOR_CLASS);
      }
      pointerX.set(event.clientX);
      pointerY.set(event.clientY);
      setIsVisible(true);
    };
    const hide = () => setIsVisible(false);

    window.addEventListener("pointermove", follow, { passive: true });
    root.addEventListener("pointerleave", hide);

    return () => {
      window.removeEventListener("pointermove", follow);
      root.removeEventListener("pointerleave", hide);
      root.classList.remove(CUSTOM_CURSOR_CLASS);
    };
  }, [hasFinePointer, pointerX, pointerY, x, y]);

  if (!hasFinePointer) return null;

  // One follower stays mounted and only its contents swap. Remounting it would drop the
  // spring's last subscriber and freeze the pointer mid-flight.
  return (
    <motion.div
      aria-hidden
      className={`pointer-events-none fixed top-0 left-0 z-50 transition-opacity duration-300 ${
        label ? "" : "mix-blend-difference"
      }`}
      style={{ x, y, opacity: isVisible ? 1 : 0 }}
    >
      {label ? (
        <span
          className="block -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 font-mono text-xs whitespace-nowrap text-highlight-ink"
          style={{ backgroundColor: LABEL_COLOR }}
        >
          {label}
        </span>
      ) : (
        <motion.span
          className="-mt-3 -ml-3 block size-6 rounded-full transition-colors duration-300"
          style={{ backgroundColor: activeColor ?? IDLE_COLOR }}
          animate={{ scale: activeColor ? ACTIVE_SCALE : 1 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
        />
      )}
    </motion.div>
  );
}
