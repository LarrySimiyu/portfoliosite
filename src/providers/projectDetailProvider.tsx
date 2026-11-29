"use client";

import { AnimatePresence, MotionConfig } from "motion/react";
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from "react";
import { ProjectDetailDialog } from "@/components/projectDetailDialog";
import { ProjectDetailWindow } from "@/components/projectDetailWindow";
import { WindowConnections } from "@/components/windowConnections";
import { FINE_POINTER_QUERY, useMediaQuery } from "@/hooks/useMediaQuery";
import { useWindowStack } from "@/hooks/useWindowStack";
import type { StripProject } from "@/lib/projectStripLayout";

type ProjectDetailContextValue = {
  openProject: StripProject | null;
  openDetail: (project: StripProject) => void;
  closeDetail: () => void;
};

const ProjectDetailContext = createContext<ProjectDetailContextValue | null>(null);

// On mouse devices these categories open as floating windows; everything else uses the modal.
const WINDOWED_CATEGORY_IDS: ReadonlySet<string> = new Set(["work", "projects"]);

export function ProjectDetailProvider({ children }: { children: ReactNode }) {
  const [openProject, setOpenProject] = useState<StripProject | null>(null);
  const {
    windows,
    raise: raiseWindow,
    close: closeWindow,
    setBox: setWindowBox,
  } = useWindowStack<StripProject>();
  const hasFinePointer = useMediaQuery(FINE_POINTER_QUERY);
  const closeDetail = useCallback(() => setOpenProject(null), []);
  const openDetail = useCallback(
    (project: StripProject) => {
      if (!hasFinePointer || !WINDOWED_CATEGORY_IDS.has(project.categoryId)) {
        setOpenProject(project);
        return;
      }
      raiseWindow(project);
    },
    [hasFinePointer, raiseWindow],
  );
  const value = useMemo(
    () => ({ openProject, openDetail, closeDetail }),
    [openProject, openDetail, closeDetail],
  );

  return (
    <ProjectDetailContext value={value}>
      {/* inert keeps focus and clicks out of the page while the dialog is open. */}
      <div inert={openProject !== null}>{children}</div>
      <MotionConfig reducedMotion="user">
        <div className="pointer-events-none fixed inset-0 z-30" inert={openProject !== null}>
          <WindowConnections windows={windows} />
          <AnimatePresence>
            {windows.map(({ item, stackOrder }) => (
              <ProjectDetailWindow
                key={item.id}
                project={item}
                stackOrder={stackOrder}
                onRaise={raiseWindow}
                onClose={closeWindow}
                onBoxChange={setWindowBox}
              />
            ))}
          </AnimatePresence>
        </div>
        <AnimatePresence>
          {openProject ? (
            <ProjectDetailDialog key={openProject.id} project={openProject} onClose={closeDetail} />
          ) : null}
        </AnimatePresence>
      </MotionConfig>
    </ProjectDetailContext>
  );
}

export function useProjectDetail(): ProjectDetailContextValue {
  const context = use(ProjectDetailContext);
  if (!context) throw new Error("useProjectDetail must be used inside ProjectDetailProvider");
  return context;
}
