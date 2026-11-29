"use client";

import { useCallback, useEffect, useState } from "react";
import { ProjectLabel, type ProjectEmphasis } from "@/components/projectLabel";
import { projectCategories } from "@/content/projects";
import { REDUCED_MOTION_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { buildStripLayout, type StripProject } from "@/lib/projectStripLayout";
import { useCursor } from "@/providers/cursorProvider";
import { useProjectDetail } from "@/providers/projectDetailProvider";

const stripCategories = buildStripLayout(projectCategories);
const allProjects = stripCategories.flatMap((category) => category.projects);
const RESCRAMBLED_ON_HOVER = 2;

function emphasisFor(project: StripProject, active: StripProject | null): ProjectEmphasis {
  if (!active) return "idle";
  if (project.id === active.id) return "active";
  return project.categoryId === active.categoryId ? "sibling" : "dimmed";
}

function pickOthers(excludedId: string, count: number): StripProject[] {
  const pool = allProjects.filter((project) => project.id !== excludedId);
  const picks: StripProject[] = [];
  while (picks.length < count && pool.length > 0) {
    const [pick] = pool.splice(Math.floor(Math.random() * pool.length), 1);
    picks.push(pick);
  }
  return picks;
}

export function ProjectStrip() {
  const [active, setActive] = useState<StripProject | null>(null);
  const [replayTokens, setReplayTokens] = useState<Record<string, number>>({});
  const { setActiveColor } = useCursor();
  const { openProject, openDetail } = useProjectDetail();
  const emphasized = openProject ?? active;
  const isReducedMotion = useMediaQuery(REDUCED_MOTION_QUERY);

  const activate = useCallback(
    (project: StripProject) => {
      setActive(project);
      setActiveColor(project.labelColor);
      const rescrambled = pickOthers(project.id, RESCRAMBLED_ON_HOVER);
      setReplayTokens((previous) => {
        const next = { ...previous };
        for (const other of rescrambled) next[other.id] = (next[other.id] ?? 0) + 1;
        return next;
      });
    },
    [setActiveColor],
  );

  const deactivate = useCallback(() => {
    setActive(null);
    setActiveColor(null);
  }, [setActiveColor]);

  const open = useCallback(
    (project: StripProject) => {
      deactivate();
      openDetail(project);
    },
    [deactivate, openDetail],
  );

  const toggle = useCallback(
    (project: StripProject) => {
      if (active?.id === project.id) {
        deactivate();
        return;
      }
      activate(project);
    },
    [active, activate, deactivate],
  );

  useEffect(() => {
    if (!active) return;

    const clearOnOutsideTap = (event: PointerEvent) => {
      if (event.pointerType === "mouse") return;
      if (event.target instanceof Element && event.target.closest("[data-project-id]")) return;
      deactivate();
    };

    document.addEventListener("pointerdown", clearOnOutsideTap);
    return () => document.removeEventListener("pointerdown", clearOnOutsideTap);
  }, [active, deactivate]);

  return (
    <section
      aria-label="Projects"
      className="-mt-12 overflow-x-auto overscroll-x-contain [scrollbar-width:none]"
    >
      {/* pt-32 is headroom for lifted and scrambling labels; -mt-12 above cancels the extra height. */}
      <div className="mx-auto flex w-max items-end gap-x-12 px-5 pt-32 pb-8 sm:gap-x-20 sm:px-8 sm:pb-10">
        {stripCategories.map((category) => {
          const isCategoryActive = emphasized?.categoryId === category.id;

          return (
            <div key={category.id} className="flex flex-col-reverse">
              <h2
                className="mt-9 font-mono text-xs tracking-[0.06em] transition-[color,opacity] duration-300"
                style={{
                  color: isCategoryActive ? "var(--color-ink)" : "var(--color-muted)",
                  opacity: emphasized && !isCategoryActive ? 0.3 : 1,
                }}
              >
                {category.label} ({String(category.projects.length).padStart(2, "0")})
              </h2>
              <ul className="flex items-end gap-x-3.5 sm:gap-x-5">
                {category.projects.map((project) => (
                  <li key={project.id}>
                    <ProjectLabel
                      project={project}
                      categoryLabel={category.label}
                      emphasis={emphasisFor(project, emphasized)}
                      replayToken={replayTokens[project.id] ?? 0}
                      isMotionEnabled={!isReducedMotion}
                      onActivate={activate}
                      onDeactivate={deactivate}
                      onToggle={toggle}
                      onOpen={open}
                    />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
