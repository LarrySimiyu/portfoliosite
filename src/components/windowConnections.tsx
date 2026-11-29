"use client";

import { motion } from "motion/react";
import type { StackedWindow, WindowBox } from "@/hooks/useWindowStack";
import type { StripProject } from "@/lib/projectStripLayout";

type Point = { x: number; y: number };
type Segment = { start: Point; end: Point };

const NODE_SIZE_PX = 10;

function centerOf(box: WindowBox): Point {
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

// How far along a center-to-center line of slope (dx, dy) the box's own edge sits.
function edgeFraction(box: WindowBox, dx: number, dy: number): number {
  return Math.min(box.width / 2 / Math.abs(dx), box.height / 2 / Math.abs(dy));
}

// The visible stretch between two boxes, from one border to the other.
// Null once the boxes touch or overlap and nothing is left to draw.
function segmentBetween(from: WindowBox, to: WindowBox): Segment | null {
  const origin = centerOf(from);
  const target = centerOf(to);
  const dx = target.x - origin.x;
  const dy = target.y - origin.y;
  if (dx === 0 && dy === 0) return null;

  const startAt = edgeFraction(from, dx, dy);
  const endAt = 1 - edgeFraction(to, dx, dy);
  if (startAt >= endAt) return null;

  return {
    start: { x: origin.x + dx * startAt, y: origin.y + dy * startAt },
    end: { x: origin.x + dx * endAt, y: origin.y + dy * endAt },
  };
}

function ConnectionNode({ center, color }: { center: Point; color: string }) {
  return (
    <rect
      x={center.x - NODE_SIZE_PX / 2}
      y={center.y - NODE_SIZE_PX / 2}
      width={NODE_SIZE_PX}
      height={NODE_SIZE_PX}
      style={{ fill: color }}
    />
  );
}

export function WindowConnections({ windows }: { windows: StackedWindow<StripProject>[] }) {
  const connections = windows.flatMap((from, index) =>
    windows.slice(index + 1).flatMap((to) => {
      const segment = from.box && to.box ? segmentBetween(from.box, to.box) : null;
      if (!segment) return [];
      return [
        {
          ...segment,
          key: `${from.item.id}:${to.item.id}`,
          startColor: from.item.dotColor,
          endColor: to.item.dotColor,
        },
      ];
    }),
  );

  return (
    <svg aria-hidden className="absolute inset-0 size-full stroke-ink">
      {connections.map(({ key, start, end, startColor, endColor }) => (
        <motion.g
          key={key}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
        >
          <line x1={start.x} y1={start.y} x2={end.x} y2={end.y} />
          <ConnectionNode center={start} color={startColor} />
          <ConnectionNode center={end} color={endColor} />
        </motion.g>
      ))}
    </svg>
  );
}
