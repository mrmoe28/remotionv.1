import React, { useState, useCallback } from "react";
import { Download, FolderOpen } from "lucide-react";
import { EXPORT_PRESETS } from "../../lib/exportPresets";
import { useEditorStore } from "../../store/editorStore";
import { useProjectStore } from "../../store/projectStore";
import { ExportFormat } from "../../types";
import { toast } from "../Toast";

const PANEL_WIDTH = 208;

const QUALITY_LABELS = ["Low", "Medium", "High", "Best"] as const;
const QUALITY_CRF = [28, 23, 18, 15] as const;

function getAspectRatio(w: number, h: number): string {
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h);
  return `${w / d}:${h / d}`;
}

function getExtension(format: ExportFormat): string {
  switch (format) {
    case "mp4":
      return "mp4";
    case "gif":
      return "gif";
    case "webm":
      return "webm";
    case "png":
      return "png";
  }
}

export const ExportPanel: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const isExporting = useEditorStore((s) => s.isExporting);
  const exportProgress = useEditorStore((s) => s.exportProgress);
  const setExporting = useEditorStore((s) => s.setExporting);
  const setExportProgress = useEditorStore((s) => s.setExportProgress);

  const [selectedPreset, setSelectedPreset] = useState(0); // index into EXPORT_PRESETS, -1 = custom
  const [customWidth, setCustomWidth] = useState(1080);
  const [customHeight, setCustomHeight] = useState(1920);
  const [customFps, setCustomFps] = useState(30);
  const [format, setFormat] = useState<ExportFormat>("mp4");
  const [qualityIdx, setQualityIdx] = useState(2); // "High"
  const [exportDone, setExportDone] = useState(false);
  const [outputPath, setOutputPath] = useState("");

  const isCustom = selectedPreset === -1;
  const preset = isCustom ? null : EXPORT_PRESETS[selectedPreset];
  const width = isCustom ? customWidth : preset!.width;
  const height = isCustom ? customHeight : preset!.height;
  const fps = isCustom ? customFps : preset!.fps;
  const aspect = getAspectRatio(width, height);

  const handlePresetChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      const val = e.target.value;
      if (val === "custom") {
        setSelectedPreset(-1);
      } else {
        setSelectedPreset(Number(val));
      }
      setExportDone(false);
    },
    []
  );

  const handleExport = useCallback(async () => {
    setExportDone(false);

    // Pick save location
    const ext = getExtension(format);
    const defaultName = `${project.name || "export"}.${ext}`;

    let savePath = "";

    if (window.electronAPI?.saveFile) {
      const result = await window.electronAPI.saveFile(
        [{ name: format.toUpperCase(), extensions: [ext] }],
        defaultName
      );
      if (!result || result.canceled || !result.filePath) return;
      savePath = result.filePath;
    } else {
      // Browser fallback -- just use a placeholder
      savePath = defaultName;
    }

    setOutputPath(savePath);
    setExporting(true);
    setExportProgress(0);

    // Listen for progress
    if (window.electronAPI?.onRenderProgress) {
      window.electronAPI.onRenderProgress((progress: number) => {
        setExportProgress(progress);
        if (progress >= 100) {
          setExporting(false);
          setExportDone(true);
          toast.success("Export complete!");
        }
      });
    }

    // Start render
    if (window.electronAPI?.startRender) {
      try {
        await window.electronAPI.startRender({
          width,
          height,
          fps,
          format,
          quality: QUALITY_CRF[qualityIdx],
          outputPath: savePath,
          project: useProjectStore.getState().getProjectJSON(),
        });
        // If startRender resolves immediately (no progress events), mark done
        if (!window.electronAPI.onRenderProgress) {
          setExporting(false);
          setExportDone(true);
          setExportProgress(100);
          toast.success("Export complete!");
        }
      } catch (err) {
        setExporting(false);
        setExportProgress(0);
        toast.error("Export failed: " + (err instanceof Error ? err.message : String(err)));
      }
    } else {
      // No electron -- simulate export
      let p = 0;
      const interval = setInterval(() => {
        p += 10;
        setExportProgress(Math.min(p, 100));
        if (p >= 100) {
          clearInterval(interval);
          setExporting(false);
          setExportDone(true);
          toast.success("Export complete!");
        }
      }, 200);
    }
  }, [
    format,
    project.name,
    width,
    height,
    fps,
    qualityIdx,
    setExporting,
    setExportProgress,
  ]);

  const handleOpenFile = useCallback(() => {
    if (outputPath && window.electronAPI?.openExternal) {
      window.electronAPI.openExternal(outputPath);
    }
  }, [outputPath]);

  const showQuality = format === "mp4" || format === "webm";

  const selectStyle: React.CSSProperties = {
    width: "100%",
    padding: "6px 8px",
    border: "1px solid var(--border)",
    borderRadius: 4,
    background: "var(--bg-surface)",
    color: "var(--text-primary)",
    fontSize: 12,
    outline: "none",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "6px 8px",
    border: "1px solid var(--border)",
    borderRadius: 4,
    background: "var(--bg-surface)",
    color: "var(--text-primary)",
    fontSize: 12,
    outline: "none",
  };

  const labelStyle: React.CSSProperties = {
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-secondary)",
    textTransform: "uppercase",
    letterSpacing: 0.5,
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
        gap: 16,
      }}
    >
      {/* Preset Selector */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={labelStyle}>Preset</span>
        <select
          value={isCustom ? "custom" : String(selectedPreset)}
          onChange={handlePresetChange}
          style={selectStyle}
        >
          {EXPORT_PRESETS.map((p, i) => (
            <option key={p.name} value={String(i)}>
              {p.name}
            </option>
          ))}
          <option value="custom">Custom</option>
        </select>
      </div>

      {/* Resolution */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={labelStyle}>Resolution</span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {isCustom ? (
            <>
              <input
                type="number"
                value={customWidth}
                onChange={(e) =>
                  setCustomWidth(Math.max(1, Number(e.target.value)))
                }
                style={{ ...inputStyle, width: "45%" }}
                min={1}
              />
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                }}
              >
                x
              </span>
              <input
                type="number"
                value={customHeight}
                onChange={(e) =>
                  setCustomHeight(Math.max(1, Number(e.target.value)))
                }
                style={{ ...inputStyle, width: "45%" }}
                min={1}
              />
            </>
          ) : (
            <div
              style={{
                ...inputStyle,
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
                cursor: "default",
              }}
            >
              {width} x {height}
            </div>
          )}
        </div>

        {/* FPS */}
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span
            style={{
              fontSize: 11,
              color: "var(--text-secondary)",
              minWidth: 24,
            }}
          >
            FPS
          </span>
          {isCustom ? (
            <input
              type="number"
              value={customFps}
              onChange={(e) =>
                setCustomFps(Math.max(1, Math.min(120, Number(e.target.value))))
              }
              style={{ ...inputStyle, flex: 1 }}
              min={1}
              max={120}
            />
          ) : (
            <div
              style={{
                ...inputStyle,
                flex: 1,
                background: "transparent",
                border: "1px solid var(--border)",
                color: "var(--text-secondary)",
                cursor: "default",
              }}
            >
              {fps}
            </div>
          )}
        </div>

        {/* Aspect ratio badge */}
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            padding: "2px 8px",
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 10,
            fontSize: 10,
            fontWeight: 600,
            color: "var(--accent)",
          }}
        >
          {aspect}
        </div>
      </div>

      {/* Format */}
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={labelStyle}>Format</span>
        <div
          style={{
            display: "flex",
            gap: 0,
            borderRadius: 6,
            overflow: "hidden",
            border: "1px solid var(--border)",
          }}
        >
          {(["mp4", "gif", "webm", "png"] as ExportFormat[]).map((f) => (
            <button
              key={f}
              onClick={() => {
                setFormat(f);
                setExportDone(false);
              }}
              style={{
                flex: 1,
                padding: "6px 0",
                border: "none",
                background:
                  format === f ? "var(--accent)" : "var(--bg-surface)",
                color: format === f ? "#000" : "var(--text-secondary)",
                fontSize: 11,
                fontWeight: format === f ? 600 : 400,
                cursor: "pointer",
                textTransform: "uppercase",
                transition: "background 0.1s, color 0.1s",
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Quality (MP4/WebM only) */}
      {showQuality && (
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <span style={labelStyle}>Quality</span>
          <input
            type="range"
            min={0}
            max={3}
            value={qualityIdx}
            onChange={(e) => setQualityIdx(Number(e.target.value))}
            style={{ width: "100%", accentColor: "var(--accent)" }}
          />
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {QUALITY_LABELS.map((label, i) => (
              <span
                key={label}
                style={{
                  fontSize: 10,
                  color:
                    qualityIdx === i
                      ? "var(--accent)"
                      : "var(--text-secondary)",
                  fontWeight: qualityIdx === i ? 600 : 400,
                }}
              >
                {label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Divider */}
      <div
        style={{ height: 1, background: "var(--border)", flexShrink: 0 }}
      />

      {/* Export Button / Progress */}
      {isExporting ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              width: "100%",
              height: 8,
              background: "var(--bg-surface)",
              borderRadius: 4,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${exportProgress}%`,
                height: "100%",
                background: "var(--accent)",
                borderRadius: 4,
                transition: "width 0.2s ease",
              }}
            />
          </div>
          <span
            style={{
              fontSize: 12,
              color: "var(--text-primary)",
              textAlign: "center",
            }}
          >
            Exporting... {Math.round(exportProgress)}%
          </span>
          <button
            onClick={() => {
              setExporting(false);
              setExportProgress(0);
            }}
            style={{
              width: "100%",
              padding: "8px 12px",
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              background: "transparent",
              color: "var(--text-secondary)",
              fontSize: 12,
              fontWeight: 500,
              transition: "border-color 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "#ef4444")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          >
            Cancel
          </button>
        </div>
      ) : exportDone ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div
            style={{
              padding: "10px 12px",
              background: "rgba(34, 197, 94, 0.1)",
              border: "1px solid rgba(34, 197, 94, 0.3)",
              borderRadius: 6,
              textAlign: "center",
            }}
          >
            <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 500 }}>
              Export complete
            </span>
          </div>
          {outputPath && window.electronAPI?.openExternal && (
            <button
              onClick={handleOpenFile}
              style={{
                width: "100%",
                padding: "8px 12px",
                border: "1px solid var(--border)",
                borderRadius: 6,
                cursor: "pointer",
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                fontSize: 12,
                fontWeight: 500,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                transition: "border-color 0.15s",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.borderColor = "var(--accent)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.borderColor = "var(--border)")
              }
            >
              <FolderOpen size={14} />
              Open File
            </button>
          )}
          <button
            onClick={() => setExportDone(false)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "none",
              borderRadius: 6,
              cursor: "pointer",
              background: "var(--accent)",
              color: "#000",
              fontSize: 13,
              fontWeight: 600,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "background 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "var(--accent-hover)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "var(--accent)")
            }
          >
            <Download size={16} />
            Export Again
          </button>
        </div>
      ) : (
        <button
          onClick={handleExport}
          style={{
            width: "100%",
            padding: "10px 12px",
            border: "none",
            borderRadius: 6,
            cursor: "pointer",
            background: "var(--accent)",
            color: "#000",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
            transition: "background 0.15s",
          }}
          onMouseEnter={(e) =>
            (e.currentTarget.style.background = "var(--accent-hover)")
          }
          onMouseLeave={(e) =>
            (e.currentTarget.style.background = "var(--accent)")
          }
        >
          <Download size={16} />
          Export
        </button>
      )}
    </div>
  );
};
