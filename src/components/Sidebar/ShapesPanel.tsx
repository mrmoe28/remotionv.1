import React from "react";
import { fabricCanvas } from "../../lib/canvasContext";
import { addShapeToCanvas } from "../../lib/fabricBridge";

interface ShapeItem {
  type: string;
  label: string;
  icon: React.ReactNode;
}

const shapes: ShapeItem[] = [
  {
    type: "rect",
    label: "Rectangle",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <rect
          x={4}
          y={6}
          width={24}
          height={20}
          fill="currentColor"
          rx={0}
        />
      </svg>
    ),
  },
  {
    type: "roundedRect",
    label: "Rounded Rectangle",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <rect
          x={4}
          y={6}
          width={24}
          height={20}
          fill="currentColor"
          rx={4}
        />
      </svg>
    ),
  },
  {
    type: "circle",
    label: "Circle",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <circle cx={16} cy={16} r={12} fill="currentColor" />
      </svg>
    ),
  },
  {
    type: "ellipse",
    label: "Ellipse",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <ellipse cx={16} cy={16} rx={14} ry={9} fill="currentColor" />
      </svg>
    ),
  },
  {
    type: "triangle",
    label: "Triangle",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <polygon points="16,4 28,28 4,28" fill="currentColor" />
      </svg>
    ),
  },
  {
    type: "star",
    label: "Star",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <polygon
          points="16,2 20,12 30,12 22,19 25,29 16,23 7,29 10,19 2,12 12,12"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    type: "pentagon",
    label: "Pentagon",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <polygon
          points="16,3 29,13 24,28 8,28 3,13"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    type: "hexagon",
    label: "Hexagon",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <polygon
          points="16,3 28,9 28,23 16,29 4,23 4,9"
          fill="currentColor"
        />
      </svg>
    ),
  },
  {
    type: "line",
    label: "Line",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <line
          x1={4}
          y1={28}
          x2={28}
          y2={4}
          stroke="currentColor"
          strokeWidth={3}
          strokeLinecap="round"
        />
      </svg>
    ),
  },
  {
    type: "arrow",
    label: "Arrow",
    icon: (
      <svg width={32} height={32} viewBox="0 0 32 32">
        <defs>
          <marker
            id="arrowhead"
            markerWidth={8}
            markerHeight={6}
            refX={8}
            refY={3}
            orient="auto"
          >
            <polygon points="0,0 8,3 0,6" fill="currentColor" />
          </marker>
        </defs>
        <line
          x1={4}
          y1={24}
          x2={24}
          y2={8}
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          markerEnd="url(#arrowhead)"
        />
      </svg>
    ),
  },
];

const PANEL_WIDTH = 208;

export const ShapesPanel: React.FC = () => {
  const handleAddShape = (shapeType: string) => {
    if (!fabricCanvas) return;
    addShapeToCanvas(fabricCanvas, shapeType);
  };

  return (
    <div
      style={{
        width: PANEL_WIDTH,
        padding: 12,
        overflowY: "auto",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >
      <span
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: "var(--text-secondary)",
          textTransform: "uppercase",
          letterSpacing: 0.5,
        }}
      >
        Shapes
      </span>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: 8,
        }}
      >
        {shapes.map((shape) => (
          <button
            key={shape.type}
            onClick={() => handleAddShape(shape.type)}
            title={shape.label}
            style={{
              width: 44,
              height: 44,
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "var(--bg-surface)",
              color: "var(--text-secondary)",
              padding: 0,
              transition: "border-color 0.15s, color 0.15s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = "var(--accent)";
              e.currentTarget.style.color = "var(--accent)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = "var(--border)";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            {shape.icon}
          </button>
        ))}
      </div>
    </div>
  );
};
