"use client";

import { useState, useCallback } from "react";
import { Group, Rect, Text } from "react-konva";
import type { CanvasNode, NodeCategory } from "@/types/canvas";

const CATEGORY_COLORS: Record<NodeCategory, string> = {
  starter: "#f59e0b",
  "first-course": "#3b82f6",
  "main-course": "#8b5cf6",
  dessert: "#ec4899",
};

const TAG_COLORS: Record<NodeCategory, { bg: string; text: string }> = {
  starter: { bg: "#fef3c7", text: "#92400e" },
  "first-course": { bg: "#dbeafe", text: "#1e40af" },
  "main-course": { bg: "#ede9fe", text: "#5b21b6" },
  dessert: { bg: "#fce7f3", text: "#9d174d" },
};

interface CanvasNodeComponentProps {
  node: CanvasNode;
  onSelect: (node: CanvasNode) => void;
  isSelected: boolean;
}

export function CanvasNodeComponent({ node, onSelect, isSelected }: CanvasNodeComponentProps) {
  const [hovered, setHovered] = useState(false);

  const handleClick = useCallback(() => {
    onSelect(node);
  }, [node, onSelect]);

  const handleMouseEnter = useCallback(() => {
    setHovered(true);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setHovered(false);
  }, []);

  const categoryColor = CATEGORY_COLORS[node.category] ?? "#6b7280";
  const tagColor = TAG_COLORS[node.category] ?? { bg: "#f3f4f6", text: "#374151" };
  const scaleX = hovered ? 1.03 : 1;
  const scaleY = hovered ? 1.03 : 1;
  const offsetX = (scaleX - 1) * node.width / 2;
  const offsetY = (scaleY - 1) * node.height / 2;

  return (
    <Group
      x={node.x}
      y={node.y}
      scaleX={scaleX}
      scaleY={scaleY}
      offsetX={-offsetX}
      offsetY={-offsetY}
      onClick={handleClick}
      onTap={handleClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Rect
        x={4}
        y={4}
        width={node.width}
        height={node.height}
        fill="black"
        opacity={0.3}
        cornerRadius={12}
        listening={false}
      />

      <Rect
        width={node.width}
        height={node.height}
        fill="#fffef5"
        cornerRadius={12}
        stroke={isSelected ? categoryColor : "#e5e7eb"}
        strokeWidth={isSelected ? 2.5 : 1}
      />

      <Rect
        width={node.width}
        height={40}
        fill={categoryColor}
        cornerRadius={12}
        listening={false}
      />
      <Rect
        y={28}
        width={node.width}
        height={12}
        fill={categoryColor}
        listening={false}
      />

      <Text
        x={12}
        y={14}
        text={node.title}
        fontSize={14}
        fontStyle="bold"
        fill="#1f2937"
        width={node.width - 24}
        ellipsis
        wrap="none"
        listening={false}
      />

      <Text
        x={12}
        y={55}
        text={node.summary}
        fontSize={11}
        fill="#6b7280"
        width={node.width - 24}
        height={node.height - 110}
        wrap="word"
        listening={false}
      />

      {node.tags.slice(0, 3).map((tag, i) => {
        const pillX = 12 + i * 72;
        const pillY = node.height - 32;
        return (
          <Group key={tag} listening={false}>
            <Rect
              x={pillX}
              y={pillY}
              width={64}
              height={22}
              fill={tagColor.bg}
              cornerRadius={11}
            />
            <Text
              x={pillX}
              y={pillY + 4}
              text={tag}
              fontSize={9}
              fill={tagColor.text}
              width={64}
              align="center"
              listening={false}
            />
          </Group>
        );
      })}
    </Group>
  );
}
