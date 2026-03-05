# RemotionV - Design Document
**Date:** 2026-03-05
**Status:** Approved

## Overview
RemotionV is a general-purpose Canva-style video/reel editor packaged as a Windows desktop app. Users create videos by dragging text, shapes, images, and SVGs onto a canvas, arranging scenes with transitions, adding audio, and exporting to multiple formats with platform presets.

## Tech Stack
- **Electron** - Desktop shell (NSIS installer, custom frameless window)
- **React 19 + TypeScript** - UI
- **Fabric.js** - Canvas editing (drag, resize, rotate, layers, snapping)
- **Zustand** - State management
- **Remotion** - Video composition & rendering engine
- **Vite** - Bundler for renderer process
- **Lucide React** - Icons (no emojis)

## Architecture

### Project Structure
```
remotionv.1/
  electron/
    main.ts              # Window creation, menu, IPC
    preload.ts           # Bridge between main & renderer
    renderer.ts          # Remotion render pipeline (Node.js)
  src/
    App.tsx              # Root layout
    components/
      Sidebar/
        Sidebar.tsx
        TextPanel.tsx
        ShapesPanel.tsx
        ImagesPanel.tsx
        AudioPanel.tsx
        ExportPanel.tsx
      Canvas/
        EditorCanvas.tsx
        CanvasControls.tsx
        SceneStrip.tsx
      TopBar/
        TopBar.tsx
      Properties/
        PropertiesPanel.tsx
    store/
      projectStore.ts    # Scenes, elements, project metadata
      editorStore.ts     # UI state (active tool, selection, zoom)
    remotion/
      index.ts
      DynamicComposition.tsx
      elements/          # Remotion renderers per element type
    lib/
      fabricBridge.ts    # Fabric.js <-> project state sync
      audioManager.ts    # Audio playback & mixing
      exportPresets.ts   # Platform presets
    assets/
      sfx/               # Built-in sound effects (~20 CC0 files)
      fonts/             # Bundled fonts
  public/
  package.json
  tsconfig.json
  electron-builder.yml
  vite.config.ts
```

## UI Layout
```
+--------------------------------------------------------------+
| TopBar: [Logo] RemotionV | Project Name | [Preview] [Export]  |
+--------+-----------------------------------+-----------------+
|        |                                   |                 |
| Side   |        Fabric.js Canvas           |  Properties     |
| bar    |     (drag-drop workspace)         |  Panel          |
| 72px   |                                   |  260px          |
| icons  |   +---------------------+         |                 |
|        |   |   Active Scene      |         |  - Fill color   |
| [T]    |   |   (9:16 canvas)     |         |  - Stroke       |
| [S]    |   |                     |         |  - Font/size    |
| [I]    |   +---------------------+         |  - Opacity      |
| [A]    |                                   |  - Position     |
| [U]    |                                   |  - Rotation     |
| [E]    |                                   |  - Layer order  |
+--------+-----------------------------------+-----------------+
| Scene Strip: [+] [Scene 1] [Scene 2] [Scene 3] ...   [dur]  |
+--------------------------------------------------------------+
```

- Sidebar: 72px icon rail, expands to 280px when tool clicked
- Canvas: Fabric.js, correct aspect ratio, gray workspace surround
- Properties: 260px right panel, context-sensitive to selection
- Scene Strip: 80px bottom, thumbnails, drag-to-reorder
- TopBar: 48px, project name, preview, export
- Dark theme: #1a1a2e background

## Element System

### Supported Elements
| Type  | Fabric.js Object               | Key Properties                                    |
|-------|--------------------------------|---------------------------------------------------|
| Text  | fabric.Textbox                 | content, font, size, weight, color, alignment      |
| Shape | fabric.Rect/Circle/Triangle/etc| fill, stroke, strokeWidth, cornerRadius            |
| Image | fabric.Image                   | src, fit mode, filters (brightness/contrast/blur)  |
| SVG   | fabric.Group                   | SVG markup, color override                         |

### Canvas Interactions
- Click select, drag move, corner resize (shift = aspect lock)
- Rotation handle, multi-select (shift+click or marquee)
- Snap-to-center and snap-to-edge guides
- Copy/paste (Ctrl+C/V), delete, undo/redo (Ctrl+Z/Shift+Z)

### Data Model
```ts
interface Scene {
  id: string;
  name: string;
  durationInFrames: number;
  elements: CanvasElement[];
  background: string;
  transition: TransitionType;
  audio: SceneAudio[];
}

interface CanvasElement {
  id: string;
  type: "text" | "shape" | "image" | "svg";
  fabricProps: Record<string, any>;
  animations: Animation[];
}
```

## Audio System

### Three Layers
| Layer            | Source                  | Behavior                              |
|------------------|------------------------|---------------------------------------|
| Background Music | User upload (mp3/wav)  | Spans project, loops, volume control  |
| Scene SFX        | Built-in or uploaded   | Attached to scene, offset control     |
| Element SFX      | Built-in               | Triggered by element entry animation  |

### Built-in SFX Library (~20 CC0 sounds)
- Transitions: whoosh, swoosh, slide, pop
- Impacts: click, snap, thud, ding
- Ambient: rise, shimmer, pulse
- UI: notification, success, error tone

### Audio Panel
- Two tabs: Library (categorized, preview-on-hover) and Uploads (drag-drop)
- Background music section with waveform, volume slider, loop toggle

### Playback & Export
- audioManager.ts syncs HTML5 Audio to Remotion Player frame
- Remotion <Audio> component composites all layers during render

## Export Pipeline

### Platform Presets
| Platform         | Resolution | Aspect | FPS |
|------------------|-----------|--------|-----|
| Instagram Reel   | 1080x1920 | 9:16   | 30  |
| TikTok           | 1080x1920 | 9:16   | 30  |
| YouTube Short    | 1080x1920 | 9:16   | 30  |
| Facebook Story   | 1080x1920 | 9:16   | 30  |
| YouTube Landscape| 1920x1080 | 16:9   | 30  |
| Square Post      | 1080x1080 | 1:1    | 30  |
| Custom           | user-set  | user   | user|

### Output Formats
MP4 (H.264), GIF, WebM, PNG still

### Render Flow
1. User picks preset + format in Export panel
2. Electron main process spawns Remotion renderer
3. Progress bar modal with frame-by-frame progress
4. Native file dialog for save location
5. Toast notification with Open File / Open Folder

## Desktop Packaging
- electron-builder NSIS installer
- App name: RemotionV
- Custom .ico icon
- Desktop shortcut + Start menu entry
- .remotionv project file association
- Window: 1400x900 default, min 1024x768, frameless with custom title bar
- Tray icon for background renders
- Auto-save every 60s to %APPDATA%/remotionv/autosave/
- Project files: JSON with referenced asset folder
