import { Canvas as FabricCanvas } from "fabric";

export let fabricCanvas: FabricCanvas | null = null;

export function setFabricCanvas(canvas: FabricCanvas | null) {
  fabricCanvas = canvas;
}
