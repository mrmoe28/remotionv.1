import {
  Canvas as FabricCanvas,
  FabricObject,
  Textbox,
  Rect,
  Circle,
  Ellipse,
  Triangle,
  Line,
  FabricImage,
  Polygon,
} from "fabric";
import { Scene, CanvasElement } from "../types";
import { useProjectStore } from "../store/projectStore";

// Sync canvas objects to store
export function syncCanvasToStore(
  canvas: FabricCanvas,
  sceneId: string
): void {
  const objects = canvas.getObjects();
  const elements: CanvasElement[] = objects.map((obj: any) => ({
    id: obj.elementId || crypto.randomUUID(),
    type: obj.elementType || "shape",
    name: obj.elementName || "Element",
    fabricJSON: obj.toObject(["elementId", "elementType", "elementName"]),
    animations: obj.elementAnimations || [],
    locked: obj.lockMovementX || false,
    visible: obj.visible !== false,
  }));

  useProjectStore.getState().updateScene(sceneId, { elements });
}

// Load scene elements onto canvas
export function syncStoreToCanvas(
  canvas: FabricCanvas,
  scene: Scene
): void {
  canvas.clear();
  canvas.backgroundColor = scene.background;

  for (const element of scene.elements) {
    const json = element.fabricJSON;
    if (!json) continue;

    FabricObject.fromObject(json).then((obj) => {
      (obj as any).elementId = element.id;
      (obj as any).elementType = element.type;
      (obj as any).elementName = element.name;
      (obj as any).elementAnimations = element.animations;
      canvas.add(obj as any);
      canvas.requestRenderAll();
    });
  }
}

// Add a text element to canvas
export function addTextToCanvas(
  canvas: FabricCanvas,
  options: {
    text?: string;
    fontSize?: number;
    fontWeight?: string | number;
    fontFamily?: string;
    fill?: string;
  } = {}
): void {
  const textbox = new Textbox(options.text || "Type here", {
    left: 100,
    top: 100,
    fontSize: options.fontSize || 48,
    fontWeight: options.fontWeight || "normal",
    fontFamily: options.fontFamily || "system-ui",
    fill: options.fill || "#ffffff",
    width: 400,
    editable: true,
  });

  (textbox as any).elementId = crypto.randomUUID();
  (textbox as any).elementType = "text";
  (textbox as any).elementName = "Text";
  (textbox as any).elementAnimations = [];

  canvas.add(textbox);
  canvas.setActiveObject(textbox);
  canvas.requestRenderAll();
}

// Add a shape to canvas
export function addShapeToCanvas(
  canvas: FabricCanvas,
  shapeType: string,
  options: { fill?: string; stroke?: string; strokeWidth?: number } = {}
): void {
  const fill = options.fill || "#f59e0b";
  const stroke = options.stroke || "";
  const strokeWidth = options.strokeWidth || 0;
  let shape: FabricObject;

  const baseProps = { left: 200, top: 200, fill, stroke, strokeWidth };

  switch (shapeType) {
    case "circle":
      shape = new Circle({ ...baseProps, radius: 80 });
      break;
    case "ellipse":
      shape = new Ellipse({ ...baseProps, rx: 100, ry: 60 });
      break;
    case "triangle":
      shape = new Triangle({ ...baseProps, width: 160, height: 160 });
      break;
    case "line":
      shape = new Line([0, 0, 200, 0], {
        ...baseProps,
        fill: "",
        stroke: fill || "#f59e0b",
        strokeWidth: 4,
      });
      break;
    case "arrow":
      shape = new Line([0, 0, 200, 0], {
        ...baseProps,
        fill: "",
        stroke: fill || "#f59e0b",
        strokeWidth: 4,
      });
      break;
    case "star": {
      const points = createStarPoints(5, 80, 40);
      shape = new Polygon(points, { ...baseProps });
      break;
    }
    case "pentagon": {
      const points = createRegularPolygonPoints(5, 80);
      shape = new Polygon(points, { ...baseProps });
      break;
    }
    case "hexagon": {
      const points = createRegularPolygonPoints(6, 80);
      shape = new Polygon(points, { ...baseProps });
      break;
    }
    default:
      // rect or roundedRect
      shape = new Rect({
        ...baseProps,
        width: 160,
        height: 160,
        rx: shapeType === "roundedRect" ? 16 : 0,
        ry: shapeType === "roundedRect" ? 16 : 0,
      });
      break;
  }

  (shape as any).elementId = crypto.randomUUID();
  (shape as any).elementType = "shape";
  (shape as any).elementName =
    shapeType.charAt(0).toUpperCase() + shapeType.slice(1);
  (shape as any).elementAnimations = [];

  canvas.add(shape);
  canvas.setActiveObject(shape);
  canvas.requestRenderAll();
}

// Add an image to canvas from a data URL or file path
export async function addImageToCanvas(
  canvas: FabricCanvas,
  src: string
): Promise<void> {
  const img = await FabricImage.fromURL(src, { crossOrigin: "anonymous" });

  // Scale image to fit within canvas reasonably
  const maxDim = 400;
  const scale = Math.min(
    maxDim / (img.width || 1),
    maxDim / (img.height || 1),
    1
  );
  img.scale(scale);
  img.set({ left: 100, top: 100 });

  (img as any).elementId = crypto.randomUUID();
  (img as any).elementType = "image";
  (img as any).elementName = "Image";
  (img as any).elementAnimations = [];

  canvas.add(img);
  canvas.setActiveObject(img);
  canvas.requestRenderAll();
}

// Helper: create star points
function createStarPoints(
  numPoints: number,
  outerRadius: number,
  innerRadius: number
): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  const step = Math.PI / numPoints;
  for (let i = 0; i < numPoints * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    points.push({
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
    });
  }
  return points;
}

// Helper: create regular polygon points
function createRegularPolygonPoints(
  sides: number,
  radius: number
): Array<{ x: number; y: number }> {
  const points: Array<{ x: number; y: number }> = [];
  for (let i = 0; i < sides; i++) {
    const angle = (2 * Math.PI * i) / sides - Math.PI / 2;
    points.push({
      x: radius * Math.cos(angle),
      y: radius * Math.sin(angle),
    });
  }
  return points;
}
