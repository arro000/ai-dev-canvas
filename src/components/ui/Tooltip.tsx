"use client";

import { memo } from "react";
import type { CanvasNode } from "@/types/canvas";

interface TooltipProps {
  node: CanvasNode | null;
  mouseX: number;
  mouseY: number;
  visible: boolean;
}

function TooltipInner({ node, mouseX, mouseY, visible }: TooltipProps) {
  if (!visible || !node) return null;

  return (
    <div
      className="fixed z-[100] pointer-events-none max-w-[280px]"
      style={{
        left: mouseX + 16,
        top: mouseY + 16,
      }}
    >
      <div className="bg-black/70 backdrop-blur-xl rounded-xl border border-white/10 px-4 py-3 shadow-2xl">
        <h3 className="text-sm font-semibold text-white mb-1">{node.title}</h3>
        <p className="text-xs text-white/50 leading-relaxed line-clamp-2">
          {node.summary}
        </p>
        <div className="flex items-center gap-2 mt-2">
          <span className="text-[10px] text-white/30 uppercase font-medium">{node.type}</span>
          <span className="text-white/10">•</span>
          <span className="text-[10px] text-white/30 capitalize">{node.difficulty}</span>
        </div>
      </div>
    </div>
  );
}

export const Tooltip = memo(TooltipInner);
