"use client";

import { memo, useCallback } from "react";
import type { CanvasNode } from "@/types/canvas";

interface NodeDetailProps {
  node: CanvasNode | null;
  allNodes: CanvasNode[];
  onClose: () => void;
  onNavigateNode: (node: CanvasNode) => void;
}

const CATEGORY_LABELS: Record<string, { label: string; emoji: string; color: string }> = {
  starter: { label: "Starters", emoji: "🥗", color: "#f59e0b" },
  "first-course": { label: "First Course", emoji: "🍝", color: "#3b82f6" },
  "main-course": { label: "Main Course", emoji: "🥩", color: "#8b5cf6" },
  dessert: { label: "Dessert", emoji: "🍰", color: "#ec4899" },
};

const DIFF_LABELS: Record<string, { label: string; color: string }> = {
  beginner: { label: "Beginner", color: "#22c55e" },
  intermediate: { label: "Intermediate", color: "#f59e0b" },
  advanced: { label: "Advanced", color: "#f97316" },
  expert: { label: "Expert", color: "#ef4444" },
};

function NodeDetailInner({ node, allNodes, onClose, onNavigateNode }: NodeDetailProps) {
  const handleNavigate = useCallback(
    (nodeId: string) => {
      const target = allNodes.find((n) => n.id === nodeId);
      if (target) onNavigateNode(target);
    },
    [allNodes, onNavigateNode]
  );

  if (!node) return null;

  const cat = CATEGORY_LABELS[node.category] || { label: node.category, emoji: "📌", color: "#888" };
  const diff = DIFF_LABELS[node.difficulty] || { label: node.difficulty, color: "#888" };
  const connectedNodes = allNodes.filter((n) => node.connections.includes(n.id));

  return (
    <div className="fixed right-0 top-0 h-full w-[380px] bg-black/60 backdrop-blur-2xl border-l border-white/10 z-50 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="p-5 border-b border-white/10">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0">
            <h2 className="text-lg font-bold text-white truncate">{node.title}</h2>
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <span
                className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: cat.color + "22", color: cat.color }}
              >
                {cat.emoji} {cat.label}
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-white/10 text-white/60 font-medium">
                {node.type}
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ backgroundColor: diff.color + "22", color: diff.color }}
              >
                {diff.label}
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/10 transition-colors text-white/50 hover:text-white shrink-0"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5">
        {/* Summary */}
        <div>
          <p className="text-sm text-white/70 leading-relaxed">{node.summary}</p>
        </div>

        {/* Deep Dive */}
        {node.deepDive && (
          <div>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Deep Dive
            </h3>
            <p className="text-sm text-white/60 leading-relaxed">{node.deepDive}</p>
          </div>
        )}

        {/* Tags */}
        {node.tags.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Tags
            </h3>
            <div className="flex flex-wrap gap-1.5">
              {node.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-0.5 rounded-full bg-white/8 text-white/50"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Connected nodes */}
        {connectedNodes.length > 0 && (
          <div>
            <h3 className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2">
              Connected To
            </h3>
            <div className="space-y-1">
              {connectedNodes.map((cn) => {
                const cnCat = CATEGORY_LABELS[cn.category];
                return (
                  <button
                    key={cn.id}
                    onClick={() => handleNavigate(cn.id)}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/8 transition-colors flex items-center gap-2"
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: cnCat?.color || "#888" }}
                    />
                    <span className="text-sm text-white/70">{cn.title}</span>
                    <span className="text-xs text-white/30 ml-auto">{cn.type}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export const NodeDetail = memo(NodeDetailInner);
