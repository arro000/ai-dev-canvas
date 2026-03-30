"use client";

import { useRef, useEffect, useCallback, useState } from "react";
import type { CanvasNode, CanvasCluster } from "@/types/canvas";

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

export interface PixiCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fitAll: () => void;
  panBy: (dx: number, dy: number) => void;
  setScale: (s: number) => void;
}

export interface PixiCanvasProps {
  nodes: CanvasNode[];
  clusters: CanvasCluster[];
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  searchMatches: Set<string>;
  onSelectNode: (node: CanvasNode | null) => void;
  onHoverNode: (nodeId: string | null) => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  starter: "#f59e0b",
  "first-course": "#3b82f6",
  "main-course": "#8b5cf6",
  dessert: "#ec4899",
};

const DIFF_COLORS: Record<string, string> = {
  beginner: "#22c55e",
  intermediate: "#f59e0b",
  advanced: "#f97316",
  expert: "#ef4444",
};

const MIN_SCALE = 0.15;
const MAX_SCALE = 2.0;
const LERP = 0.12;
const NODE_HEADER_H = 36;
const PAD = 10;

export default function PixiCanvas({
  nodes,
  clusters,
  selectedNodeId,
  hoveredNodeId,
  searchMatches,
  onSelectNode,
  onHoverNode,
}: PixiCanvasProps) {
  const canvasElRef = useRef<HTMLCanvasElement>(null);
  const appRef = useRef<any>(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const targetRef = useRef({ x: 0, y: 0, scale: 0.5 });
  const rafRef = useRef(0);
  const vpRef = useRef({ w: window.innerWidth, h: window.innerHeight });
  const dashRef = useRef(0);
  const stageRef = useRef<any>(null);
  const nodesCtnRef = useRef<any>(null);
  const connsCtnRef = useRef<any>(null);
  const clustCtnRef = useRef<any>(null);
  const gridCtnRef = useRef<any>(null);
  const connGfxRef = useRef<any>(null);
  const handleRef = useRef<PixiCanvasHandle | null>(null);

  const [ready, setReady] = useState(false);

  // Initialize
  useEffect(() => {
    if (!canvasElRef.current || appRef.current) return;

    let destroyed = false;

    (async () => {
      const { Application, Container, Graphics } = await import("pixi.js");

      if (destroyed || !canvasElRef.current) return;

      const app = new Application();
      await app.init({
        canvas: canvasElRef.current,
        background: "#1a1a2e",
        resizeTo: window,
        antialias: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
      });

      if (destroyed) { app.destroy(true); return; }

      const grid = new Container();
      const clust = new Container();
      const conns = new Container();
      const nodesCtn = new Container();
      app.stage.addChild(grid, clust, conns, nodesCtn);

      stageRef.current = app.stage;
      gridCtnRef.current = grid;
      clustCtnRef.current = clust;
      connsCtnRef.current = conns;
      nodesCtnRef.current = nodesCtn;

      // Grid
      const gridGfx = new Graphics();
      const gs = 80;
      for (let x = -6000; x <= 6000; x += gs) {
        gridGfx.moveTo(x, -6000).lineTo(x, 6000).stroke({ color: "#ffffff", alpha: 0.03, width: 1 });
      }
      for (let y = -6000; y <= 6000; y += gs) {
        gridGfx.moveTo(-6000, y).lineTo(6000, y).stroke({ color: "#ffffff", alpha: 0.03, width: 1 });
      }
      grid.addChild(gridGfx);

      // Connections graphics
      const connGfx = new Graphics();
      conns.addChild(connGfx);
      connGfxRef.current = connGfx;

      // Initial camera
      app.stage.scale.set(0.5);
      targetRef.current.scale = 0.5;
      appRef.current = app;

      // Resize
      const onResize = () => {
        vpRef.current = { w: window.innerWidth, h: window.innerHeight };
        app.renderer.resize(window.innerWidth, window.innerHeight);
      };
      window.addEventListener("resize", onResize);

      // Animation loop
      const tick = () => {
        const s = app.stage;
        let changed = false;
        const t = targetRef.current;

        const ds = t.scale - s.scale.x;
        const dx = t.x - s.position.x;
        const dy = t.y - s.position.y;

        if (Math.abs(ds) > 0.0005) { s.scale.set(s.scale.x + ds * LERP); changed = true; }
        if (Math.abs(dx) > 0.3) { s.position.x += dx * LERP; changed = true; }
        if (Math.abs(dy) > 0.3) { s.position.y += dy * LERP; changed = true; }

        dashRef.current += 0.4;
        redrawConnections();

        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);

      setReady(true);
    })();

    return () => {
      destroyed = true;
      cancelAnimationFrame(rafRef.current);
      if (appRef.current) {
        appRef.current.destroy(true, { children: true });
        appRef.current = null;
      }
    };
  }, []);

  // Camera controls exposed via ref pattern
  useEffect(() => {
    const canvas = canvasElRef.current;
    if (!canvas) return;

    handleRef.current = {
      zoomIn: () => {
        const s = appRef.current?.stage?.scale?.x || 0.5;
        zoomAtCenter(Math.min(MAX_SCALE, s * 1.3));
      },
      zoomOut: () => {
        const s = appRef.current?.stage?.scale?.x || 0.5;
        zoomAtCenter(Math.max(MIN_SCALE, s * 0.7));
      },
      fitAll: () => {
        if (!nodes.length) return;
        const minX = Math.min(...nodes.map((n) => n.x));
        const minY = Math.min(...nodes.map((n) => n.y));
        const maxX = Math.max(...nodes.map((n) => n.x + n.width));
        const maxY = Math.max(...nodes.map((n) => n.y + n.height));
        const cw = maxX - minX + 300;
        const ch = maxY - minY + 300;
        const sx = vpRef.current.w / cw;
        const sy = vpRef.current.h / ch;
        const ns = Math.min(sx, sy, 1.0);
        targetRef.current = {
          x: vpRef.current.w / 2 - ((minX + maxX) / 2) * ns,
          y: vpRef.current.h / 2 - ((minY + maxY) / 2) * ns,
          scale: ns,
        };
      },
      panBy: (dx, dy) => {
        targetRef.current.x += dx;
        targetRef.current.y += dy;
      },
      setScale: (s) => zoomAtCenter(s),
    };

    (canvas as any)._handle = handleRef.current;
  }, [nodes]);

  const zoomAtCenter = useCallback((newScale: number) => {
    const app = appRef.current;
    if (!app) return;
    const cx = vpRef.current.w / 2;
    const cy = vpRef.current.h / 2;
    const os = app.stage.scale.x;
    const cs = Math.max(MIN_SCALE, Math.min(MAX_SCALE, newScale));
    targetRef.current.x = cx - (cx - targetRef.current.x) * (cs / os);
    targetRef.current.y = cy - (cy - targetRef.current.y) * (cs / os);
    targetRef.current.scale = cs;
  }, []);

  // Draw clusters
  useEffect(() => {
    if (!ready) return;
    const ctn = clustCtnRef.current;
    if (!ctn) return;

    (async () => {
      const { Graphics, Text } = await import("pixi.js");
      ctn.removeChildren();

      for (const c of clusters) {
        const g = new Graphics();
        g.roundRect(c.x, c.y, c.width, c.height, 16);
        g.fill({ color: CATEGORY_COLORS[c.category] || "#ffffff", alpha: 0.06 });
        g.stroke({ color: CATEGORY_COLORS[c.category] || "#ffffff", alpha: 0.12, width: 1 });
        ctn.addChild(g);

        const label = new Text({
          text: c.label,
          style: { fontSize: 16, fill: "#ffffff", fontWeight: "600", fontFamily: "system-ui, sans-serif" },
          x: c.x + 16,
          y: c.y + 12,
          alpha: 0.45,
        });
        ctn.addChild(label);
      }
    })();
  }, [clusters, ready]);

  // Draw connections
  const redrawConnections = useCallback(() => {
    const gfx = connGfxRef.current;
    if (!gfx) return;
    gfx.clear();

    const nodeMap = new Map(nodes.map((n) => [n.id, n]));

    for (const node of nodes) {
      for (const cid of node.connections) {
        const target = nodeMap.get(cid);
        if (!target) continue;

        const fx = node.x + node.width / 2;
        const fy = node.y + node.height / 2;
        const tx = target.x + target.width / 2;
        const ty = target.y + target.height / 2;
        const dx = tx - fx;
        const dy = ty - fy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d === 0) continue;

        const sx = fx + (dx / d) * (node.width / 2 + 6);
        const sy = fy + (dy / d) * (node.height / 2 + 6);
        const ex = tx - (dx / d) * (target.width / 2 + 6);
        const ey = ty - (dy / d) * (target.height / 2 + 6);

        const perpX = -(ey - sy) * 0.12;
        const perpY = (ex - sx) * 0.12;

        const hl = selectedNodeId === node.id || selectedNodeId === cid;

        gfx.moveTo(sx, sy);
        gfx.bezierCurveTo(sx + perpX, sy + perpY, ex + perpX, ey + perpY, ex, ey);
        gfx.stroke({
          color: "#ffffff",
          alpha: hl ? 0.45 : 0.12,
          width: hl ? 2 : 1,
          dash: hl ? undefined : { gap: 8, length: 14, offset: -dashRef.current },
          alignment: 0.5,
        });
      }
    }
  }, [nodes, selectedNodeId]);

  // Redraw connections when deps change
  useEffect(() => {
    redrawConnections();
  }, [redrawConnections]);

  // Draw nodes
  useEffect(() => {
    if (!ready) return;
    const ctn = nodesCtnRef.current;
    if (!ctn) return;

    (async () => {
      const { Graphics, Text, Container } = await import("pixi.js");
      ctn.removeChildren();

      for (const node of nodes) {
        const ctn2 = new Container();
        ctn2.x = node.x;
        ctn2.y = node.y;
        ctn2.eventMode = "static";
        ctn2.cursor = "pointer";

        const catColor = CATEGORY_COLORS[node.category] || "#ffffff";
        const isSel = selectedNodeId === node.id;
        const isHov = hoveredNodeId === node.id;
        const dim = (selectedNodeId && !isSel) || (searchMatches.size > 0 && !searchMatches.has(node.id));

        // Glow
        if (isSel || isHov) {
          const glow = new Graphics();
          glow.roundRect(-3, -3, node.width + 6, node.height + 6, 12);
          glow.fill({ color: catColor, alpha: isSel ? 0.25 : 0.12 });
          ctn2.addChild(glow);
        }

        // Body
        const body = new Graphics();
        body.roundRect(0, 0, node.width, node.height, 10);
        body.fill({ color: "#ffffff", alpha: dim ? 0.03 : 0.07 });
        body.stroke({
          color: isSel ? catColor : "#ffffff",
          alpha: isSel ? 0.8 : 0.1,
          width: isSel ? 2 : 1,
        });
        ctn2.addChild(body);

        // Header (top rounded corners only)
        const hdr = new Graphics();
        hdr.roundRect(0, 0, node.width, NODE_HEADER_H + 2, 10);
        hdr.fill({ color: catColor, alpha: dim ? 0.15 : 0.45 });
        ctn2.addChild(hdr);
        // Cover bottom rounding with body overlap
        const hdrFix = new Graphics();
        hdrFix.rect(0, NODE_HEADER_H - 2, node.width, 4);
        hdrFix.fill({ color: catColor, alpha: dim ? 0.15 : 0.45 });
        ctn2.addChild(hdrFix);

        // Title
        const title = new Text({
          text: node.title,
          style: { fontSize: 13, fill: "#ffffff", fontWeight: "700", fontFamily: "system-ui, sans-serif" },
          x: PAD, y: 9,
          alpha: dim ? 0.2 : 1,
        });
        ctn2.addChild(title);

        // Type badge
        const badge = new Text({
          text: node.type.toUpperCase(),
          style: { fontSize: 8, fill: "#ffffff", fontWeight: "600", fontFamily: "system-ui, sans-serif", letterSpacing: 0.5 },
          x: node.width - PAD - 42, y: 14,
          alpha: dim ? 0.15 : 0.5,
        });
        ctn2.addChild(badge);

        // Summary
        const summary = new Text({
          text: node.summary,
          style: {
            fontSize: 11, fill: "#ffffff", fontWeight: "400",
            fontFamily: "system-ui, sans-serif", lineHeight: 14,
            wordWrap: true, wordWrapWidth: node.width - PAD * 2,
          },
          x: PAD, y: NODE_HEADER_H + 8,
          alpha: dim ? 0.15 : 0.65,
        });
        ctn2.addChild(summary);

        // Difficulty dot
        const dot = new Graphics();
        dot.circle(node.width - 14, node.height - 14, 4);
        dot.fill({ color: DIFF_COLORS[node.difficulty] || "#ffffff", alpha: dim ? 0.15 : 0.8 });
        ctn2.addChild(dot);

        // Events
        ctn2.on("pointerdown", (e: any) => {
          e.stopPropagation();
          onSelectNode(isSel ? null : node);
        });
        ctn2.on("pointerover", () => onHoverNode(node.id));
        ctn2.on("pointerout", () => onHoverNode(null));

        ctn.addChild(ctn2);
      }
    })();
  }, [nodes, selectedNodeId, hoveredNodeId, searchMatches, ready, onSelectNode, onHoverNode]);

  // Wheel + drag handlers
  useEffect(() => {
    const el = canvasElRef.current;
    if (!el) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const app = appRef.current;
      if (!app) return;
      const os = app.stage.scale.x;
      const d = e.deltaY > 0 ? 0.92 : 1.08;
      const ns = Math.max(MIN_SCALE, Math.min(MAX_SCALE, os * d));
      targetRef.current.x = e.clientX - (e.clientX - targetRef.current.x) * (ns / os);
      targetRef.current.y = e.clientY - (e.clientY - targetRef.current.y) * (ns / os);
      targetRef.current.scale = ns;
    };

    const onDown = (e: PointerEvent) => {
      if (e.target === el) {
        dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        el.style.cursor = "grabbing";
      }
    };
    const onMove = (e: PointerEvent) => {
      if (dragRef.current.active) {
        targetRef.current.x += e.clientX - dragRef.current.lastX;
        targetRef.current.y += e.clientY - dragRef.current.lastY;
        dragRef.current.lastX = e.clientX;
        dragRef.current.lastY = e.clientY;
      }
    };
    const onUp = () => {
      dragRef.current.active = false;
      if (el) el.style.cursor = "default";
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
    };
  }, []);

  return (
    <canvas
      ref={canvasElRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
      }}
    />
  );
}
