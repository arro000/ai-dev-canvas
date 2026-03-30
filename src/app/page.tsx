"use client";

import dynamic from "next/dynamic";
import { useState, useMemo, useRef, useCallback } from "react";
import type { InfiniteCanvasHandle } from "@/components/canvas/InfiniteCanvas";
import { NodeDetail } from "@/components/ui/NodeDetail";
import { SearchBar } from "@/components/ui/SearchBar";
import { Toolbar } from "@/components/ui/Toolbar";
import { nodes, clusters } from "@/data/canvas-data";
import type { CanvasNode } from "@/types/canvas";

const InfiniteCanvas = dynamic(() => import("@/components/canvas/InfiniteCanvas"), {
  ssr: false,
});

const ALL_CATEGORIES = new Set(["starter", "first-course", "main-course", "dessert"]);

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<CanvasNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCategories, setVisibleCategories] = useState(ALL_CATEGORIES);
  const canvasRef = useRef<InfiniteCanvasHandle>(null);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return nodes.filter((node) => {
      if (!visibleCategories.has(node.category)) return false;
      if (!q) return true;
      return (
        node.title.toLowerCase().includes(q) ||
        node.summary.toLowerCase().includes(q) ||
        node.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, visibleCategories]);

  const filteredClusters = useMemo(() => {
    return clusters.filter((c) => visibleCategories.has(c.category));
  }, [visibleCategories]);

  const handleToggleCategory = useCallback((cat: string) => {
    setVisibleCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handleSelectNode = useCallback((node: CanvasNode | null) => {
    setSelectedNode(node);
  }, []);

  const handleNavigateNode = useCallback((nodeId: string) => {
    const node = nodes.find((n) => n.id === nodeId);
    if (node) setSelectedNode(node);
  }, []);

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1a1a2e]">
      <InfiniteCanvas
        ref={canvasRef}
        nodes={filteredNodes}
        clusters={filteredClusters}
        onSelect={handleSelectNode}
        selectedNodeId={selectedNode?.id}
      />
      <SearchBar value={searchQuery} onChange={setSearchQuery} matchCount={filteredNodes.length} />
      <Toolbar
        onZoomIn={() => canvasRef.current?.zoomIn()}
        onZoomOut={() => canvasRef.current?.zoomOut()}
        onFitAll={() => canvasRef.current?.fitAll()}
        onToggleCategory={handleToggleCategory}
        visibleCategories={visibleCategories}
      />
      <NodeDetail
        node={selectedNode}
        onClose={() => setSelectedNode(null)}
        onNavigateNode={handleNavigateNode}
      />
    </div>
  );
}
