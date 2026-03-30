// Canvas node types
export type NodeCategory = "starter" | "first-course" | "main-course" | "dessert";
export type NodeType = "concept" | "tool" | "pattern" | "workflow" | "case-study";
export type Difficulty = "beginner" | "intermediate" | "advanced" | "expert";

export interface CanvasNode {
  id: string;
  title: string;
  summary: string;
  deepDive?: string;
  category: NodeCategory;
  type: NodeType;
  tags: string[];
  difficulty: Difficulty;
  x: number;
  y: number;
  width: number;
  height: number;
  color?: string;
  connections: string[]; // IDs of connected nodes
  icon?: string;
}

export interface CanvasConnection {
  id: string;
  from: string; // node ID
  to: string; // node ID
  label?: string;
  type: "flow" | "dependency" | "related";
}

export interface CanvasCluster {
  id: string;
  label: string;
  category: NodeCategory;
  color: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DecisionInput {
  query: string;
  context?: {
    teamSize?: number;
    timeline?: string;
    existingTech?: string[];
    experience?: "junior" | "mid" | "senior" | "staff";
  };
}

export interface DecisionOutput {
  recommended: {
    tools: string[];
    workflow: string[];
    tradeoffs: string[];
  };
  path: string[]; // node IDs to highlight
  reasoning: string;
}
