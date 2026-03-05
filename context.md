# RemotionV - Project Context

## What Is This
A general-purpose Canva-style video/reel editor as a Windows desktop app.
Built with Electron + React + Fabric.js + Remotion.

## Current Phase
Planning complete. Implementation starting.

## Key Decisions Made
- Electron (not Tauri) for desktop shell — Remotion needs Node.js + Chromium
- Fabric.js for canvas — gives free drag/resize/rotate/snap/layers
- Zustand for state — lightweight, no boilerplate
- Vite for bundling — fast HMR during development
- Lucide React for icons — no emojis anywhere
- Dark theme (#1a1a2e) throughout

## Design Doc
See `docs/plans/2026-03-05-remotionv-design.md` for full approved design.

## Repo
Will be pushed to GitHub as `remotionv.1` when complete.

## Critical Paths
1. Fabric.js <-> Remotion bridge (fabricBridge.ts) is the hardest integration
2. Audio sync between preview playback and Remotion frame counter
3. Electron IPC for render pipeline (main process runs Remotion renderer)
4. Scene management (switching scenes loads/unloads Fabric.js canvas)

## File Structure Quick Reference
- `electron/` - Main process, preload, render pipeline
- `src/components/Sidebar/` - All sidebar tool panels
- `src/components/Canvas/` - Fabric.js wrapper, controls, scene strip
- `src/components/TopBar/` - App header
- `src/components/Properties/` - Right panel element editor
- `src/store/` - Zustand stores (projectStore, editorStore)
- `src/remotion/` - Dynamic compositions for rendering
- `src/lib/` - fabricBridge, audioManager, exportPresets
- `src/assets/` - SFX and fonts

## Error Handling Strategy
- Canvas operations: try/catch with toast notifications
- File I/O (save/load/import): validate JSON schema, fallback to last autosave
- Render failures: catch Remotion errors, show error modal with details
- Audio: graceful degradation (skip unloadable files, warn user)
- Fabric.js: validate element data before loading onto canvas
- Electron IPC: timeout + retry for renderer communication
