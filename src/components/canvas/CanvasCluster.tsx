"use client";

import { Rect, Text } from "react-konva";
import type { CanvasCluster as CanvasClusterType } from "@/types/canvas";

interface CanvasClusterProps {
  cluster: CanvasClusterType;
}

export function CanvasCluster({ cluster }: CanvasClusterProps) {
  return (
    <>
      <Rect
        x={cluster.x}
        y={cluster.y}
        width={cluster.width}
        height={cluster.height}
        fill={cluster.color}
        fillAfterStrokeEnabled
        opacity={0.08}
        stroke={cluster.color}
        strokeEnabled
        strokeWidth={2}
        dash={[10, 5]}
        cornerRadius={20}
        listening={false}
      />
      <Rect
        x={cluster.x}
        y={cluster.y}
        width={cluster.width}
        height={cluster.height}
        fill="transparent"
        stroke={cluster.color}
        strokeWidth={2}
        dash={[10, 5]}
        cornerRadius={20}
        opacity={0.3}
        listening={false}
      />
      <Text
        x={cluster.x + 15}
        y={cluster.y + 15}
        text={cluster.label}
        fontSize={16}
        fill={cluster.color}
        fontStyle="bold"
        listening={false}
      />
    </>
  );
}
