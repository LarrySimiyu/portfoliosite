"use client";

import { motion } from "motion/react";
import { useEffect, useId, useRef } from "react";
import { ProjectDetailCard } from "@/components/projectDetailCard";
import { FINE_POINTER_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useModalBehavior } from "@/hooks/useModalBehavior";
import { highlightVar } from "@/lib/highlightPalette";
import type { StripProject } from "@/lib/projectStripLayout";
import { useCursor } from "@/providers/cursorProvider";

type ProjectDetailDialogProps = {
  project: StripProject;
  onClose: () => void;
};

const CLOSE_LABEL = "close";

function isOutsideContent(target: EventTarget): boolean {
  return !(target instanceof Element && target.closest("[data-detail-content]"));
}

export function ProjectDetailDialog({ project, onClose }: ProjectDetailDialogProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const { setLabel } = useCursor();
  const hasFinePointer = useMediaQuery(FINE_POINTER_QUERY);
  useModalBehavior(dialogRef, onClose);

  useEffect(() => () => setLabel(null), [setLabel]);

  return (
    <motion.div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-paper/75 outline-none backdrop-blur-md"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      onClick={(event) => {
        if (isOutsideContent(event.target)) onClose();
      }}
      onPointerOver={(event) => setLabel(isOutsideContent(event.target) ? CLOSE_LABEL : null)}
    >
      <motion.div
        className="flex min-h-full flex-col items-start px-5 py-6 sm:px-[8vw] sm:py-10"
        initial={{ y: 14 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div data-detail-content className="flex items-center gap-3">
          <h2
            id={titleId}
            className="px-[0.12em] text-[clamp(1.75rem,1.2rem+2vw,2.75rem)] leading-[1.15] tracking-[-0.02em] text-highlight-ink"
            style={{ backgroundColor: project.labelColor }}
          >
            {project.name}
          </h2>
          {/* Mouse users close with the labeled pointer, so the button only shows for touch and keyboard focus. */}
          <button
            type="button"
            onClick={onClose}
            className={`px-2.5 py-1 font-mono text-xs text-highlight-ink outline-offset-2 outline-ink focus-visible:outline-2 ${
              hasFinePointer ? "sr-only focus-visible:not-sr-only" : ""
            }`}
            style={{ backgroundColor: highlightVar("butter") }}
          >
            {CLOSE_LABEL}
          </button>
        </div>
        <div data-detail-content className="mt-3 w-full max-w-[36rem]">
          <ProjectDetailCard project={project} />
        </div>
      </motion.div>
    </motion.div>
  );
}
