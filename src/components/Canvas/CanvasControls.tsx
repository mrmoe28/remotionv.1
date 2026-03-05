import React from "react";
import { Undo2, Redo2, Grid3x3, Trash2, ZoomIn, ZoomOut } from "lucide-react";
import { useEditorStore } from "../../store/editorStore";
import { useProjectStore } from "../../store/projectStore";
import { deleteSelectedObjects } from "../../lib/canvasContext";

export const CanvasControls: React.FC = () => {
  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const showGrid = useEditorStore((s) => s.showGrid);
  const toggleGrid = useEditorStore((s) => s.toggleGrid);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const buttonStyle: React.CSSProperties = {
    background: "transparent",
    border: "none",
    color: "var(--text-secondary)",
    cursor: "pointer",
    padding: 6,
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  };

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 4,
        padding: "4px 12px",
        background: "rgba(22, 33, 62, 0.8)",
        borderBottom: "1px solid var(--border)",
      }}
    >
      <button
        style={buttonStyle}
        onClick={undo}
        title="Undo (Ctrl+Z)"
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <Undo2 size={18} />
      </button>
      <button
        style={buttonStyle}
        onClick={redo}
        title="Redo (Ctrl+Shift+Z)"
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <Redo2 size={18} />
      </button>

      <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }} />

      <button
        style={buttonStyle}
        onClick={() => setZoom(zoom - 0.1)}
        title="Zoom Out"
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <ZoomOut size={18} />
      </button>
      <span
        style={{
          fontSize: 12,
          color: "var(--text-secondary)",
          minWidth: 40,
          textAlign: "center",
        }}
      >
        {Math.round(zoom * 100)}%
      </span>
      <button
        style={buttonStyle}
        onClick={() => setZoom(zoom + 0.1)}
        title="Zoom In"
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <ZoomIn size={18} />
      </button>

      <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 4px" }} />

      <button
        style={{
          ...buttonStyle,
          color: showGrid ? "var(--accent)" : "var(--text-secondary)",
        }}
        onClick={toggleGrid}
        title="Toggle Grid"
        onMouseEnter={(e) => {
          if (!showGrid) e.currentTarget.style.background = "var(--bg-surface)";
        }}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <Grid3x3 size={18} />
      </button>
      <button
        style={buttonStyle}
        title="Delete Selected (Del)"
        onClick={deleteSelectedObjects}
        onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};
