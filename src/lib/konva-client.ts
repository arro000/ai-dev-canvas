const KonvaComponent = ({ children }: { children?: React.ReactNode }) => {
  return null;
};

export const Stage = typeof window !== "undefined"
  ? require("react-konva").Stage
  : KonvaComponent;

export const Layer = typeof window !== "undefined"
  ? require("react-konva").Layer
  : KonvaComponent;

export const Rect = typeof window !== "undefined"
  ? require("react-konva").Rect
  : KonvaComponent;

export const Text = typeof window !== "undefined"
  ? require("react-konva").Text
  : KonvaComponent;

export const Arrow = typeof window !== "undefined"
  ? require("react-konva").Arrow
  : KonvaComponent;

export const Group = typeof window !== "undefined"
  ? require("react-konva").Group
  : KonvaComponent;
