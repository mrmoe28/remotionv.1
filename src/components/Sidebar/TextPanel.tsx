import React, { useState, useEffect, useCallback } from "react";
import { Textbox } from "fabric";
import {
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from "lucide-react";
import { fabricCanvas } from "../../lib/canvasContext";
import { addTextToCanvas } from "../../lib/fabricBridge";

const FONT_FAMILIES = [
  "Montserrat",
  "Inter",
  "Roboto",
  "Playfair Display",
  "Oswald",
  "Poppins",
  "Lato",
  "Raleway",
  "Arial",
  "Georgia",
  "Times New Roman",
];

const presets = [
  {
    label: "Add a heading",
    text: "Add a heading",
    fontSize: 72,
    fontWeight: 800,
    fill: "#ffffff",
    previewSize: 22,
  },
  {
    label: "Add a subheading",
    text: "Add a subheading",
    fontSize: 48,
    fontWeight: 600,
    fill: "#ffffff",
    previewSize: 17,
  },
  {
    label: "Add body text",
    text: "Add body text",
    fontSize: 32,
    fontWeight: 400,
    fill: "#e0e0e0",
    previewSize: 13,
  },
];

const PANEL_WIDTH = 208;

export const TextPanel: React.FC = () => {
  const [hasTextSelected, setHasTextSelected] = useState(false);
  const [fontSize, setFontSize] = useState(48);
  const [fontFamily, setFontFamily] = useState("system-ui");
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [textAlign, setTextAlign] = useState("left");
  const [textColor, setTextColor] = useState("#ffffff");
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [lineHeight, setLineHeight] = useState(1.2);

  const syncFromSelection = useCallback(() => {
    const active = fabricCanvas?.getActiveObject();
    if (active && active.type === "textbox") {
      const tb = active as Textbox;
      setHasTextSelected(true);
      setFontSize(tb.fontSize || 48);
      setFontFamily(tb.fontFamily || "system-ui");
      setIsBold((tb.fontWeight as number) >= 700);
      setIsItalic(tb.fontStyle === "italic");
      setIsUnderline(tb.underline === true);
      setTextAlign(tb.textAlign || "left");
      setTextColor((tb.fill as string) || "#ffffff");
      setLetterSpacing(tb.charSpacing ? tb.charSpacing / 10 : 0);
      setLineHeight(tb.lineHeight || 1.2);
    } else {
      setHasTextSelected(false);
    }
  }, []);

  useEffect(() => {
    const canvas = fabricCanvas;
    if (!canvas) return;

    const onSelect = () => syncFromSelection();
    const onClear = () => setHasTextSelected(false);

    canvas.on("selection:created", onSelect);
    canvas.on("selection:updated", onSelect);
    canvas.on("selection:cleared", onClear);

    // Check current selection on mount
    syncFromSelection();

    return () => {
      canvas.off("selection:created", onSelect);
      canvas.off("selection:updated", onSelect);
      canvas.off("selection:cleared", onClear);
    };
  }, [syncFromSelection]);

  const updateActiveText = (props: Record<string, any>) => {
    const active = fabricCanvas?.getActiveObject();
    if (active && active.type === "textbox") {
      (active as Textbox).set(props);
      fabricCanvas?.requestRenderAll();
    }
  };

  const handleAddPreset = (preset: (typeof presets)[0]) => {
    if (!fabricCanvas) return;
    addTextToCanvas(fabricCanvas, {
      text: preset.text,
      fontSize: preset.fontSize,
      fontWeight: preset.fontWeight,
      fill: preset.fill,
    });
  };

  const handleFontSizeChange = (val: number) => {
    const clamped = Math.max(12, Math.min(200, val));
    setFontSize(clamped);
    updateActiveText({ fontSize: clamped });
  };

  const handleFontFamilyChange = (val: string) => {
    setFontFamily(val);
    updateActiveText({ fontFamily: val });
  };

  const handleToggleBold = () => {
    const next = !isBold;
    setIsBold(next);
    updateActiveText({ fontWeight: next ? 700 : 400 });
  };

  const handleToggleItalic = () => {
    const next = !isItalic;
    setIsItalic(next);
    updateActiveText({ fontStyle: next ? "italic" : "normal" });
  };

  const handleToggleUnderline = () => {
    const next = !isUnderline;
    setIsUnderline(next);
    updateActiveText({ underline: next });
  };

  const handleAlignChange = (align: string) => {
    setTextAlign(align);
    updateActiveText({ textAlign: align });
  };

  const handleColorChange = (color: string) => {
    setTextColor(color);
    updateActiveText({ fill: color });
  };

  const handleLetterSpacingChange = (val: number) => {
    setLetterSpacing(val);
    updateActiveText({ charSpacing: val * 10 });
  };

  const handleLineHeightChange = (val: number) => {
    setLineHeight(val);
    updateActiveText({ lineHeight: val });
  };

  const toggleBtnStyle = (active: boolean): React.CSSProperties => ({
    width: 32,
    height: 32,
    border: "none",
    borderRadius: 4,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: active ? "var(--accent)" : "var(--bg-surface)",
    color: active ? "#000" : "var(--text-primary)",
    transition: "background 0.1s",
  });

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
      {/* Quick-add text presets */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Add text
        </span>
        {presets.map((preset) => (
          <button
            key={preset.label}
            onClick={() => handleAddPreset(preset)}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              background: "var(--bg-surface)",
              color: preset.fill,
              fontSize: preset.previewSize,
              fontWeight: preset.fontWeight,
              textAlign: "left",
              transition: "border-color 0.15s",
              overflow: "hidden",
              whiteSpace: "nowrap",
              textOverflow: "ellipsis",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Formatting controls (when text selected) */}
      {hasTextSelected && (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div
            style={{
              height: 1,
              background: "var(--border)",
              margin: "4px 0",
            }}
          />
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              color: "var(--text-secondary)",
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Format
          </span>

          {/* Font family */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "block",
              }}
            >
              Font
            </label>
            <select
              value={fontFamily}
              onChange={(e) => handleFontFamilyChange(e.target.value)}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                fontSize: 12,
                cursor: "pointer",
                outline: "none",
              }}
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f} style={{ fontFamily: f }}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          {/* Font size */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "block",
              }}
            >
              Size
            </label>
            <input
              type="number"
              min={12}
              max={200}
              value={fontSize}
              onChange={(e) => handleFontSizeChange(Number(e.target.value))}
              style={{
                width: "100%",
                padding: "6px 8px",
                borderRadius: 4,
                border: "1px solid var(--border)",
                background: "var(--bg-surface)",
                color: "var(--text-primary)",
                fontSize: 12,
                outline: "none",
              }}
            />
          </div>

          {/* Bold / Italic / Underline */}
          <div style={{ display: "flex", gap: 4 }}>
            <button
              onClick={handleToggleBold}
              style={toggleBtnStyle(isBold)}
              title="Bold"
            >
              <Bold size={16} />
            </button>
            <button
              onClick={handleToggleItalic}
              style={toggleBtnStyle(isItalic)}
              title="Italic"
            >
              <Italic size={16} />
            </button>
            <button
              onClick={handleToggleUnderline}
              style={toggleBtnStyle(isUnderline)}
              title="Underline"
            >
              <Underline size={16} />
            </button>
          </div>

          {/* Text alignment */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "block",
              }}
            >
              Alignment
            </label>
            <div style={{ display: "flex", gap: 4 }}>
              <button
                onClick={() => handleAlignChange("left")}
                style={toggleBtnStyle(textAlign === "left")}
                title="Align Left"
              >
                <AlignLeft size={16} />
              </button>
              <button
                onClick={() => handleAlignChange("center")}
                style={toggleBtnStyle(textAlign === "center")}
                title="Align Center"
              >
                <AlignCenter size={16} />
              </button>
              <button
                onClick={() => handleAlignChange("right")}
                style={toggleBtnStyle(textAlign === "right")}
                title="Align Right"
              >
                <AlignRight size={16} />
              </button>
            </div>
          </div>

          {/* Color */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "block",
              }}
            >
              Color
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="color"
                value={textColor}
                onChange={(e) => handleColorChange(e.target.value)}
                style={{
                  width: 32,
                  height: 32,
                  border: "1px solid var(--border)",
                  borderRadius: 4,
                  background: "none",
                  cursor: "pointer",
                  padding: 0,
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  fontFamily: "monospace",
                }}
              >
                {textColor}
              </span>
            </div>
          </div>

          {/* Letter spacing */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Letter Spacing</span>
              <span>{letterSpacing}</span>
            </label>
            <input
              type="range"
              min={-5}
              max={20}
              step={1}
              value={letterSpacing}
              onChange={(e) =>
                handleLetterSpacingChange(Number(e.target.value))
              }
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>

          {/* Line height */}
          <div>
            <label
              style={{
                fontSize: 11,
                color: "var(--text-secondary)",
                marginBottom: 4,
                display: "flex",
                justifyContent: "space-between",
              }}
            >
              <span>Line Height</span>
              <span>{lineHeight.toFixed(1)}</span>
            </label>
            <input
              type="range"
              min={0.8}
              max={3.0}
              step={0.1}
              value={lineHeight}
              onChange={(e) => handleLineHeightChange(Number(e.target.value))}
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>
        </div>
      )}
    </div>
  );
};
