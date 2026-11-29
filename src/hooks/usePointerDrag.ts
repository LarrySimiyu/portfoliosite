import { useRef, type PointerEvent as ReactPointerEvent } from "react";

export type DragDelta = { dx: number; dy: number };

type PointerDragOptions<Snapshot> = {
  shouldStart?: (target: EventTarget) => boolean;
  onStart: () => Snapshot | null;
  onMove: (snapshot: Snapshot, delta: DragDelta) => void;
};

type ActiveDrag<Snapshot> = {
  pointerId: number;
  originX: number;
  originY: number;
  snapshot: Snapshot;
};

export type PointerDragBindings = {
  onPointerDown: (event: ReactPointerEvent<HTMLElement>) => void;
  onPointerMove: (event: ReactPointerEvent<HTMLElement>) => void;
  onLostPointerCapture: (event: ReactPointerEvent<HTMLElement>) => void;
};

// Reports movement as the total offset from the press point, next to whatever the caller
// snapshotted on press, so clamped values never drift from the pointer.
export function usePointerDrag<Snapshot>({
  shouldStart,
  onStart,
  onMove,
}: PointerDragOptions<Snapshot>): PointerDragBindings {
  const activeDrag = useRef<ActiveDrag<Snapshot> | null>(null);

  return {
    onPointerDown: (event) => {
      if (event.button !== 0 || activeDrag.current) return;
      if (shouldStart && !shouldStart(event.target)) return;

      const snapshot = onStart();
      if (snapshot === null) return;

      event.currentTarget.setPointerCapture(event.pointerId);
      activeDrag.current = {
        pointerId: event.pointerId,
        originX: event.clientX,
        originY: event.clientY,
        snapshot,
      };
    },
    onPointerMove: (event) => {
      const drag = activeDrag.current;
      if (!drag || drag.pointerId !== event.pointerId) return;
      onMove(drag.snapshot, {
        dx: event.clientX - drag.originX,
        dy: event.clientY - drag.originY,
      });
    },
    onLostPointerCapture: (event) => {
      if (activeDrag.current?.pointerId === event.pointerId) activeDrag.current = null;
    },
  };
}
