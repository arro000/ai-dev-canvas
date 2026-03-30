"use client";

import { useState, useRef, useEffect, useCallback, useMemo, forwardRef, useImperativeHandle } from "react";
import { Stage, Layer } from "react-konva";
import type Konva from "konva";
import { CanvasCluster } from "./CanvasCluster";
import CanvasArrow from "./CanvasArrow";
import { CanvasNodeComponent } from "./CanvasNodeComponent";
import type { CanvasNode, CanvasCluster as CanvasClusterType } from "@/types/canvas";

const SCALE_BY = 1.1;
const MIN_SCALE = 0.1;
const MAX_SCALE = 5;

function buildConnections(nodes: CanvasNode[]): { from: string; to: string }[] {
  const nodeIds = new Set(nodes.map((n) => n.id));
  const seen = new Set<string>();
  const result: { from: string; to: string }[] = [];
  for (const node of nodes) {
    for (const targetId of node.connections) {
      if (!nodeIds.has(targetId)) continue;
      const key = [node.id, targetId].sort().join("->");
      if (!seen.has(key)) {
        seen.add(key);
        result.push({ from: node.id, to: targetId });
      }
    }
  }
  return result;
}

export interface InfiniteCanvasHandle {
  zoomIn: () => void;
  zoomOut: () => void;
  fitAll: () => void;
}

interface InfiniteCanvasProps {
  nodes: CanvasNode[];
  clusters: CanvasClusterType[];
  onSelect: (node: CanvasNode | null) => void;
  selectedNodeId?: string | null;
}

const InfiniteCanvas = forwardRef<InfiniteCanvasHandle, InfiniteCanvasProps>(
  function InfiniteCanvas({ nodes, clusters, onSelect, selectedNodeId }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const [stageScale, setStageScale] = useState(1);
    const [stagePosition, setStagePosition] = useState({ x: 0, y: 0 });

    const connections = useMemo(() => buildConnections(nodes), [nodes]);

    useEffect(() => {
      const updateSize = () => {
        if (containerRef.current) {
          setDimensions({
            width: containerRef.current.offsetWidth,
            height: containerRef.current.offsetHeight,
          });
        }
      };
      updateSize();
      window.addEventListener("resize", updateSize);
      return () => window.removeEventListener("resize", updateSize);
    }, []);

    const handleWheel = useCallback((e: Konva.KonvaEventObject<WheelEvent>) => {
      e.evt.preventDefault();
      const stage = e.target.getStage();
      if (!stage) return;

      const oldScale = stage.scaleX();
      const pointer = stage.getPointerPosition();
      if (!pointer) return;

      const direction = e.evt.deltaY > 0 ? -1 : 1;
      const newScale = Math.max(
        MIN_SCALE,
        Math.min(MAX_SCALE, direction > 0 ? oldScale * SCALE_BY : oldScale / SCALE_BY)
      );

      const mousePointTo = {
        x: (pointer.x - stage.x()) / oldScale,
        y: (pointer.y - stage.y()) / oldScale,
      };

      setStageScale(newScale);
      setStagePosition({
        x: pointer.x - mousePointTo.x * newScale,
        y: pointer.y - mousePointTo.y * newScale,
      });
    }, []);

    useImperativeHandle(ref, () => ({
      zoomIn: () => {
        setStageScale((s) => Math.min(MAX_SCALE, s * SCALE_BY));
      },
      zoomOut: () => {
        setStageScale((s) => Math.max(MIN_SCALE, s / SCALE_BY));
      },
      fitAll: () => {
        setStageScale(1);
        setStagePosition({ x: 0, y: 0 });
      },
    }));

    return (
      <div ref={containerRef} style={{ width: "100%", height: "100%" }}>
        <Stage
          width={dimensions.width}
          height={dimensions.height}
          scaleX={stageScale}
          scaleY={stageScale}
          x={stagePosition.x}
          y={stagePosition.y}
          draggable
          onWheel={handleWheel}
          onDragEnd={(e) => {
            setStagePosition({ x: e.target.x(), y: e.target.y() });
          }}
        >
          <Layer>
            {clusters.map((cluster) => (
              <CanvasCluster key={cluster.id} cluster={cluster} />
            ))}
            {connections.map((conn, i) => (
              <CanvasArrow key={`${conn.from}-${conn.to}-${i}`} from={conn.from} to={conn.to} nodes={nodes} />
            ))}
            {nodes.map((node) => (
              <CanvasNodeComponent
                key={node.id}
                node={node}
                isSelected={selectedNodeId === node.id}
                onSelect={onSelect}
              />
            ))}
          </Layer>
        </Stage>
      </div>
    );
  }
);

InfiniteCanvas.displayName = "InfiniteCanvas";

export default InfiniteCanvas;
