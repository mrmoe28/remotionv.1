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

export const useEditorStore = create<EditorStore>((set) => ({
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
