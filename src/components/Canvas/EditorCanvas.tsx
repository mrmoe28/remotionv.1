import React, { useRef, useEffect, useCallback } from "react";
import { Canvas as FabricCanvas } from "fabric";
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

    const scene = getActiveScene();
    const canvas = new FabricCanvas(canvasRef.current, {
      width: project.width,
      height: project.height,
      backgroundColor: scene.background,
      selection: true,
      preserveObjectStacking: true,
    });

    // Selection styling
    canvas.selectionColor = "rgba(59, 130, 246, 0.1)";
    canvas.selectionBorderColor = "#3b82f6";
    canvas.selectionLineWidth = 1;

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
