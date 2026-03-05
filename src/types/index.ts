export type ElementType = "text" | "shape" | "image" | "svg";
export type ShapeType = "rect" | "circle" | "triangle" | "line" | "star" | "polygon";
export type TransitionType = "none" | "fade" | "slide" | "wipe";
export type ExportFormat = "mp4" | "gif" | "webm" | "png";

export interface Animation {
  type: "fadeIn" | "fadeOut" | "slideIn" | "slideOut" | "scaleIn" | "scaleOut";
  duration: number;
  delay: number;
}

export interface SceneAudio {
  id: string;
  name: string;
  src: string;
  type: "sfx" | "music";
  volume: number;
  offset: number;
  loop: boolean;
}

export interface CanvasElement {
  id: string;
  type: ElementType;
  name: string;
  fabricJSON: Record<string, any>;
  animations: Animation[];
  locked: boolean;
  visible: boolean;
}

export interface Scene {
  id: string;
  name: string;
  durationInFrames: number;
  elements: CanvasElement[];
  background: string;
  transition: TransitionType;
  transitionDuration: number;
  audio: SceneAudio[];
  thumbnail?: string;
}

export interface ProjectData {
  id: string;
  name: string;
  width: number;
  height: number;
  fps: number;
  scenes: Scene[];
  backgroundMusic: SceneAudio | null;
}

export interface ExportPreset {
  name: string;
  width: number;
  height: number;
  fps: number;
  maxDuration?: number;
}

export type SidebarTool = "text" | "shapes" | "images" | "audio" | "upload" | "export" | null;
