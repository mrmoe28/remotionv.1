# RemotionV Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a general-purpose Canva-style video/reel editor as a Windows desktop app using Electron + Fabric.js + Remotion.

**Architecture:** Electron wraps a React app. Fabric.js handles the drag-and-drop canvas. Zustand manages project/editor state. Remotion renders the final video by reading the project state and compositing scenes. Vite bundles the renderer process.

**Tech Stack:** Electron, React 19, TypeScript, Fabric.js 6, Zustand, Remotion 4, Vite, Lucide React

---

### Task 1: Scaffold project and install dependencies

**Files:**
- Modify: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.node.json`
- Create: `index.html`

**Step 1: Initialize new package.json with all dependencies**

```bash
cd C:/Users/Dell/Desktop/eko-reel
npm install electron electron-builder --save-dev
npm install fabric@^6 zustand lucide-react @remotion/renderer vite --save
npm install @types/node --save-dev
```

**Step 2: Create vite.config.ts**

```ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  base: "./",
  root: ".",
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 3000,
  },
});
```

Also install vite react plugin: `npm install @vitejs/plugin-react --save-dev`

**Step 3: Create index.html entry point**

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>RemotionV</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { background: #1a1a2e; color: #e0e0e0; font-family: system-ui, sans-serif; overflow: hidden; }
    #root { width: 100vw; height: 100vh; }
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.tsx"></script>
</body>
</html>
```

**Step 4: Create src/main.tsx (app entry, separate from Remotion entry)**

```tsx
import React from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

createRoot(document.getElementById("root")!).render(<App />);
```

**Step 5: Commit**

```bash
git add -A
git commit -m "feat: scaffold project with Electron, Fabric.js, Vite deps"
```

---

### Task 2: Electron main process and preload

**Files:**
- Create: `electron/main.ts`
- Create: `electron/preload.ts`
- Create: `electron/tsconfig.json`

**Step 1: Create electron/tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "outDir": "../dist-electron",
    "rootDir": ".",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true
  },
  "include": ["./**/*.ts"]
}
```

**Step 2: Create electron/main.ts**

```ts
import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import path from "path";

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    frame: false,
    backgroundColor: "#1a1a2e",
    titleBarStyle: "hidden",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    icon: path.join(__dirname, "../public/icon.ico"),
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:3000");
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  app.quit();
});

// Window controls IPC
ipcMain.on("window:minimize", () => mainWindow?.minimize());
ipcMain.on("window:maximize", () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on("window:close", () => mainWindow?.close());

// File dialog IPC
ipcMain.handle("dialog:openFile", async (_, filters) => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    filters,
    properties: ["openFile"],
  });
  return result;
});

ipcMain.handle("dialog:saveFile", async (_, filters, defaultPath) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    filters,
    defaultPath,
  });
  return result;
});

// Open external links
ipcMain.on("shell:openExternal", (_, url) => shell.openExternal(url));
```

**Step 3: Create electron/preload.ts**

```ts
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  // Window controls
  minimize: () => ipcRenderer.send("window:minimize"),
  maximize: () => ipcRenderer.send("window:maximize"),
  close: () => ipcRenderer.send("window:close"),

  // File dialogs
  openFile: (filters: any) => ipcRenderer.invoke("dialog:openFile", filters),
  saveFile: (filters: any, defaultPath?: string) =>
    ipcRenderer.invoke("dialog:saveFile", filters, defaultPath),

  // Render
  startRender: (config: any) => ipcRenderer.invoke("render:start", config),
  onRenderProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on("render:progress", (_, progress) => callback(progress));
  },

  // Shell
  openExternal: (url: string) => ipcRenderer.send("shell:openExternal", url),
});
```

**Step 4: Add electron scripts to package.json**

Add to scripts:
```json
{
  "dev:vite": "vite",
  "dev:electron": "tsc -p electron/tsconfig.json && electron dist-electron/main.js",
  "dev": "concurrently \"npm run dev:vite\" \"wait-on http://localhost:3000 && npm run dev:electron\"",
  "build:renderer": "vite build",
  "build:electron": "tsc -p electron/tsconfig.json",
  "build:app": "npm run build:renderer && npm run build:electron && electron-builder"
}
```

Install dev helpers: `npm install concurrently wait-on --save-dev`

**Step 5: Commit**

```bash
git add electron/ package.json
git commit -m "feat: add Electron main process with IPC and window controls"
```

---

### Task 3: Zustand stores (project and editor state)

**Files:**
- Create: `src/store/projectStore.ts`
- Create: `src/store/editorStore.ts`
- Create: `src/types/index.ts`

**Step 1: Create src/types/index.ts**

```ts
export type ElementType = "text" | "shape" | "image" | "svg";
export type ShapeType = "rect" | "circle" | "triangle" | "line" | "star" | "polygon";
export type TransitionType = "none" | "fade" | "slide" | "wipe";
export type ExportFormat = "mp4" | "gif" | "webm" | "png";

export interface Animation {
  type: "fadeIn" | "fadeOut" | "slideIn" | "slideOut" | "scaleIn" | "scaleOut";
  duration: number; // frames
  delay: number;    // frames
}

export interface SceneAudio {
  id: string;
  name: string;
  src: string;       // file path or base64
  type: "sfx" | "music";
  volume: number;    // 0-1
  offset: number;    // frames from scene start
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
```

**Step 2: Create src/store/projectStore.ts**

```ts
import { create } from "zustand";
import { ProjectData, Scene, CanvasElement, SceneAudio } from "../types";

function generateId(): string {
  return crypto.randomUUID();
}

function createBlankScene(index: number): Scene {
  return {
    id: generateId(),
    name: `Scene ${index}`,
    durationInFrames: 90,
    elements: [],
    background: "#1a1a2e",
    transition: "none",
    transitionDuration: 15,
    audio: [],
  };
}

interface ProjectStore {
  project: ProjectData;
  activeSceneId: string;

  // Project
  setProjectName: (name: string) => void;
  setProjectDimensions: (width: number, height: number, fps: number) => void;
  loadProject: (data: ProjectData) => void;
  getProjectJSON: () => ProjectData;

  // Scenes
  addScene: () => void;
  removeScene: (id: string) => void;
  reorderScenes: (fromIndex: number, toIndex: number) => void;
  setActiveScene: (id: string) => void;
  updateScene: (id: string, updates: Partial<Scene>) => void;
  getActiveScene: () => Scene;

  // Elements
  addElement: (sceneId: string, element: CanvasElement) => void;
  removeElement: (sceneId: string, elementId: string) => void;
  updateElement: (sceneId: string, elementId: string, updates: Partial<CanvasElement>) => void;
  reorderElements: (sceneId: string, fromIndex: number, toIndex: number) => void;

  // Audio
  addAudioToScene: (sceneId: string, audio: SceneAudio) => void;
  removeAudioFromScene: (sceneId: string, audioId: string) => void;
  setBackgroundMusic: (audio: SceneAudio | null) => void;

  // Undo
  history: ProjectData[];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
}

const defaultScene = createBlankScene(1);

export const useProjectStore = create<ProjectStore>((set, get) => ({
  project: {
    id: generateId(),
    name: "Untitled Project",
    width: 1080,
    height: 1920,
    fps: 30,
    scenes: [defaultScene],
    backgroundMusic: null,
  },
  activeSceneId: defaultScene.id,
  history: [],
  historyIndex: -1,

  setProjectName: (name) =>
    set((s) => ({ project: { ...s.project, name } })),

  setProjectDimensions: (width, height, fps) =>
    set((s) => ({ project: { ...s.project, width, height, fps } })),

  loadProject: (data) =>
    set({ project: data, activeSceneId: data.scenes[0]?.id ?? "" }),

  getProjectJSON: () => get().project,

  addScene: () => {
    get().pushHistory();
    set((s) => {
      const newScene = createBlankScene(s.project.scenes.length + 1);
      return {
        project: { ...s.project, scenes: [...s.project.scenes, newScene] },
        activeSceneId: newScene.id,
      };
    });
  },

  removeScene: (id) => {
    get().pushHistory();
    set((s) => {
      const scenes = s.project.scenes.filter((sc) => sc.id !== id);
      if (scenes.length === 0) scenes.push(createBlankScene(1));
      const activeId = s.activeSceneId === id ? scenes[0].id : s.activeSceneId;
      return { project: { ...s.project, scenes }, activeSceneId: activeId };
    });
  },

  reorderScenes: (fromIndex, toIndex) => {
    get().pushHistory();
    set((s) => {
      const scenes = [...s.project.scenes];
      const [moved] = scenes.splice(fromIndex, 1);
      scenes.splice(toIndex, 0, moved);
      return { project: { ...s.project, scenes } };
    });
  },

  setActiveScene: (id) => set({ activeSceneId: id }),

  updateScene: (id, updates) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === id ? { ...sc, ...updates } : sc
        ),
      },
    }));
  },

  getActiveScene: () => {
    const s = get();
    return s.project.scenes.find((sc) => sc.id === s.activeSceneId) ?? s.project.scenes[0];
  },

  addElement: (sceneId, element) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId ? { ...sc, elements: [...sc.elements, element] } : sc
        ),
      },
    }));
  },

  removeElement: (sceneId, elementId) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? { ...sc, elements: sc.elements.filter((el) => el.id !== elementId) }
            : sc
        ),
      },
    }));
  },

  updateElement: (sceneId, elementId, updates) => {
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? {
                ...sc,
                elements: sc.elements.map((el) =>
                  el.id === elementId ? { ...el, ...updates } : el
                ),
              }
            : sc
        ),
      },
    }));
  },

  reorderElements: (sceneId, fromIndex, toIndex) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) => {
          if (sc.id !== sceneId) return sc;
          const elements = [...sc.elements];
          const [moved] = elements.splice(fromIndex, 1);
          elements.splice(toIndex, 0, moved);
          return { ...sc, elements };
        }),
      },
    }));
  },

  addAudioToScene: (sceneId, audio) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId ? { ...sc, audio: [...sc.audio, audio] } : sc
        ),
      },
    }));
  },

  removeAudioFromScene: (sceneId, audioId) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? { ...sc, audio: sc.audio.filter((a) => a.id !== audioId) }
            : sc
        ),
      },
    }));
  },

  setBackgroundMusic: (audio) => {
    get().pushHistory();
    set((s) => ({ project: { ...s.project, backgroundMusic: audio } }));
  },

  pushHistory: () =>
    set((s) => {
      const newHistory = s.history.slice(0, s.historyIndex + 1);
      newHistory.push(structuredClone(s.project));
      if (newHistory.length > 50) newHistory.shift();
      return { history: newHistory, historyIndex: newHistory.length - 1 };
    }),

  undo: () =>
    set((s) => {
      if (s.historyIndex < 0) return s;
      const project = s.history[s.historyIndex];
      return { project, historyIndex: s.historyIndex - 1 };
    }),

  redo: () =>
    set((s) => {
      if (s.historyIndex >= s.history.length - 1) return s;
      const project = s.history[s.historyIndex + 1];
      return { project, historyIndex: s.historyIndex + 1 };
    }),
}));
```

**Step 3: Create src/store/editorStore.ts**

```ts
import { create } from "zustand";
import { SidebarTool } from "../types";

interface EditorStore {
  activeTool: SidebarTool;
  selectedElementId: string | null;
  zoom: number;
  showGrid: boolean;
  isPreviewOpen: boolean;
  isExporting: boolean;
  exportProgress: number;

  setActiveTool: (tool: SidebarTool) => void;
  toggleTool: (tool: SidebarTool) => void;
  setSelectedElement: (id: string | null) => void;
  setZoom: (zoom: number) => void;
  toggleGrid: () => void;
  setPreviewOpen: (open: boolean) => void;
  setExporting: (exporting: boolean) => void;
  setExportProgress: (progress: number) => void;
}

export const useEditorStore = create<EditorStore>((set, get) => ({
  activeTool: null,
  selectedElementId: null,
  zoom: 0.5,
  showGrid: false,
  isPreviewOpen: false,
  isExporting: false,
  exportProgress: 0,

  setActiveTool: (tool) => set({ activeTool: tool }),
  toggleTool: (tool) =>
    set((s) => ({ activeTool: s.activeTool === tool ? null : tool })),
  setSelectedElement: (id) => set({ selectedElementId: id }),
  setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(2, zoom)) }),
  toggleGrid: () => set((s) => ({ showGrid: !s.showGrid })),
  setPreviewOpen: (open) => set({ isPreviewOpen: open }),
  setExporting: (exporting) => set({ isExporting: exporting }),
  setExportProgress: (progress) => set({ exportProgress: progress }),
}));
```

**Step 4: Commit**

```bash
git add src/types/ src/store/
git commit -m "feat: add Zustand stores for project and editor state"
```

---

### Task 4: App layout shell (TopBar + Sidebar rail + Canvas area + Properties panel)

**Files:**
- Create: `src/App.tsx`
- Create: `src/App.css`
- Create: `src/components/TopBar/TopBar.tsx`
- Create: `src/components/Sidebar/Sidebar.tsx`
- Create: `src/components/Canvas/EditorCanvas.tsx`
- Create: `src/components/Properties/PropertiesPanel.tsx`
- Create: `src/components/Canvas/SceneStrip.tsx`

**Step 1: Create App.tsx with CSS grid layout**

The layout uses CSS grid: topbar on top, sidebar left, canvas center, properties right, scene strip bottom. Dark theme (#1a1a2e). See design doc for exact pixel widths.

**Step 2: Create TopBar with custom title bar**

Frameless window title bar with:
- App logo (Lucide `Play` icon) + "RemotionV" text
- Editable project name (click to edit inline)
- Preview button (Lucide `Eye` icon)
- Export button (Lucide `Download` icon)
- Window controls: minimize (Lucide `Minus`), maximize (Lucide `Square`), close (Lucide `X`)
- Window controls call electronAPI.minimize/maximize/close
- Draggable region via `-webkit-app-region: drag`

**Step 3: Create Sidebar icon rail**

72px wide rail with icon buttons stacked vertically:
- `Type` (Lucide) -> Text tool
- `Shapes` (Lucide) -> Shapes tool
- `Image` (Lucide) -> Images tool
- `Volume2` (Lucide) -> Audio tool
- `Upload` (Lucide) -> Upload tool
- `Download` (Lucide) -> Export tool

Each button highlights when active. Clicking an active button deselects it (toggleTool).

**Step 4: Create empty placeholder components**

EditorCanvas.tsx, PropertiesPanel.tsx, SceneStrip.tsx as placeholder divs with labels so we can see the layout.

**Step 5: Verify layout by running dev server**

```bash
npm run dev:vite
```

Open localhost:3000, verify the 5-region grid renders correctly.

**Step 6: Commit**

```bash
git add src/
git commit -m "feat: add app layout shell with TopBar, Sidebar, Canvas, Properties"
```

---

### Task 5: Fabric.js canvas integration

**Files:**
- Create: `src/components/Canvas/EditorCanvas.tsx` (replace placeholder)
- Create: `src/components/Canvas/CanvasControls.tsx`
- Create: `src/lib/fabricBridge.ts`

**Step 1: Create EditorCanvas.tsx**

Mount a Fabric.js canvas that:
- Fills the center area with gray workspace (#0d0d1a)
- Shows the scene canvas at the correct aspect ratio centered in the workspace
- Canvas dimensions = project width x height, scaled by zoom factor
- White/dark border around the canvas area
- Selection styling: blue handles, rotation cursor
- Snapping guidelines enabled

**Step 2: Create fabricBridge.ts**

Bridge between Fabric.js canvas and Zustand project store:
- `syncCanvasToStore(canvas, sceneId)` — serializes all Fabric objects to CanvasElement[] and updates the store
- `syncStoreToCanvas(canvas, scene)` — loads a scene's elements onto the canvas
- `addTextToCanvas(canvas, options)` — creates a Fabric.Textbox with defaults
- `addShapeToCanvas(canvas, shapeType, options)` — creates Fabric rect/circle/triangle/etc
- `addImageToCanvas(canvas, src)` — creates Fabric.Image from file path
- Listen to Fabric's `object:modified` event to sync back to store

**Step 3: Create CanvasControls.tsx**

Floating controls bar above the canvas:
- Zoom slider (10% to 200%)
- Zoom percentage display
- Undo (Lucide `Undo2`) / Redo (Lucide `Redo2`) buttons
- Grid toggle (Lucide `Grid3x3`)
- Delete selected (Lucide `Trash2`)

**Step 4: Wire keyboard shortcuts**

- Ctrl+Z -> undo
- Ctrl+Shift+Z -> redo
- Delete/Backspace -> delete selected element
- Ctrl+C/V -> copy/paste Fabric objects
- Ctrl+A -> select all

**Step 5: Commit**

```bash
git add src/components/Canvas/ src/lib/fabricBridge.ts
git commit -m "feat: integrate Fabric.js canvas with drag-drop and state sync"
```

---

### Task 6: Sidebar panels — Text

**Files:**
- Create: `src/components/Sidebar/TextPanel.tsx`

**Step 1: Build TextPanel**

Panel content (280px wide, scrollable):
- "Add a heading" button -> adds large Textbox (fontSize 72, bold)
- "Add a subheading" button -> medium Textbox (fontSize 48, semibold)
- "Add body text" button -> small Textbox (fontSize 32, normal)
- Font family dropdown (Google Fonts: Montserrat, Inter, Roboto, Playfair Display, Oswald, Poppins, Lato, Raleway, plus system fonts)
- Font size input
- Bold/Italic/Underline toggles
- Text alignment: left/center/right
- Color picker
- Letter spacing slider
- Line height slider

All controls update the selected Fabric.Textbox in real time via fabricBridge.

**Step 2: Commit**

```bash
git add src/components/Sidebar/TextPanel.tsx
git commit -m "feat: add Text panel with fonts, sizing, and formatting"
```

---

### Task 7: Sidebar panels — Shapes

**Files:**
- Create: `src/components/Sidebar/ShapesPanel.tsx`

**Step 1: Build ShapesPanel**

Grid of shape buttons (click to add to canvas center):
- Rectangle, Rounded Rectangle, Circle, Ellipse
- Triangle, Star (5-point), Pentagon, Hexagon
- Line, Arrow
- Each rendered as an SVG preview icon in a 4-column grid
- Click adds the shape with default fill (#f59e0b) and no stroke

**Step 2: Commit**

```bash
git add src/components/Sidebar/ShapesPanel.tsx
git commit -m "feat: add Shapes panel with geometry primitives"
```

---

### Task 8: Sidebar panels — Images & Upload

**Files:**
- Create: `src/components/Sidebar/ImagesPanel.tsx`

**Step 1: Build ImagesPanel**

Two sections:
- **Upload zone** at top: dashed border drop area + "Upload Image" button
  - Click opens native file dialog (electronAPI.openFile with image filters)
  - Drag-and-drop from filesystem
  - Accepts PNG, JPG, SVG, WebP, GIF
  - Adds uploaded image to canvas via fabricBridge.addImageToCanvas
- **Project images** below: grid of thumbnails for all images used in the project
  - Click thumbnail to add another instance to canvas
  - Delete button on hover to remove from project assets

**Step 2: Commit**

```bash
git add src/components/Sidebar/ImagesPanel.tsx
git commit -m "feat: add Images panel with upload and project assets"
```

---

### Task 9: Sidebar panels — Audio

**Files:**
- Create: `src/components/Sidebar/AudioPanel.tsx`
- Create: `src/lib/audioManager.ts`
- Create: `src/assets/sfx/` (directory with bundled sounds)

**Step 1: Source and add CC0 sound effects**

Download ~20 royalty-free CC0 sounds and place in src/assets/sfx/:
- whoosh.mp3, swoosh.mp3, slide.mp3, pop.mp3
- click.mp3, snap.mp3, thud.mp3, ding.mp3
- rise.mp3, shimmer.mp3, pulse.mp3
- notification.mp3, success.mp3, error.mp3
- transition-1.mp3, transition-2.mp3, impact-1.mp3, impact-2.mp3

**Step 2: Create audioManager.ts**

```ts
class AudioManager {
  private audioContext: AudioContext;
  private activeSources: Map<string, AudioBufferSourceNode>;

  constructor();
  async loadSound(src: string): Promise<AudioBuffer>;
  play(id: string, buffer: AudioBuffer, volume: number, loop: boolean): void;
  stop(id: string): void;
  stopAll(): void;
  syncToFrame(frame: number, fps: number, sceneAudios: SceneAudio[]): void;
}
```

**Step 3: Build AudioPanel**

- **Background Music** section at top:
  - Upload button for music file
  - Waveform display (simple bar visualization)
  - Volume slider, loop toggle
  - Remove button
- **Library** tab:
  - Categorized list (Transitions, Impacts, Ambient, UI)
  - Each item: name + play preview button (Lucide `Play`)
  - Click "Add" to attach to current scene
- **Uploads** tab:
  - Drag-drop zone for custom SFX
  - List of uploaded sounds with play/add/delete

**Step 4: Commit**

```bash
git add src/components/Sidebar/AudioPanel.tsx src/lib/audioManager.ts src/assets/sfx/
git commit -m "feat: add Audio panel with SFX library, uploads, and audio manager"
```

---

### Task 10: Sidebar panels — Export

**Files:**
- Create: `src/components/Sidebar/ExportPanel.tsx`
- Create: `src/lib/exportPresets.ts`

**Step 1: Create exportPresets.ts**

```ts
import { ExportPreset } from "../types";

export const EXPORT_PRESETS: ExportPreset[] = [
  { name: "Instagram Reel", width: 1080, height: 1920, fps: 30, maxDuration: 2700 },
  { name: "TikTok", width: 1080, height: 1920, fps: 30, maxDuration: 1800 },
  { name: "YouTube Short", width: 1080, height: 1920, fps: 30, maxDuration: 1800 },
  { name: "Facebook Story", width: 1080, height: 1920, fps: 30, maxDuration: 600 },
  { name: "YouTube Landscape", width: 1920, height: 1080, fps: 30 },
  { name: "Square Post", width: 1080, height: 1080, fps: 30, maxDuration: 1800 },
];
```

**Step 2: Build ExportPanel**

- Preset dropdown (list of platforms + "Custom")
- Resolution display (read-only for presets, editable for custom)
- Format selector: MP4, GIF, WebM, PNG Still
- Quality slider (CRF 15-30 for MP4)
- "Export" button
- Progress bar (shown during render)
- Export triggers IPC to Electron main process which runs @remotion/renderer

**Step 3: Commit**

```bash
git add src/components/Sidebar/ExportPanel.tsx src/lib/exportPresets.ts
git commit -m "feat: add Export panel with platform presets and format options"
```

---

### Task 11: Properties panel (right side)

**Files:**
- Create: `src/components/Properties/PropertiesPanel.tsx` (replace placeholder)

**Step 1: Build PropertiesPanel**

Context-sensitive to selected element type. Sections:

**Common (all elements):**
- Position: X, Y inputs
- Size: Width, Height inputs (lock aspect toggle)
- Rotation: degree input + dial
- Opacity: slider 0-100%
- Layer: move up/down/top/bottom buttons

**Text-specific:**
- All text formatting from TextPanel (font, size, color, alignment, etc.)

**Shape-specific:**
- Fill color picker
- Stroke color picker + width slider
- Corner radius (rectangles)
- Sides count (polygons)

**Image-specific:**
- Fit mode: cover / contain / fill
- Filters: brightness, contrast, blur sliders
- Replace image button

**Scene (when nothing selected):**
- Background color picker
- Scene duration (seconds input, converts to frames)
- Transition type dropdown
- Transition duration slider

**Step 2: Commit**

```bash
git add src/components/Properties/PropertiesPanel.tsx
git commit -m "feat: add context-sensitive Properties panel"
```

---

### Task 12: Scene strip (bottom)

**Files:**
- Create: `src/components/Canvas/SceneStrip.tsx` (replace placeholder)

**Step 1: Build SceneStrip**

Horizontal scrollable strip (80px tall):
- "+" button on the left to add a new scene
- Scene thumbnails (generated from Fabric.canvas.toDataURL)
- Active scene has accent border
- Click to switch scenes (triggers fabricBridge sync)
- Drag to reorder (HTML5 drag API)
- Right-click context menu: Duplicate, Delete, Set Duration
- Duration label below each thumbnail (e.g. "3.0s")
- Transition indicator between scenes (small icon)

**Step 2: Commit**

```bash
git add src/components/Canvas/SceneStrip.tsx
git commit -m "feat: add Scene strip with thumbnails and reordering"
```

---

### Task 13: Remotion render bridge

**Files:**
- Create: `src/remotion/DynamicComposition.tsx`
- Create: `src/remotion/elements/TextElement.tsx`
- Create: `src/remotion/elements/ShapeElement.tsx`
- Create: `src/remotion/elements/ImageElement.tsx`
- Modify: `electron/main.ts` (add render IPC handler)
- Create: `electron/renderer.ts`

**Step 1: Create element renderers**

Each element renderer reads fabricJSON props and renders equivalent JSX:
- TextElement: renders styled div with font, size, color, position
- ShapeElement: renders SVG or div with border-radius
- ImageElement: renders Img from Remotion

**Step 2: Create DynamicComposition.tsx**

Reads full ProjectData and renders:
- TransitionSeries wrapping all scenes
- Each scene renders its background + all elements at correct positions
- Audio components for scene SFX + background music
- Animations applied via Remotion interpolate/spring

**Step 3: Create electron/renderer.ts**

```ts
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill } from "@remotion/renderer";

export async function renderProject(config: RenderConfig, onProgress: (p: number) => void) {
  const bundled = await bundle({ entryPoint: "src/remotion/index.ts" });
  if (config.format === "png") {
    await renderStill({ composition, serveUrl: bundled, output: config.outputPath });
  } else {
    await renderMedia({
      composition,
      serveUrl: bundled,
      codec: config.format === "gif" ? "gif" : config.format === "webm" ? "vp8" : "h264",
      outputLocation: config.outputPath,
      onProgress: ({ progress }) => onProgress(progress),
    });
  }
}
```

**Step 4: Wire IPC in electron/main.ts**

```ts
ipcMain.handle("render:start", async (_, config) => {
  const { renderProject } = require("./renderer");
  await renderProject(config, (progress) => {
    mainWindow?.webContents.send("render:progress", progress);
  });
});
```

**Step 5: Commit**

```bash
git add src/remotion/ electron/renderer.ts electron/main.ts
git commit -m "feat: add Remotion render bridge with dynamic compositions"
```

---

### Task 14: Project save/load and auto-save

**Files:**
- Create: `src/lib/projectIO.ts`
- Modify: `electron/main.ts` (add save/load IPC)

**Step 1: Create projectIO.ts**

- `saveProject(path, data)`: serialize ProjectData to JSON, write via IPC
- `loadProject(path)`: read JSON file via IPC, validate schema, return ProjectData
- `autoSave(data)`: save to %APPDATA%/remotionv/autosave/latest.remotionv
- Auto-save runs every 60 seconds via setInterval

**Step 2: Add file association for .remotionv**

In electron-builder config, register `.remotionv` file type.

**Step 3: Add save/load to TopBar**

- Ctrl+S -> save (file dialog if first save, otherwise overwrite)
- Ctrl+Shift+S -> save as
- Ctrl+O -> open project

**Step 4: Commit**

```bash
git add src/lib/projectIO.ts electron/main.ts
git commit -m "feat: add project save/load with .remotionv format and auto-save"
```

---

### Task 15: Electron packaging and desktop icon

**Files:**
- Create: `electron-builder.yml`
- Create: `public/icon.ico`
- Create: `public/icon.png`

**Step 1: Generate app icon**

Create a minimal icon: play-triangle overlapping a canvas grid motif. Generate .ico (256x256) and .png versions.

**Step 2: Create electron-builder.yml**

```yaml
appId: com.remotionv.app
productName: RemotionV
directories:
  output: release
files:
  - dist/**/*
  - dist-electron/**/*
  - public/**/*
  - node_modules/**/*
  - package.json
win:
  target: nsis
  icon: public/icon.ico
nsis:
  oneClick: false
  allowToChangeInstallationDirectory: true
  createDesktopIcon: true
  createStartMenuShortcut: true
  shortcutName: RemotionV
fileAssociations:
  - ext: remotionv
    name: RemotionV Project
    role: Editor
    icon: public/icon.ico
```

**Step 3: Build and test installer**

```bash
npm run build:app
```

Verify:
- Installer creates desktop shortcut
- App opens with dark frameless window
- Start menu entry exists

**Step 4: Commit**

```bash
git add electron-builder.yml public/icon.*
git commit -m "feat: add Electron packaging with NSIS installer and desktop icon"
```

---

### Task 16: Error handling and polish

**Files:**
- Create: `src/components/Toast.tsx`
- Modify: various components for error boundaries

**Step 1: Create toast notification system**

Simple toast component (bottom-right corner):
- Success (green), Error (red), Warning (amber), Info (blue)
- Auto-dismiss after 4 seconds
- Zustand toast store

**Step 2: Add error boundaries**

- Wrap Canvas in React error boundary (recover by resetting canvas)
- Wrap render pipeline in try/catch with error modal
- Wrap file I/O with validation and fallback messaging
- Audio: skip unloadable files with warning toast

**Step 3: Add loading states**

- Skeleton loader for image uploads
- Spinner for audio file loading
- Progress bar for exports

**Step 4: Commit**

```bash
git add src/components/Toast.tsx src/
git commit -m "feat: add toast notifications, error boundaries, and loading states"
```

---

### Task 17: Create GitHub repo and push

**Step 1: Initialize git repo (if not already)**

```bash
cd C:/Users/Dell/Desktop/eko-reel
git init
```

**Step 2: Create .gitignore**

```
node_modules/
dist/
dist-electron/
release/
out/
*.exe
.env
```

**Step 3: Create GitHub repo and push**

```bash
gh repo create remotionv.1 --public --source=. --remote=origin
git add -A
git commit -m "feat: RemotionV - Canva-style video editor desktop app"
git push -u origin master
```

---

## Dependency Summary

**Production:**
- react, react-dom (already installed)
- remotion, @remotion/* (already installed)
- fabric (^6)
- zustand
- lucide-react
- @remotion/renderer

**Dev:**
- electron
- electron-builder
- @vitejs/plugin-react
- vite
- concurrently
- wait-on
- typescript (already installed)
- @types/node

## Total Tasks: 17
## Estimated Steps: ~85
