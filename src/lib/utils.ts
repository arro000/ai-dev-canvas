import { CanvasNode, CanvasCluster } from "@/types/canvas";

// Color mapping for categories
const categoryColors: Record<string, string> = {
  starter: "#f59e0b",      // amber
  "first-course": "#3b82f6", // blue
  "main-course": "#8b5cf6",  // purple
  dessert: "#ec4899",       // pink
  tool: "#10b981",          // emerald
};

export function getNodeColor(node: CanvasNode): string {
  return node.color || categoryColors[node.category] || "#6b7280";
}

export function getClusterColor(category: string): string {
  return categoryColors[category] || "#6b7280";
}
