import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import { usePointerDrag, type PointerDragBindings } from "@/hooks/usePointerDrag";
import { hashToUnit } from "@/lib/seededRandom";

// A null height means the window still sizes to its content.
type WindowRect = { x: number; y: number; width: number; height: number | null };
type MeasuredRect = WindowRect & { height: number };

type WindowGeometry = {
  elementRef: RefObject<HTMLDivElement | null>;
  frameStyle: CSSProperties;
  moveBindings: PointerDragBindings;
  resizeBindings: PointerDragBindings;
};

const VIEWPORT_MARGIN_PX = 12;
const DEFAULT_WIDTH_PX = 448;
const MIN_WIDTH_PX = 260;
const MIN_HEIGHT_PX = 220;
const MAX_INITIAL_TOP_RATIO = 0.18;

export function isWindowControl(target: EventTarget): boolean {
  return target instanceof Element && target.closest("a, button") !== null;
}

function viewportSize(): { width: number; height: number } {
  const { clientWidth, clientHeight } = document.documentElement;
  return { width: clientWidth, height: clientHeight };
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max));
}

function initialRect(seed: string): WindowRect {
  const viewport = viewportSize();
  const width = Math.min(DEFAULT_WIDTH_PX, viewport.width - 2 * VIEWPORT_MARGIN_PX);
  const freeWidth = viewport.width - width - 2 * VIEWPORT_MARGIN_PX;

  return {
    x: Math.round(VIEWPORT_MARGIN_PX + hashToUnit(`${seed}:windowX`) * freeWidth),
    y: Math.round(
      VIEWPORT_MARGIN_PX + hashToUnit(`${seed}:windowY`) * viewport.height * MAX_INITIAL_TOP_RATIO,
    ),
    width,
    height: null,
  };
}

function fitToViewport<Rect extends WindowRect>(rect: Rect, measuredHeight: number): Rect {
  const viewport = viewportSize();
  const width = Math.min(rect.width, viewport.width - 2 * VIEWPORT_MARGIN_PX);
  const height =
    rect.height === null ? null : Math.min(rect.height, viewport.height - 2 * VIEWPORT_MARGIN_PX);

  return {
    ...rect,
    x: clamp(rect.x, VIEWPORT_MARGIN_PX, viewport.width - width - VIEWPORT_MARGIN_PX),
    y: clamp(
      rect.y,
      VIEWPORT_MARGIN_PX,
      viewport.height - (height ?? measuredHeight) - VIEWPORT_MARGIN_PX,
    ),
    width,
    height,
  };
}

function resizedFrom(start: MeasuredRect, dx: number, dy: number): MeasuredRect {
  const viewport = viewportSize();

  return {
    ...start,
    width: clamp(start.width + dx, MIN_WIDTH_PX, viewport.width - start.x - VIEWPORT_MARGIN_PX),
    height: clamp(start.height + dy, MIN_HEIGHT_PX, viewport.height - start.y - VIEWPORT_MARGIN_PX),
  };
}

// Position and size for a floating window, kept inside the viewport while it is dragged,
// resized, or the browser itself changes size.
export function useWindowGeometry(seed: string): WindowGeometry {
  const elementRef = useRef<HTMLDivElement>(null);
  const [rect, setRect] = useState<WindowRect>(() => initialRect(seed));

  // Layout size, not the bounding box, so the entry scale animation does not skew it.
  const measure = (): MeasuredRect | null => {
    const element = elementRef.current;
    if (!element) return null;
    return { ...rect, width: element.offsetWidth, height: element.offsetHeight };
  };

  const moveBindings = usePointerDrag<MeasuredRect>({
    shouldStart: (target) => !isWindowControl(target),
    onStart: measure,
    onMove: (start, { dx, dy }) =>
      setRect(fitToViewport({ ...start, x: start.x + dx, y: start.y + dy }, start.height)),
  });

  const resizeBindings = usePointerDrag<MeasuredRect>({
    onStart: measure,
    onMove: (start, { dx, dy }) => setRect(resizedFrom(start, dx, dy)),
  });

  useEffect(() => {
    const refit = () => {
      const element = elementRef.current;
      if (!element) return;
      setRect((previous) => fitToViewport(previous, element.offsetHeight));
    };

    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, []);

  const frameStyle = useMemo<CSSProperties>(
    () => ({
      left: rect.x,
      top: rect.y,
      width: rect.width,
      height: rect.height ?? undefined,
      maxHeight:
        rect.height === null ? `calc(100svh - ${rect.y + VIEWPORT_MARGIN_PX}px)` : undefined,
    }),
    [rect],
  );

  return { elementRef, frameStyle, moveBindings, resizeBindings };
}
