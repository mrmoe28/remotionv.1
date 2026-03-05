import React, { useRef, useEffect, useCallback } from "react";
import { Canvas as FabricCanvas, FabricObject, controlsUtils } from "fabric";
import { useProjectStore } from "../../store/projectStore";
import { useEditorStore } from "../../store/editorStore";
import { syncStoreToCanvas, syncCanvasToStore } from "../../lib/fabricBridge";
import { setFabricCanvas } from "../../lib/canvasContext";
import { CanvasControls } from "./CanvasControls";

export const EditorCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fabricRef = useRef<FabricCanvas | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const zoom = useEditorStore((s) => s.zoom);
  const setZoom = useEditorStore((s) => s.setZoom);
  const setSelectedElement = useEditorStore((s) => s.setSelectedElement);
  const activeSceneId = useProjectStore((s) => s.activeSceneId);
  const project = useProjectStore((s) => s.project);
  const getActiveScene = useProjectStore((s) => s.getActiveScene);

  // Initialize Fabric canvas
  useEffect(() => {
    if (!canvasRef.current || fabricRef.current) return;

    // --- Customize Fabric.js controls globally for better resize UX ---
    // Larger, more visible corner handles
    FabricObject.prototype.set({
      transparentCorners: false,
      cornerColor: "#3b82f6",
      cornerStrokeColor: "#ffffff",
      cornerSize: 12,
      cornerStyle: "circle",
      borderColor: "#3b82f6",
      borderScaleFactor: 2,
      padding: 6,
      borderDashArray: [4, 4],
      rotatingPointOffset: 30,
    });

    // Custom rotation cursor offset for better visibility
    if (FabricObject.prototype.controls?.mtr) {
      FabricObject.prototype.controls.mtr.offsetY = -30;
      FabricObject.prototype.controls.mtr.cursorStyle = "crosshair";
      // Render rotation handle as a distinct circle with a line
      FabricObject.prototype.controls.mtr.render = function (ctx, left, top, _styleOverride, fabricObject) {
        const size = 10;
        ctx.save();
        ctx.fillStyle = "#f59e0b";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(left, top, size, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Draw connecting line from object to rotation handle
        ctx.save();
        ctx.strokeStyle = "#3b82f6";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(left, top + size);
        ctx.lineTo(left, top + 30);
        ctx.stroke();
        ctx.restore();
      };
    }

    const scene = getActiveScene();
    const canvas = new FabricCanvas(canvasRef.current, {
      width: project.width,
      height: project.height,
      backgroundColor: scene.background,
      selection: true,
      preserveObjectStacking: true,
    });

    // Selection styling
    canvas.selectionColor = "rgba(59, 130, 246, 0.15)";
    canvas.selectionBorderColor = "#3b82f6";
    canvas.selectionLineWidth = 2;

    // Events
    canvas.on("selection:created", (e) => {
      const selected = e.selected?.[0];
      if (selected)
        setSelectedElement((selected as any).elementId || null);
    });
    canvas.on("selection:updated", (e) => {
      const selected = e.selected?.[0];
      if (selected)
        setSelectedElement((selected as any).elementId || null);
    });
    canvas.on("selection:cleared", () => {
      setSelectedElement(null);
    });
    canvas.on("object:modified", () => {
      syncCanvasToStore(canvas, activeSceneId);
    });

    fabricRef.current = canvas;
    setFabricCanvas(canvas);

    // Load initial scene
    syncStoreToCanvas(canvas, scene);

    return () => {
      canvas.dispose();
      fabricRef.current = null;
      setFabricCanvas(null);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const prevSceneIdRef = useRef<string>(activeSceneId);
  const updateScene = useProjectStore((s) => s.updateScene);

  // Sync when active scene changes
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;

    const prevId = prevSceneIdRef.current;
    if (prevId && prevId !== activeSceneId) {
      // Capture thumbnail of the scene we're leaving
      try {
        const thumbnail = canvas.toDataURL({
          format: "png",
          quality: 0.3,
          multiplier: 0.1,
        } as any);
        if (thumbnail) {
          updateScene(prevId, { thumbnail });
        }
      } catch {
        // ignore thumbnail errors
      }

      // Save current canvas state to store before switching
      syncCanvasToStore(canvas, prevId);
    }

    prevSceneIdRef.current = activeSceneId;

    // Load the new scene
    const scene = getActiveScene();
    canvas.backgroundColor = scene.background;
    syncStoreToCanvas(canvas, scene);
    canvas.requestRenderAll();
  }, [activeSceneId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle zoom via scroll wheel
  const handleWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.05 : 0.05;
      setZoom(zoom + delta);
    },
    [zoom, setZoom]
  );

  return (
    <div
      ref={containerRef}
      style={{
        gridArea: "canvas",
        display: "flex",
        flexDirection: "column",
        background: "#0d0d1a",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <CanvasControls />
      <div
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
        }}
        onWheel={handleWheel}
      >
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "center center",
            boxShadow: "0 0 40px rgba(0,0,0,0.5)",
            borderRadius: 4,
          }}
        >
          <canvas ref={canvasRef} />
        </div>
      </div>
    </div>
  );
};
