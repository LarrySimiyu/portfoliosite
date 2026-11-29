import type { Project, ProjectCategory } from "@/content/projects";
import { paletteColorAt } from "@/lib/highlightPalette";
import { hashToUnit } from "@/lib/seededRandom";

export type StripProject = Project & {
  categoryId: string;
  order: number;
  labelColor: string;
  dotColor: string;
  liftPx: number;
  tiltDeg: number;
  labelPeriod?: string;
};

export type StripCategory = Omit<ProjectCategory, "projects"> & {
  projects: StripProject[];
};

// Stride 3 walks all 10 palette colors before repeating; offset 5 keeps the dot off the label color.
const COLOR_STRIDE = 3;
const DOT_COLOR_OFFSET = 5;
const MAX_LIFT_PX = 44;
const MAX_TILT_DEG = 1.4;

const RANGE_SEPARATOR = /\s*[–-]\s*/;
const MONTH_AND_CENTURY = /(?:[A-Za-z]+\s+)?\b\d{2}(\d{2})\b/;

// "Jan 2022 – Mar 2024" becomes "22 – 24", and a range inside one year becomes just "21".
// Words with no year after them, like "Present", stay.
function shortYearRange(period: string): string {
  const [start = period, end] = period
    .split(RANGE_SEPARATOR)
    .map((part) => part.replace(MONTH_AND_CENTURY, "$1"));
  return !end || end === start ? start : `${start} – ${end}`;
}

export function buildStripLayout(categories: ProjectCategory[]): StripCategory[] {
  let order = 0;

  return categories.map((category) => ({
    ...category,
    projects: category.projects.map((project) => {
      const position = order;
      order += 1;
      const tilt = (hashToUnit(`${project.id}:tilt`) - 0.5) * 2 * MAX_TILT_DEG;

      return {
        ...project,
        categoryId: category.id,
        order: position,
        labelColor: paletteColorAt(position * COLOR_STRIDE),
        dotColor: paletteColorAt(position * COLOR_STRIDE + DOT_COLOR_OFFSET),
        liftPx: Math.round(hashToUnit(`${project.id}:lift`) * MAX_LIFT_PX),
        tiltDeg: Math.round(tilt * 100) / 100,
        labelPeriod: project.period ? shortYearRange(project.period) : undefined,
      };
    }),
  }));
}
