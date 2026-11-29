"use client";

import type { FocusEvent, PointerEvent as ReactPointerEvent } from "react";
import { useScrambleText } from "@/hooks/useScrambleText";
import type { StripProject } from "@/lib/projectStripLayout";

export type ProjectEmphasis = "idle" | "active" | "sibling" | "dimmed";

type ProjectLabelProps = {
  project: StripProject;
  categoryLabel: string;
  emphasis: ProjectEmphasis;
  replayToken: number;
  isMotionEnabled: boolean;
  onActivate: (project: StripProject) => void;
  onDeactivate: () => void;
  onToggle: (project: StripProject) => void;
  onOpen: (project: StripProject) => void;
};

const EMPHASIS_OPACITY: Record<ProjectEmphasis, number> = {
  idle: 1,
  active: 1,
  sibling: 0.42,
  dimmed: 0.14,
};
const ACTIVE_LIFT_PX = 8;
const REVEAL_BASE_DELAY_MS = 250;
const REVEAL_STAGGER_MS = 70;
// Shared by the hidden sizer (final name) and the scrambling overlay, so scrambled text never changes layout.
// Shared so the years on a label always match the category caption under it.
const CAPTION_SIZE_CLASS = "text-[0.6875rem]";
const LABEL_TEXT_CLASS =
  "block px-[0.08em] py-[0.2em] whitespace-nowrap [writing-mode:vertical-rl]";

function LabelText({ name, period }: { name: string; period?: string }) {
  return (
    <>
      {name}
      {period ? <span className={`ms-[0.7em] ${CAPTION_SIZE_CLASS}`}>{period}</span> : null}
    </>
  );
}

export function ProjectLabel({
  project,
  categoryLabel,
  emphasis,
  replayToken,
  isMotionEnabled,
  onActivate,
  onDeactivate,
  onToggle,
  onOpen,
}: ProjectLabelProps) {
  const fullText = project.labelPeriod ? `${project.name} ${project.labelPeriod}` : project.name;
  const { display, phase } = useScrambleText(fullText, {
    startDelayMs: REVEAL_BASE_DELAY_MS + project.order * REVEAL_STAGGER_MS,
    replayToken,
    isEnabled: isMotionEnabled,
  });
  const displayName = display.slice(0, project.name.length);
  const displayPeriod = project.labelPeriod
    ? display.slice(project.name.length + 1)
    : undefined;
  const liftPx = project.liftPx + (emphasis === "active" ? ACTIVE_LIFT_PX : 0);
  const hasDetail = Boolean(project.detail);

  const sharedProps = {
    "data-project-id": project.id,
    "data-scramble": phase,
    "aria-label": [project.name, project.role, project.period, categoryLabel]
      .filter(Boolean)
      .join(", "),
    onPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") onActivate(project);
    },
    onPointerLeave: (event: ReactPointerEvent<HTMLElement>) => {
      if (event.pointerType === "mouse") onDeactivate();
    },
    onFocus: (event: FocusEvent<HTMLElement>) => {
      if (event.currentTarget.matches(":focus-visible")) onActivate(project);
    },
    onBlur: onDeactivate,
    className:
      "flex flex-col items-center gap-3 outline-offset-4 outline-ink transition-[opacity,translate] duration-300 ease-out focus-visible:outline-2",
    style: {
      opacity: phase === "pending" ? 0 : EMPHASIS_OPACITY[emphasis],
      translate: `0 ${-liftPx}px`,
    },
  };

  const content = (
    <>
      <span
        className="relative block text-[1rem] leading-[1.2] sm:text-[1.0625rem]"
        style={{ rotate: `${project.tiltDeg}deg` }}
      >
        <span className={`${LABEL_TEXT_CLASS} invisible`}>
          <LabelText name={project.name} period={project.labelPeriod} />
        </span>
        <span
          className={`${LABEL_TEXT_CLASS} absolute bottom-0 left-0 max-h-[calc(100%+3rem)] overflow-hidden text-highlight-ink`}
          style={{ backgroundColor: project.labelColor }}
        >
          <LabelText name={displayName} period={displayPeriod} />
        </span>
      </span>
      <span
        className={`font-mono ${CAPTION_SIZE_CLASS} tracking-[0.06em] text-muted [writing-mode:vertical-rl]`}
      >
        {categoryLabel}
      </span>
      <span className="size-3.5 rounded-full" style={{ backgroundColor: project.dotColor }} />
    </>
  );

  if (project.href && !hasDetail) {
    return (
      <a href={project.href} target="_blank" rel="noopener noreferrer" {...sharedProps}>
        {content}
      </a>
    );
  }

  return (
    <button
      type="button"
      aria-haspopup={hasDetail ? "dialog" : undefined}
      onClick={hasDetail ? () => onOpen(project) : undefined}
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse" && !hasDetail) onToggle(project);
      }}
      {...sharedProps}
    >
      {content}
    </button>
  );
}
