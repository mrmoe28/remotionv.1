import React, { useState, useEffect, useCallback } from "react";
import { Textbox, FabricImage } from "fabric";
import {
  Lock,
  Unlock,
  ChevronFirst,
  ChevronUp,
  ChevronDown,
  ChevronLast,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  ImagePlus,
} from "lucide-react";
import { fabricCanvas } from "../../lib/canvasContext";
import { useEditorStore } from "../../store/editorStore";
import { useProjectStore } from "../../store/projectStore";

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

const sectionLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: "var(--text-secondary)",
  textTransform: "uppercase",
  letterSpacing: 0.5,
  marginBottom: 6,
};

const labelStyle: React.CSSProperties = {
  fontSize: 11,
  color: "var(--text-secondary)",
  marginBottom: 3,
  display: "block",
};

const numberInputStyle: React.CSSProperties = {
  width: 60,
  padding: "4px 6px",
  borderRadius: 4,
  border: "1px solid var(--border)",
  background: "var(--bg-primary)",
  color: "var(--text-primary)",
  fontSize: 12,
  outline: "none",
};

const fullInputStyle: React.CSSProperties = {
  ...numberInputStyle,
  width: "100%",
};

const selectStyle: React.CSSProperties = {
  width: "100%",
  padding: "5px 6px",
  borderRadius: 4,
  border: "1px solid var(--border)",
  background: "var(--bg-primary)",
  color: "var(--text-primary)",
  fontSize: 12,
  cursor: "pointer",
  outline: "none",
};

const iconBtnStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  border: "none",
  borderRadius: 4,
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "var(--bg-surface)",
  color: "var(--text-primary)",
  transition: "background 0.1s",
};

const activeBtnStyle: React.CSSProperties = {
  ...iconBtnStyle,
  background: "var(--accent)",
  color: "#000",
};

const dividerStyle: React.CSSProperties = {
  height: 1,
  background: "var(--border)",
  margin: "8px 0",
};

export const PropertiesPanel: React.FC = () => {
  const selectedId = useEditorStore((s) => s.selectedElementId);
  const activeSceneId = useProjectStore((s) => s.activeSceneId);
  const getActiveScene = useProjectStore((s) => s.getActiveScene);
  const updateScene = useProjectStore((s) => s.updateScene);
  const project = useProjectStore((s) => s.project);

  // Force re-read counter to refresh values from canvas
  const [refreshKey, setRefreshKey] = useState(0);

  // Element common properties
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  const [width, setWidth] = useState(0);
  const [height, setHeight] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [opacity, setOpacity] = useState(100);
  const [lockRatio, setLockRatio] = useState(false);
  const [aspectRatio, setAspectRatio] = useState(1);

  // Text properties
  const [fontFamily, setFontFamily] = useState("system-ui");
  const [fontSize, setFontSize] = useState(48);
  const [isBold, setIsBold] = useState(false);
  const [isItalic, setIsItalic] = useState(false);
  const [isUnderline, setIsUnderline] = useState(false);
  const [textAlign, setTextAlign] = useState("left");
  const [textColor, setTextColor] = useState("#ffffff");
  const [letterSpacing, setLetterSpacing] = useState(0);
  const [lineHeight, setLineHeight] = useState(1.2);

  // Shape properties
  const [fillColor, setFillColor] = useState("#f59e0b");
  const [strokeColor, setStrokeColor] = useState("#000000");
  const [strokeWidth, setStrokeWidth] = useState(0);
  const [cornerRadius, setCornerRadius] = useState(0);

  // Image properties
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const [blur, setBlur] = useState(0);

  // Element type tracking
  const [elementType, setElementType] = useState<string | null>(null);

  const getActiveObj = useCallback(() => {
    return fabricCanvas?.getActiveObject() ?? null;
  }, []);

  const syncFromCanvas = useCallback(() => {
    const obj = getActiveObj();
    if (!obj) {
      setElementType(null);
      return;
    }

    const objType = (obj as any).type as string;
    setElementType(objType);

    // Common
    setPosX(Math.round(obj.left ?? 0));
    setPosY(Math.round(obj.top ?? 0));
    const w = (obj.width ?? 0) * (obj.scaleX ?? 1);
    const h = (obj.height ?? 0) * (obj.scaleY ?? 1);
    setWidth(Math.round(w));
    setHeight(Math.round(h));
    if (w > 0 && h > 0) setAspectRatio(w / h);
    setRotation(Math.round(obj.angle ?? 0));
    setOpacity(Math.round((obj.opacity ?? 1) * 100));

    // Text
    if (objType === "textbox") {
      const tb = obj as Textbox;
      setFontFamily(tb.fontFamily || "system-ui");
      setFontSize(tb.fontSize || 48);
      setIsBold((tb.fontWeight as number) >= 700);
      setIsItalic(tb.fontStyle === "italic");
      setIsUnderline(tb.underline === true);
      setTextAlign(tb.textAlign || "left");
      setTextColor((tb.fill as string) || "#ffffff");
      setLetterSpacing(tb.charSpacing ? tb.charSpacing / 10 : 0);
      setLineHeight(tb.lineHeight || 1.2);
    }

    // Shape
    if (["rect", "circle", "triangle", "polygon", "ellipse"].includes(objType)) {
      setFillColor((obj.fill as string) || "#f59e0b");
      setStrokeColor((obj.stroke as string) || "#000000");
      setStrokeWidth(obj.strokeWidth ?? 0);
      if (objType === "rect") {
        setCornerRadius((obj as any).rx ?? 0);
      }
    }

    // Image filters
    if (objType === "image") {
      const img = obj as FabricImage;
      const filters = img.filters || [];
      const brightnessFilter = filters.find((f: any) => f?.type === "Brightness");
      const contrastFilter = filters.find((f: any) => f?.type === "Contrast");
      const blurFilter = filters.find((f: any) => f?.type === "Blur");
      setBrightness(brightnessFilter ? Math.round((brightnessFilter as any).brightness * 100) : 0);
      setContrast(contrastFilter ? Math.round((contrastFilter as any).contrast * 100) : 0);
      setBlur(blurFilter ? Math.round((blurFilter as any).blur * 20) : 0);
    }
  }, [getActiveObj]);

  // Subscribe to selection changes on canvas
  useEffect(() => {
    const canvas = fabricCanvas;
    if (!canvas) return;

    const onSelect = () => {
      setRefreshKey((k) => k + 1);
    };
    const onModified = () => {
      setRefreshKey((k) => k + 1);
    };

    canvas.on("selection:created", onSelect);
    canvas.on("selection:updated", onSelect);
    canvas.on("selection:cleared", onSelect);
    canvas.on("object:modified", onModified);
    canvas.on("object:scaling", onModified);
    canvas.on("object:moving", onModified);
    canvas.on("object:rotating", onModified);

    return () => {
      canvas.off("selection:created", onSelect);
      canvas.off("selection:updated", onSelect);
      canvas.off("selection:cleared", onSelect);
      canvas.off("object:modified", onModified);
      canvas.off("object:scaling", onModified);
      canvas.off("object:moving", onModified);
      canvas.off("object:rotating", onModified);
    };
  }, []);

  // Re-sync when selection or refreshKey changes
  useEffect(() => {
    syncFromCanvas();
  }, [selectedId, refreshKey, syncFromCanvas]);

  // Helper to update fabric object
  const updateObj = (props: Record<string, any>) => {
    const obj = getActiveObj();
    if (!obj) return;
    obj.set(props);
    fabricCanvas?.requestRenderAll();
  };

  // ---- ELEMENT PROPERTIES HANDLERS ----

  const handlePosX = (v: number) => { setPosX(v); updateObj({ left: v }); };
  const handlePosY = (v: number) => { setPosY(v); updateObj({ top: v }); };
  const handleWidth = (v: number) => {
    const obj = getActiveObj();
    if (!obj) return;
    const rawW = obj.width ?? 1;
    const newScaleX = v / rawW;
    setWidth(v);
    if (lockRatio) {
      const newH = Math.round(v / aspectRatio);
      const newScaleY = newH / (obj.height ?? 1);
      setHeight(newH);
      updateObj({ scaleX: newScaleX, scaleY: newScaleY });
    } else {
      updateObj({ scaleX: newScaleX });
    }
  };
  const handleHeight = (v: number) => {
    const obj = getActiveObj();
    if (!obj) return;
    const rawH = obj.height ?? 1;
    const newScaleY = v / rawH;
    setHeight(v);
    if (lockRatio) {
      const newW = Math.round(v * aspectRatio);
      const newScaleX = newW / (obj.width ?? 1);
      setWidth(newW);
      updateObj({ scaleX: newScaleX, scaleY: newScaleY });
    } else {
      updateObj({ scaleY: newScaleY });
    }
  };
  const handleRotation = (v: number) => { setRotation(v); updateObj({ angle: v }); };
  const handleOpacity = (v: number) => { setOpacity(v); updateObj({ opacity: v / 100 }); };

  // Layer controls
  const bringToFront = () => { const o = getActiveObj(); if (o && fabricCanvas) { fabricCanvas.bringObjectToFront(o); fabricCanvas.requestRenderAll(); } };
  const bringForward = () => { const o = getActiveObj(); if (o && fabricCanvas) { fabricCanvas.bringObjectForward(o); fabricCanvas.requestRenderAll(); } };
  const sendBackwards = () => { const o = getActiveObj(); if (o && fabricCanvas) { fabricCanvas.sendObjectBackwards(o); fabricCanvas.requestRenderAll(); } };
  const sendToBack = () => { const o = getActiveObj(); if (o && fabricCanvas) { fabricCanvas.sendObjectToBack(o); fabricCanvas.requestRenderAll(); } };

  // Text handlers
  const handleFontFamily = (v: string) => { setFontFamily(v); updateObj({ fontFamily: v }); };
  const handleFontSize = (v: number) => { const c = Math.max(12, Math.min(200, v)); setFontSize(c); updateObj({ fontSize: c }); };
  const handleToggleBold = () => { const n = !isBold; setIsBold(n); updateObj({ fontWeight: n ? 700 : 400 }); };
  const handleToggleItalic = () => { const n = !isItalic; setIsItalic(n); updateObj({ fontStyle: n ? "italic" : "normal" }); };
  const handleToggleUnderline = () => { const n = !isUnderline; setIsUnderline(n); updateObj({ underline: n }); };
  const handleTextAlign = (a: string) => { setTextAlign(a); updateObj({ textAlign: a }); };
  const handleTextColor = (c: string) => { setTextColor(c); updateObj({ fill: c }); };
  const handleLetterSpacing = (v: number) => { setLetterSpacing(v); updateObj({ charSpacing: v * 10 }); };
  const handleLineHeight = (v: number) => { setLineHeight(v); updateObj({ lineHeight: v }); };

  // Shape handlers
  const handleFill = (c: string) => { setFillColor(c); updateObj({ fill: c }); };
  const handleStroke = (c: string) => { setStrokeColor(c); updateObj({ stroke: c }); };
  const handleStrokeWidth = (v: number) => { setStrokeWidth(v); updateObj({ strokeWidth: v }); };
  const handleCornerRadius = (v: number) => { setCornerRadius(v); updateObj({ rx: v, ry: v }); };

  // Image handlers
  const handleReplaceImage = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        const obj = getActiveObj();
        if (!obj || (obj as any).type !== "image") return;
        const imgObj = obj as FabricImage;
        const imgEl = new Image();
        imgEl.onload = () => {
          imgObj.setElement(imgEl);
          fabricCanvas?.requestRenderAll();
        };
        imgEl.src = reader.result as string;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  // ---- SCENE PROPERTIES ----
  const scene = getActiveScene();

  const handleSceneName = (v: string) => updateScene(activeSceneId, { name: v });
  const handleSceneBg = (v: string) => {
    updateScene(activeSceneId, { background: v });
    if (fabricCanvas) {
      fabricCanvas.backgroundColor = v;
      fabricCanvas.requestRenderAll();
    }
  };
  const handleSceneDuration = (seconds: number) => {
    const frames = Math.max(1, Math.round(seconds * project.fps));
    updateScene(activeSceneId, { durationInFrames: frames });
  };
  const handleTransition = (v: string) => {
    updateScene(activeSceneId, { transition: v as any });
  };
  const handleTransitionDuration = (v: number) => {
    const frames = Math.max(1, Math.round(v * project.fps));
    updateScene(activeSceneId, { transitionDuration: frames });
  };

  const isElementSelected = !!selectedId && !!elementType;

  return (
    <div
      style={{
        gridArea: "properties",
        width: 260,
        background: "var(--bg-secondary)",
        borderLeft: "1px solid var(--border)",
        padding: 12,
        overflowY: "auto",
        display: "flex",
        flexDirection: "column",
        gap: 12,
        fontSize: 12,
      }}
    >
      {isElementSelected ? (
        <>
          {/* ===== COMMON PROPERTIES ===== */}
          <div style={sectionLabelStyle}>Position</div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>X</label>
              <input
                type="number"
                value={posX}
                onChange={(e) => handlePosX(Number(e.target.value))}
                style={numberInputStyle}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Y</label>
              <input
                type="number"
                value={posY}
                onChange={(e) => handlePosY(Number(e.target.value))}
                style={numberInputStyle}
              />
            </div>
          </div>

          <div style={dividerStyle} />
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={sectionLabelStyle}>Size</span>
            <button
              onClick={() => {
                if (!lockRatio) {
                  const obj = getActiveObj();
                  if (obj) {
                    const w = (obj.width ?? 1) * (obj.scaleX ?? 1);
                    const h = (obj.height ?? 1) * (obj.scaleY ?? 1);
                    if (h > 0) setAspectRatio(w / h);
                  }
                }
                setLockRatio(!lockRatio);
              }}
              style={{ ...iconBtnStyle, width: 22, height: 22 }}
              title={lockRatio ? "Unlock aspect ratio" : "Lock aspect ratio"}
            >
              {lockRatio ? <Lock size={12} /> : <Unlock size={12} />}
            </button>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>W</label>
              <input
                type="number"
                value={width}
                onChange={(e) => handleWidth(Number(e.target.value))}
                style={numberInputStyle}
                min={1}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>H</label>
              <input
                type="number"
                value={height}
                onChange={(e) => handleHeight(Number(e.target.value))}
                style={numberInputStyle}
                min={1}
              />
            </div>
          </div>

          <div style={dividerStyle} />
          <div style={sectionLabelStyle}>Transform</div>
          <div style={{ display: "flex", gap: 8 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Rotation</label>
              <input
                type="number"
                value={rotation}
                onChange={(e) => handleRotation(Number(e.target.value))}
                style={numberInputStyle}
                min={0}
                max={360}
              />
            </div>
          </div>

          <div style={dividerStyle} />
          <div style={sectionLabelStyle}>Appearance</div>
          <div>
            <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
              <span>Opacity</span>
              <span>{opacity}%</span>
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={opacity}
              onChange={(e) => handleOpacity(Number(e.target.value))}
              style={{ width: "100%", cursor: "pointer" }}
            />
          </div>

          <div style={dividerStyle} />
          <div style={sectionLabelStyle}>Layer</div>
          <div style={{ display: "flex", gap: 4 }}>
            <button onClick={bringToFront} style={iconBtnStyle} title="Bring to front">
              <ChevronFirst size={14} style={{ transform: "rotate(90deg)" }} />
            </button>
            <button onClick={bringForward} style={iconBtnStyle} title="Bring forward">
              <ChevronUp size={14} />
            </button>
            <button onClick={sendBackwards} style={iconBtnStyle} title="Send backward">
              <ChevronDown size={14} />
            </button>
            <button onClick={sendToBack} style={iconBtnStyle} title="Send to back">
              <ChevronLast size={14} style={{ transform: "rotate(90deg)" }} />
            </button>
          </div>

          {/* ===== TEXT PROPERTIES ===== */}
          {elementType === "textbox" && (
            <>
              <div style={dividerStyle} />
              <div style={sectionLabelStyle}>Text</div>

              <div>
                <label style={labelStyle}>Font</label>
                <select
                  value={fontFamily}
                  onChange={(e) => handleFontFamily(e.target.value)}
                  style={selectStyle}
                >
                  {FONT_FAMILIES.map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>

              <div>
                <label style={labelStyle}>Size</label>
                <input
                  type="number"
                  value={fontSize}
                  onChange={(e) => handleFontSize(Number(e.target.value))}
                  style={fullInputStyle}
                  min={12}
                  max={200}
                />
              </div>

              <div style={{ display: "flex", gap: 4 }}>
                <button onClick={handleToggleBold} style={isBold ? activeBtnStyle : iconBtnStyle} title="Bold">
                  <Bold size={14} />
                </button>
                <button onClick={handleToggleItalic} style={isItalic ? activeBtnStyle : iconBtnStyle} title="Italic">
                  <Italic size={14} />
                </button>
                <button onClick={handleToggleUnderline} style={isUnderline ? activeBtnStyle : iconBtnStyle} title="Underline">
                  <Underline size={14} />
                </button>
              </div>

              <div>
                <label style={labelStyle}>Alignment</label>
                <div style={{ display: "flex", gap: 4 }}>
                  <button onClick={() => handleTextAlign("left")} style={textAlign === "left" ? activeBtnStyle : iconBtnStyle} title="Left">
                    <AlignLeft size={14} />
                  </button>
                  <button onClick={() => handleTextAlign("center")} style={textAlign === "center" ? activeBtnStyle : iconBtnStyle} title="Center">
                    <AlignCenter size={14} />
                  </button>
                  <button onClick={() => handleTextAlign("right")} style={textAlign === "right" ? activeBtnStyle : iconBtnStyle} title="Right">
                    <AlignRight size={14} />
                  </button>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Color</label>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => handleTextColor(e.target.value)}
                    style={{ width: 28, height: 28, border: "1px solid var(--border)", borderRadius: 4, background: "none", cursor: "pointer", padding: 0 }}
                  />
                  <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "monospace" }}>{textColor}</span>
                </div>
              </div>

              <div>
                <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                  <span>Letter Spacing</span><span>{letterSpacing}</span>
                </label>
                <input
                  type="range"
                  min={-5}
                  max={20}
                  step={1}
                  value={letterSpacing}
                  onChange={(e) => handleLetterSpacing(Number(e.target.value))}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </div>

              <div>
                <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                  <span>Line Height</span><span>{lineHeight.toFixed(1)}</span>
                </label>
                <input
                  type="range"
                  min={0.8}
                  max={3.0}
                  step={0.1}
                  value={lineHeight}
                  onChange={(e) => handleLineHeight(Number(e.target.value))}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </div>
            </>
          )}

          {/* ===== SHAPE PROPERTIES ===== */}
          {["rect", "circle", "triangle", "polygon", "ellipse"].includes(elementType || "") && (
            <>
              <div style={dividerStyle} />
              <div style={sectionLabelStyle}>Shape</div>

              <div>
                <label style={labelStyle}>Fill</label>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="color"
                    value={fillColor}
                    onChange={(e) => handleFill(e.target.value)}
                    style={{ width: 28, height: 28, border: "1px solid var(--border)", borderRadius: 4, background: "none", cursor: "pointer", padding: 0 }}
                  />
                  <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "monospace" }}>{fillColor}</span>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Stroke</label>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <input
                    type="color"
                    value={strokeColor}
                    onChange={(e) => handleStroke(e.target.value)}
                    style={{ width: 28, height: 28, border: "1px solid var(--border)", borderRadius: 4, background: "none", cursor: "pointer", padding: 0 }}
                  />
                  <input
                    type="number"
                    value={strokeWidth}
                    onChange={(e) => handleStrokeWidth(Number(e.target.value))}
                    style={{ ...numberInputStyle, width: 50 }}
                    min={0}
                    max={20}
                  />
                </div>
              </div>

              {elementType === "rect" && (
                <div>
                  <label style={labelStyle}>Corner Radius</label>
                  <input
                    type="number"
                    value={cornerRadius}
                    onChange={(e) => handleCornerRadius(Number(e.target.value))}
                    style={numberInputStyle}
                    min={0}
                  />
                </div>
              )}
            </>
          )}

          {/* ===== IMAGE PROPERTIES ===== */}
          {elementType === "image" && (
            <>
              <div style={dividerStyle} />
              <div style={sectionLabelStyle}>Image Filters</div>

              <div>
                <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                  <span>Brightness</span><span>{brightness}</span>
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={brightness}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setBrightness(v);
                    // Note: Fabric.js image filters require importing filter classes.
                    // For basic display, we store the value. Full filter application
                    // would need fabric.Image.filters.Brightness etc.
                  }}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </div>

              <div>
                <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                  <span>Contrast</span><span>{contrast}</span>
                </label>
                <input
                  type="range"
                  min={-100}
                  max={100}
                  value={contrast}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setContrast(v);
                  }}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </div>

              <div>
                <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                  <span>Blur</span><span>{blur}</span>
                </label>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={blur}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setBlur(v);
                  }}
                  style={{ width: "100%", cursor: "pointer" }}
                />
              </div>

              <div style={{ marginTop: 4 }}>
                <button
                  onClick={handleReplaceImage}
                  style={{
                    width: "100%",
                    padding: "8px 12px",
                    border: "1px solid var(--border)",
                    borderRadius: 6,
                    background: "var(--bg-surface)",
                    color: "var(--text-primary)",
                    fontSize: 12,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                  }}
                >
                  <ImagePlus size={14} />
                  Replace Image
                </button>
              </div>
            </>
          )}
        </>
      ) : (
        <>
          {/* ===== SCENE PROPERTIES ===== */}
          <div style={sectionLabelStyle}>Scene</div>

          <div>
            <label style={labelStyle}>Name</label>
            <input
              type="text"
              value={scene.name}
              onChange={(e) => handleSceneName(e.target.value)}
              style={fullInputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Background</label>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="color"
                value={scene.background}
                onChange={(e) => handleSceneBg(e.target.value)}
                style={{ width: 28, height: 28, border: "1px solid var(--border)", borderRadius: 4, background: "none", cursor: "pointer", padding: 0 }}
              />
              <span style={{ fontSize: 11, color: "var(--text-secondary)", fontFamily: "monospace" }}>{scene.background}</span>
            </div>
          </div>

          <div>
            <label style={labelStyle}>Duration (seconds)</label>
            <input
              type="number"
              value={parseFloat((scene.durationInFrames / project.fps).toFixed(1))}
              onChange={(e) => handleSceneDuration(Number(e.target.value))}
              style={numberInputStyle}
              min={0.1}
              step={0.1}
            />
          </div>

          <div style={dividerStyle} />
          <div style={sectionLabelStyle}>Transition</div>

          <div>
            <label style={labelStyle}>Type</label>
            <select
              value={scene.transition}
              onChange={(e) => handleTransition(e.target.value)}
              style={selectStyle}
            >
              <option value="none">None</option>
              <option value="fade">Fade</option>
              <option value="slide">Slide</option>
              <option value="wipe">Wipe</option>
            </select>
          </div>

          {scene.transition !== "none" && (
            <div>
              <label style={{ ...labelStyle, display: "flex", justifyContent: "space-between" }}>
                <span>Duration</span>
                <span>{(scene.transitionDuration / project.fps).toFixed(1)}s</span>
              </label>
              <input
                type="range"
                min={0.1}
                max={1.0}
                step={0.1}
                value={scene.transitionDuration / project.fps}
                onChange={(e) => handleTransitionDuration(Number(e.target.value))}
                style={{ width: "100%", cursor: "pointer" }}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};
