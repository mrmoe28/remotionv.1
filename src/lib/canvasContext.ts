import { Canvas as FabricCanvas } from "fabric";
import { syncCanvasToStore } from "./fabricBridge";
import { useProjectStore } from "../store/projectStore";
import { useEditorStore } from "../store/editorStore";

export let fabricCanvas: FabricCanvas | null = null;

export function setFabricCanvas(canvas: FabricCanvas | null) {
  fabricCanvas = canvas;
}

export function deleteSelectedObjects(): void {
  const canvas = fabricCanvas;
  if (!canvas) return;

  const active = canvas.getActiveObjects();
  if (active.length === 0) return;

  active.forEach((obj) => canvas.remove(obj));
  canvas.discardActiveObject();
  canvas.requestRenderAll();

  // Sync to store
  const sceneId = useProjectStore.getState().activeSceneId;
  syncCanvasToStore(canvas, sceneId);
  useEditorStore.getState().setSelectedElement(null);
}
