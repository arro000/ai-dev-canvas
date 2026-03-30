"use client";

import { memo } from "react";

interface ToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitAll: () => void;
  visibleCategories: Set<string>;
  onToggleCategory: (cat: string) => void;
}

const categories = [
  { key: "starter", label: "Starters", emoji: "🥗", color: "#f59e0b" },
  { key: "first-course", label: "First Course", emoji: "🍝", color: "#3b82f6" },
  { key: "main-course", label: "Main Course", emoji: "🥩", color: "#8b5cf6" },
  { key: "dessert", label: "Dessert", emoji: "🍰", color: "#ec4899" },
];

function ToolbarInner({ onZoomIn, onZoomOut, onFitAll, visibleCategories, onToggleCategory }: ToolbarProps) {
  return (
    <div
      className="fixed left-4 top-1/2 -translate-y-1/2 flex flex-col gap-2 z-50"
    >
      {/* Zoom controls */}
      <div className="flex flex-col gap-1 bg-black/40 backdrop-blur-xl rounded-xl p-1.5 border border-white/10">
        <button
          onClick={onZoomIn}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          title="Zoom in (+)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="8" y1="3" x2="8" y2="13" />
            <line x1="3" y1="8" x2="13" y2="8" />
          </svg>
        </button>
        <button
          onClick={onZoomOut}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          title="Zoom out (-)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="3" y1="8" x2="13" y2="8" />
          </svg>
        </button>
        <div className="w-full h-px bg-white/10 my-0.5" />
        <button
          onClick={onFitAll}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors text-white/70 hover:text-white"
          title="Fit all (0)"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="2" width="12" height="12" rx="2" />
          </svg>
        </button>
      </div>

      {/* Category filters */}
      <div className="flex flex-col gap-1 bg-black/40 backdrop-blur-xl rounded-xl p-1.5 border border-white/10">
        {categories.map((cat) => {
          const active = visibleCategories.has(cat.key);
          return (
            <button
              key={cat.key}
              onClick={() => onToggleCategory(cat.key)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-white/10 transition-all text-left"
              style={{ opacity: active ? 1 : 0.35 }}
              title={`Toggle ${cat.label}`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
              <span className="text-xs text-white/80 whitespace-nowrap">{cat.emoji}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const Toolbar = memo(ToolbarInner);
