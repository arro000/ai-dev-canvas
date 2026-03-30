"use client";

import { Arrow } from "react-konva";
import { CanvasNode } from "@/types/canvas";

interface CanvasArrowProps {
  from: string;
  to: string;
  nodes: CanvasNode[];
}

export default function CanvasArrow({ from, to, nodes }: CanvasArrowProps) {
  const fromNode = nodes.find((n) => n.id === from);
  const toNode = nodes.find((n) => n.id === to);
  if (!fromNode || !toNode) return null;

  const fromX = fromNode.x + fromNode.width / 2;
  const fromY = fromNode.y + fromNode.height / 2;
  const toX = toNode.x + toNode.width / 2;
  const toY = toNode.y + toNode.height / 2;

  return (
    <Arrow
      points={[fromX, fromY, toX, toY]}
      stroke="#ffffff"
      strokeWidth={2}
      opacity={0.2}
      pointerLength={10}
      pointerWidth={10}
      fill="#ffffff"
    />
  );
}
