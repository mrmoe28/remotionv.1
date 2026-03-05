import React from "react";
import { Type, Shapes, Image as ImageIcon, Volume2, Upload, Download } from "lucide-react";
import { useEditorStore } from "../../store/editorStore";
import { SidebarTool } from "../../types";
import { TextPanel } from "./TextPanel";
import { ShapesPanel } from "./ShapesPanel";
import { ImagesPanel } from "./ImagesPanel";
import { AudioPanel } from "./AudioPanel";
import { ExportPanel } from "./ExportPanel";

interface ToolButton {
  icon: React.ReactNode;
  tool: SidebarTool;
  label: string;
}

const tools: ToolButton[] = [
  { icon: <Type size={22} />, tool: "text", label: "Text" },
  { icon: <Shapes size={22} />, tool: "shapes", label: "Shapes" },
  { icon: <ImageIcon size={22} />, tool: "images", label: "Images" },
  { icon: <Volume2 size={22} />, tool: "audio", label: "Audio" },
  { icon: <Upload size={22} />, tool: "upload", label: "Upload" },
  { icon: <Download size={22} />, tool: "export", label: "Export" },
];

export const Sidebar: React.FC = () => {
  const activeTool = useEditorStore((s) => s.activeTool);
  const toggleTool = useEditorStore((s) => s.toggleTool);
  const isExpanded = activeTool !== null;

  return (
    <div
      style={{
        gridArea: "sidebar",
        display: "flex",
        background: "var(--bg-secondary)",
        borderRight: "1px solid var(--border)",
        width: isExpanded ? 280 : 72,
        transition: "width 0.15s ease",
        overflow: "hidden",
      }}
    >
      {/* Icon rail */}
      <div
        style={{
          width: 72,
          minWidth: 72,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          paddingTop: 8,
          gap: 4,
          borderRight: isExpanded ? "1px solid var(--border)" : "none",
        }}
      >
        {tools.map(({ icon, tool, label }) => {
          const isActive = activeTool === tool;
          return (
            <button
              key={tool}
              onClick={() => toggleTool(tool)}
              title={label}
              style={{
                width: 48,
                height: 48,
                border: "none",
                borderRadius: 8,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                background: isActive ? "var(--accent)" : "transparent",
                color: isActive ? "#000" : "var(--text-secondary)",
                transition: "background 0.1s, color 0.1s",
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = "var(--bg-surface)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = "transparent";
              }}
            >
              {icon}
              <span style={{ fontSize: 9, fontWeight: 500 }}>{label}</span>
            </button>
          );
        })}
      </div>

      {/* Expanded panel */}
      {isExpanded && (
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            overflowX: "hidden",
          }}
        >
          {activeTool === "text" && <TextPanel />}
          {activeTool === "shapes" && <ShapesPanel />}
          {activeTool === "images" && <ImagesPanel />}
          {activeTool === "audio" && <AudioPanel />}
          {activeTool === "export" && <ExportPanel />}
          {activeTool !== "text" &&
            activeTool !== "shapes" &&
            activeTool !== "images" &&
            activeTool !== "audio" &&
            activeTool !== "export" && (
              <div style={{ padding: 16 }}>
                <h3
                  style={{
                    fontSize: 14,
                    fontWeight: 600,
                    marginBottom: 12,
                    color: "var(--text-primary)",
                    textTransform: "capitalize",
                  }}
                >
                  {activeTool}
                </h3>
                <p style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                  {activeTool} panel content coming soon.
                </p>
              </div>
            )}
        </div>
      )}
    </div>
  );
};
