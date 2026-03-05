import React, { useState, useRef, useEffect } from "react";
import { Play, Eye, Download, Minus, Square, X } from "lucide-react";
import { useProjectStore } from "../../store/projectStore";

export const TopBar: React.FC = () => {
  const projectName = useProjectStore((s) => s.project.name);
  const setProjectName = useProjectStore((s) => s.setProjectName);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(projectName);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleCommit = () => {
    const trimmed = editValue.trim();
    if (trimmed) setProjectName(trimmed);
    else setEditValue(projectName);
    setIsEditing(false);
  };

  const btnStyle: React.CSSProperties = {
    background: "transparent",
    border: "none",
    color: "var(--text-secondary)",
    cursor: "pointer",
    padding: "6px 10px",
    borderRadius: 4,
    display: "flex",
    alignItems: "center",
    gap: 6,
    fontSize: 13,
    // @ts-expect-error electron drag region
    WebkitAppRegion: "no-drag",
  };

  const windowBtnStyle: React.CSSProperties = {
    background: "transparent",
    border: "none",
    color: "var(--text-secondary)",
    cursor: "pointer",
    width: 36,
    height: 32,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    // @ts-expect-error electron drag region
    WebkitAppRegion: "no-drag",
  };

  return (
    <div
      style={{
        gridArea: "topbar",
        height: 48,
        background: "var(--bg-secondary)",
        borderBottom: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 8px",
        // @ts-expect-error electron drag region
        WebkitAppRegion: "drag",
        userSelect: "none",
      }}
    >
      {/* Left: logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 140 }}>
        <div
          style={{
            width: 28,
            height: 28,
            borderRadius: 6,
            background: "var(--accent)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            // @ts-expect-error electron drag region
            WebkitAppRegion: "no-drag",
          }}
        >
          <Play size={14} fill="#000" color="#000" />
        </div>
        <span style={{ fontWeight: 600, fontSize: 14, letterSpacing: 0.5 }}>RemotionV</span>
      </div>

      {/* Center: project name */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flex: 1,
          // @ts-expect-error electron drag region
          WebkitAppRegion: "no-drag",
        }}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleCommit}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCommit();
              if (e.key === "Escape") {
                setEditValue(projectName);
                setIsEditing(false);
              }
            }}
            style={{
              background: "var(--bg-surface)",
              border: "1px solid var(--accent)",
              borderRadius: 4,
              color: "var(--text-primary)",
              fontSize: 13,
              padding: "4px 8px",
              textAlign: "center",
              outline: "none",
              minWidth: 160,
            }}
          />
        ) : (
          <span
            onClick={() => {
              setEditValue(projectName);
              setIsEditing(true);
            }}
            style={{
              fontSize: 13,
              color: "var(--text-secondary)",
              cursor: "text",
              padding: "4px 8px",
              borderRadius: 4,
            }}
          >
            {projectName}
          </span>
        )}
      </div>

      {/* Right: actions + window controls */}
      <div style={{ display: "flex", alignItems: "center", gap: 2, minWidth: 200, justifyContent: "flex-end" }}>
        <button
          style={btnStyle}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Preview"
        >
          <Eye size={16} />
          <span>Preview</span>
        </button>
        <button
          style={btnStyle}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Export"
        >
          <Download size={16} />
          <span>Export</span>
        </button>

        {/* Separator */}
        <div style={{ width: 1, height: 20, background: "var(--border)", margin: "0 6px" }} />

        {/* Window controls */}
        <button
          style={windowBtnStyle}
          onClick={() => window.electronAPI?.minimize()}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Minimize"
        >
          <Minus size={16} />
        </button>
        <button
          style={windowBtnStyle}
          onClick={() => window.electronAPI?.maximize()}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-surface)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Maximize"
        >
          <Square size={14} />
        </button>
        <button
          style={{
            ...windowBtnStyle,
            borderRadius: "0 0 0 0",
          }}
          onClick={() => window.electronAPI?.close()}
          onMouseEnter={(e) => (e.currentTarget.style.background = "var(--danger)")}
          onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          title="Close"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
