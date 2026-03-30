"use client";

interface ToolbarProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFitAll: () => void;
  onToggleCategory: (cat: string) => void;
  visibleCategories: Set<string>;
}

const CATEGORIES = [
  { key: "starter", label: "Starters", color: "bg-amber-500" },
  { key: "first-course", label: "Development", color: "bg-blue-500" },
  { key: "main-course", label: "Orchestration", color: "bg-purple-500" },
  { key: "dessert", label: "Optimization", color: "bg-pink-500" },
] as const;

export function Toolbar({
  onZoomIn,
  onZoomOut,
  onFitAll,
  onToggleCategory,
  visibleCategories,
}: ToolbarProps) {
  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
      <div className="flex items-center gap-2 bg-slate-800/90 backdrop-blur rounded-xl border border-slate-700 px-4 py-2">
        <button
          onClick={onZoomOut}
          className="rounded bg-slate-700 px-2.5 py-1 text-white hover:bg-slate-600"
        >
          -
        </button>
        <button
          onClick={onZoomIn}
          className="rounded bg-slate-700 px-2.5 py-1 text-white hover:bg-slate-600"
        >
          +
        </button>

        <div className="h-6 w-px bg-slate-600" />

        <button
          onClick={onFitAll}
          className="text-sm text-slate-300 hover:text-white"
        >
          Fit All
        </button>

        <div className="h-6 w-px bg-slate-600" />

        {CATEGORIES.map(({ key, label, color }) => {
          const visible = visibleCategories.has(key);
          return (
            <button
              key={key}
              onClick={() => onToggleCategory(key)}
              className={`rounded-full px-2.5 py-0.5 text-xs font-medium transition-colors ${
                visible
                  ? `${color} text-white`
                  : "bg-slate-700 text-slate-500 hover:text-slate-300"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
