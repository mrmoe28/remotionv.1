import React from "react";
import { useEditorStore } from "../../store/editorStore";

export const PropertiesPanel: React.FC = () => {
  const selectedId = useEditorStore((s) => s.selectedElementId);

  if (!selectedId) return null;

  return (
    <div
      style={{
        gridArea: "properties",
        width: 260,
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border)",
        padding: 16,
        overflowY: "auto",
      }}
    >
      <h3 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Properties</h3>
      <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
        Element: {selectedId}
      </p>
    </div>
  );
};
