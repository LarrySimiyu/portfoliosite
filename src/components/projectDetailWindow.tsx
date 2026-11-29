"use client";

import { motion, useIsPresent } from "motion/react";
import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { ProjectDetailCard } from "@/components/projectDetailCard";
import { isWindowControl, useWindowGeometry } from "@/hooks/useWindowGeometry";
import type { WindowBox } from "@/hooks/useWindowStack";
import type { StripProject } from "@/lib/projectStripLayout";
import { useCursor } from "@/providers/cursorProvider";

type ProjectDetailWindowProps = {
  project: StripProject;
  stackOrder: number;
  onRaise: (project: StripProject) => void;
  onClose: (projectId: string) => void;
  onBoxChange: (projectId: string, box: WindowBox) => void;
};

const DRAG_LABEL = "drag";
const RESIZE_LABEL = "resize";

function cursorLabelFor(target: EventTarget): string | null {
  if (target instanceof Element && target.closest("[data-window-resize]")) return RESIZE_LABEL;
  return isWindowControl(target) ? null : DRAG_LABEL;
}

export function ProjectDetailWindow({
  project,
  stackOrder,
  onRaise,
  onClose,
  onBoxChange,
}: ProjectDetailWindowProps) {
  const titleId = useId();
  const openerRef = useRef<HTMLElement | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const isPresent = useIsPresent();
  const { setLabel } = useCursor();
  const { elementRef, frameStyle, moveBindings, resizeBindings } = useWindowGeometry(project.id);

  useEffect(() => {
    openerRef.current ??=
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    elementRef.current?.focus({ preventScroll: true });
  }, [elementRef]);

  // Reported before paint so the connecting lines never trail the card during a drag.
  useLayoutEffect(() => {
    const frame = elementRef.current;
    const card = cardRef.current;
    if (!frame || !card) return;
    onBoxChange(project.id, {
      x: frame.offsetLeft + card.offsetLeft,
      y: frame.offsetTop + card.offsetTop,
      width: card.offsetWidth,
      height: card.offsetHeight,
    });
  }, [elementRef, frameStyle, onBoxChange, project.id]);

  const close = () => {
    const hadFocus = elementRef.current?.contains(document.activeElement) ?? false;
    setLabel(null);
    onClose(project.id);
    if (hadFocus) openerRef.current?.focus({ preventScroll: true });
  };

  return (
    <motion.div
      ref={elementRef}
      role="dialog"
      aria-labelledby={titleId}
      tabIndex={-1}
      // An exiting window stops taking the pointer so it cannot leave a stale cursor label behind.
      className={`absolute flex flex-col outline-none ${isPresent ? "pointer-events-auto" : ""}`}
      style={{ ...frameStyle, zIndex: stackOrder }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.18, ease: "easeOut" }}
      onPointerDownCapture={() => onRaise(project)}
      onPointerOver={(event) => setLabel(cursorLabelFor(event.target))}
      onPointerLeave={() => setLabel(null)}
      onKeyDown={(event) => {
        if (event.key === "Escape") close();
      }}
    >
      <div {...moveBindings} className="flex min-h-0 flex-1 touch-none flex-col select-none">
        <div className="flex items-end justify-between gap-3">
          <h2
            id={titleId}
            className="px-[0.12em] text-[1.375rem] leading-[1.2] tracking-[-0.02em] text-highlight-ink"
            style={{ backgroundColor: project.labelColor }}
          >
            {project.name}
          </h2>
          <button
            type="button"
            aria-label={`Close ${project.name}`}
            onClick={close}
            className="grid size-9 shrink-0 place-items-center bg-ink text-paper outline-offset-2 outline-ink focus-visible:outline-2"
          >
            <svg
              aria-hidden
              viewBox="0 0 12 12"
              className="size-3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M2 2l8 8M10 2l-8 8" />
            </svg>
          </button>
        </div>
        <div
          ref={cardRef}
          className="mt-2 flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [scrollbar-width:none]"
        >
          <ProjectDetailCard project={project} fillsContainer />
        </div>
      </div>
      <span
        aria-hidden
        data-window-resize
        {...resizeBindings}
        className="absolute -right-2 -bottom-2 size-4 touch-none border-2 border-paper bg-ink before:absolute before:-inset-2"
      />
    </motion.div>
  );
}
