import React from "react";

export const SceneStrip: React.FC = () => {
  return (
    <div
      style={{
        gridArea: "scenestrip",
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
        gap: 8,
      }}
    >
      <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>Scene Strip</span>
    </div>
  );
};
