"use client";

import type { CanvasNode, NodeCategory, Difficulty } from "@/types/canvas";

const categoryColors: Record<NodeCategory, string> = {
  starter: "bg-emerald-500/20 text-emerald-400",
  "first-course": "bg-blue-500/20 text-blue-400",
  "main-course": "bg-purple-500/20 text-purple-400",
  dessert: "bg-amber-500/20 text-amber-400",
};

const difficultyColors: Record<Difficulty, string> = {
  beginner: "bg-green-500/20 text-green-400",
  intermediate: "bg-yellow-500/20 text-yellow-400",
  advanced: "bg-orange-500/20 text-orange-400",
  expert: "bg-red-500/20 text-red-400",
};

interface NodeDetailProps {
  node: CanvasNode | null;
  onClose: () => void;
  onNavigateNode: (nodeId: string) => void;
}

export function NodeDetail({ node, onClose, onNavigateNode }: NodeDetailProps) {
  if (!node) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/40"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 z-50 flex h-full w-96 flex-col border-l border-slate-700 bg-slate-800/95 backdrop-blur">
        <div className="flex items-center justify-between border-b border-slate-700 px-6 py-4">
          <h2 className="text-xl font-bold text-white">{node.title}</h2>
          <button
            onClick={onClose}
            className="text-slate-400 transition-colors hover:text-white"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${categoryColors[node.category]}`}>
              {node.category}
            </span>
            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${difficultyColors[node.difficulty]}`}>
              {node.difficulty}
            </span>
          </div>

          <p className="mb-6 leading-relaxed text-slate-300">
            {node.deepDive ?? node.summary}
          </p>

          {node.tags.length > 0 && (
            <div className="mb-6">
              <h3 className="mb-2 text-sm font-semibold text-slate-400">Tags</h3>
              <div className="flex flex-wrap gap-1.5">
                {node.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center rounded-full bg-slate-700/50 px-2.5 py-0.5 text-xs text-slate-300"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {node.connections.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-semibold text-slate-400">Connected to</h3>
              <ul className="space-y-1">
                {node.connections.map((connId) => (
                  <li key={connId}>
                    <button
                      onClick={() => onNavigateNode(connId)}
                      className="w-full rounded px-2 py-1 text-left text-sm text-blue-400 transition-colors hover:bg-slate-700/50 hover:text-blue-300"
                    >
                      {connId}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
