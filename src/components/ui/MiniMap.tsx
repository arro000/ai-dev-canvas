"use client";

import { memo, useCallback, useMemo } from "react";
import type { CanvasNode, CanvasCluster } from "@/types/canvas";
import type { CameraState } from "@/components/canvas/PixiCanvas";

interface MiniMapProps {
  nodes: CanvasNode[];
  clusters: CanvasCluster[];
  camera: CameraState;
  viewportWidth: number;
  viewportHeight: number;
  onNavigateTo: (worldX: number, worldY: number, scale: number) => void;
  visible: boolean;
  onToggle: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  starter: "#f59e0b",
  "first-course": "#3b82f6",
  "main-course": "#8b5cf6",
  dessert: "#ec4899",
};

function MiniMapInner({
  nodes,
  clusters,
  camera,
  viewportWidth,
  viewportHeight,
  onNavigateTo,
  visible,
  onToggle,
}: MiniMapProps) {
  const bounds = useMemo(() => {
    if (nodes.length === 0) return { minX: 0, minY: 0, maxX: 2800, maxY: 2000 };
    const minX = Math.min(...nodes.map((n) => n.x), ...clusters.map((c) => c.x));
    const minY = Math.min(...nodes.map((n) => n.y), ...clusters.map((c) => c.y));
    const maxX = Math.max(...nodes.map((n) => n.x + n.width), ...clusters.map((c) => c.x + c.width));
    const maxY = Math.max(...nodes.map((n) => n.y + n.height), ...clusters.map((c) => c.y + c.height));
    return {
      minX: minX - 100,
      minY: minY - 100,
      maxX: maxX + 100,
      maxY: maxY + 100,
    };
  }, [nodes, clusters]);

  const mapW = 200;
  const mapH = 140;
  const contentW = bounds.maxX - bounds.minX;
  const contentH = bounds.maxY - bounds.minY;
  const mapScale = Math.min(mapW / contentW, mapH / contentH);

  const toMapX = (wx: number) => (wx - bounds.minX) * mapScale;
  const toMapY = (wy: number) => (wy - bounds.minY) * mapScale;

  const viewportRect = useMemo(() => {
    const topLeftX = -camera.x / camera.scale;
    const topLeftY = -camera.y / camera.scale;
    const vw = viewportWidth / camera.scale;
    const vh = viewportHeight / camera.scale;
    return {
      x: toMapX(topLeftX),
      y: toMapY(topLeftY),
      w: vw * mapScale,
      h: vh * mapScale,
    };
  }, [camera, viewportWidth, viewportHeight, toMapX, toMapY, mapScale]);

  const handleClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const worldX = mx / mapScale + bounds.minX;
      const worldY = my / mapScale + bounds.minY;
      onNavigateTo(worldX, worldY, camera.scale);
    },
    [mapScale, bounds, camera.scale, onNavigateTo]
  );

  if (!visible) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-4 right-4 z-50 w-8 h-8 bg-black/40 backdrop-blur-xl rounded-lg border border-white/10 flex items-center justify-center text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors"
        title="Show minimap"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="1" y="1" width="14" height="14" rx="2" />
          <rect x="4" y="4" width="5" height="4" rx="0.5" fill="currentColor" opacity="0.3" />
        </svg>
      </button>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="relative">
        <div
          className="bg-black/50 backdrop-blur-xl rounded-xl border border-white/10 cursor-pointer overflow-hidden"
          style={{ width: mapW, height: mapH }}
          onClick={handleClick}
        >
          {/* Clusters */}
          {clusters.map((c) => (
            <div
              key={c.id}
              className="absolute rounded-sm"
              style={{
                left: toMapX(c.x),
                top: toMapY(c.y),
                width: c.width * mapScale,
                height: c.height * mapScale,
                backgroundColor: CATEGORY_COLORS[c.category] || "#888",
                opacity: 0.15,
              }}
            />
          ))}

          {/* Nodes */}
          {nodes.map((n) => (
            <div
              key={n.id}
              className="absolute rounded-full"
              style={{
                left: toMapX(n.x + n.width / 2) - 2,
                top: toMapY(n.y + n.height / 2) - 2,
                width: 4,
                height: 4,
                backgroundColor: CATEGORY_COLORS[n.category] || "#888",
                opacity: 0.7,
              }}
            />
          ))}

          {/* Viewport */}
          <div
            className="absolute border-2 border-white/60 rounded-sm pointer-events-none"
            style={{
              left: Math.max(0, viewportRect.x),
              top: Math.max(0, viewportRect.y),
              width: Math.min(mapW, viewportRect.w),
              height: Math.min(mapH, viewportRect.h),
            }}
          />
        </div>
        <button
          onClick={onToggle}
          className="absolute -top-2 -right-2 w-5 h-5 bg-black/60 rounded-full border border-white/10 flex items-center justify-center text-white/40 hover:text-white text-xs"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

export const MiniMap = memo(MiniMapInner);
