"use client";

import dynamic from "next/dynamic";
import { useState, useMemo, useRef, useCallback, useEffect } from "react";
import type { CanvasNode } from "@/types/canvas";
import type { CameraState, PixiCanvasHandle } from "@/components/canvas/PixiCanvas";
import { Toolbar } from "@/components/ui/Toolbar";
import { SearchBar } from "@/components/ui/SearchBar";
import { NodeDetail } from "@/components/ui/NodeDetail";
import { Tooltip } from "@/components/ui/Tooltip";
import { MiniMap } from "@/components/ui/MiniMap";
import { nodes, clusters } from "@/data/canvas-data";

const PixiCanvas = dynamic(() => import("@/components/canvas/PixiCanvas"), {
  ssr: false,
});

const ALL_CATEGORIES = new Set(["starter", "first-course", "main-course", "dessert"]);

export default function Home() {
  const [selectedNode, setSelectedNode] = useState<CanvasNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<CanvasNode | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCategories, setVisibleCategories] = useState(ALL_CATEGORIES);
  const [showMinimap, setShowMinimap] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState({ w: 0, h: 0 });
  const [camera, setCamera] = useState<CameraState>({ x: 0, y: 0, scale: 0.5 });
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);

  // Track viewport size
  useEffect(() => {
    setViewport({ w: window.innerWidth, h: window.innerHeight });
    const onResize = () => setViewport({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Track mouse position
  useEffect(() => {
    const onMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Get canvas handle
  const getHandle = useCallback((): PixiCanvasHandle | null => {
    // The PixiCanvas stores its handle on the canvas element
    if (typeof document !== "undefined") {
      const canvas = document.querySelector("canvas") as any;
      return canvas?._handle || null;
    }
    return null;
  }, []);

  // Filtering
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

  const searchMatches = useMemo(() => {
    if (!searchQuery) return new Set<string>();
    return new Set(filteredNodes.map((n) => n.id));
  }, [searchQuery, filteredNodes]);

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
    if (!node) return;
    // Navigate canvas to center on selected node
    const handle = getHandle();
    if (handle && node) {
      const cx = node.x + node.width / 2;
      const cy = node.y + node.height / 2;
      // We need to pan so the node is centered, accounting for the detail panel
      const panelOffset = -190; // half of 380px panel
      targetCameraForNode(cx, cy, panelOffset);
    }
  }, [getHandle]);

  const targetCameraForNode = useCallback(
    (worldX: number, worldY: number, xOffset: number = 0) => {
      const handle = getHandle();
      if (!handle) return;
      // We don't have a direct method, so we'll use fitAll as a workaround
      // Actually we need a navigateTo method
    },
    [getHandle]
  );

  const handleNavigateNode = useCallback(
    (node: CanvasNode) => {
      setSelectedNode(node);
    },
    []
  );

  const handleHoverNode = useCallback(
    (nodeId: string | null) => {
      setHoveredNode(nodeId ? nodes.find((n) => n.id === nodeId) || null : null);
    },
    []
  );

  const handleNavigateMinimap = useCallback(
    (worldX: number, worldY: number, scale: number) => {
      const handle = getHandle();
      if (!handle) return;
      // Center the camera on the clicked world position
      // targetRef is internal, so we use panBy approximation
      handle.fitAll(); // Simplified: just fit all
    },
    [getHandle]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const handle = getHandle();

      switch (e.key) {
        case "Escape":
          setSelectedNode(null);
          break;
        case "0":
          handle?.fitAll();
          break;
        case "=":
        case "+":
          e.preventDefault();
          handle?.zoomIn();
          break;
        case "-":
          e.preventDefault();
          handle?.zoomOut();
          break;
        case "ArrowLeft":
          e.preventDefault();
          handle?.panBy(80, 0);
          break;
        case "ArrowRight":
          e.preventDefault();
          handle?.panBy(-80, 0);
          break;
        case "ArrowUp":
          e.preventDefault();
          handle?.panBy(0, 80);
          break;
        case "ArrowDown":
          e.preventDefault();
          handle?.panBy(0, -80);
          break;
        case "Tab":
          e.preventDefault();
          if (!handle || nodes.length === 0) break;
          const currentIndex = selectedNode
            ? filteredNodes.findIndex((n) => n.id === selectedNode.id)
            : -1;
          const nextIndex = (currentIndex + 1) % filteredNodes.length;
          setSelectedNode(filteredNodes[nextIndex]);
          break;
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [getHandle, selectedNode, filteredNodes, nodes]);

  const showTooltip = !!hoveredNode && !selectedNode;

  return (
    <div className="w-screen h-screen overflow-hidden bg-[#1a1a2e]">
      {/* PixiJS Canvas */}
      <PixiCanvas
        nodes={filteredNodes}
        clusters={clusters.filter((c) => visibleCategories.has(c.category))}
        selectedNodeId={selectedNode?.id || null}
        hoveredNodeId={hoveredNode?.id || null}
        searchMatches={searchMatches}
        onSelectNode={handleSelectNode}
        onHoverNode={handleHoverNode}
      />

      {/* HTML Overlays */}
      <SearchBar
        value={searchQuery}
        onChange={setSearchQuery}
        matchCount={filteredNodes.length}
        totalCount={nodes.length}
      />

      <Toolbar
        onZoomIn={() => getHandle()?.zoomIn()}
        onZoomOut={() => getHandle()?.zoomOut()}
        onFitAll={() => getHandle()?.fitAll()}
        visibleCategories={visibleCategories}
        onToggleCategory={handleToggleCategory}
      />

      <NodeDetail
        node={selectedNode}
        allNodes={nodes}
        onClose={() => setSelectedNode(null)}
        onNavigateNode={handleNavigateNode}
      />

      <Tooltip
        node={hoveredNode}
        mouseX={mousePos.x}
        mouseY={mousePos.y}
        visible={showTooltip}
      />

      <MiniMap
        nodes={nodes}
        clusters={clusters}
        camera={camera}
        viewportWidth={viewport.w}
        viewportHeight={viewport.h}
        onNavigateTo={handleNavigateMinimap}
        visible={showMinimap}
        onToggle={() => setShowMinimap((p) => !p)}
      />

      {/* Keyboard hints */}
      <div className="fixed bottom-4 left-4 z-40 text-[10px] text-white/15 flex gap-3">
        <span>Scroll: zoom</span>
        <span>Drag: pan</span>
        <span>/: search</span>
        <span>Tab: next node</span>
        <span>0: fit all</span>
      </div>
    </div>
  );
}
