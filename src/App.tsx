import React, { useEffect } from "react";
import "./App.css";
import { TopBar } from "./components/TopBar/TopBar";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { EditorCanvas } from "./components/Canvas/EditorCanvas";
import { PropertiesPanel } from "./components/Properties/PropertiesPanel";
import { SceneStrip } from "./components/Canvas/SceneStrip";
import { ToastContainer } from "./components/Toast";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { useEditorStore } from "./store/editorStore";
import { useProjectStore } from "./store/projectStore";
import { saveProject, loadProject, startAutoSave, stopAutoSave } from "./lib/projectIO";

export const App: React.FC = () => {
  const activeTool = useEditorStore((s) => s.activeTool);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const sidebarWidth = activeTool ? 280 : 72;
  const propertiesWidth = 260;

  // Start auto-save on mount
  useEffect(() => {
    startAutoSave();
    return () => stopAutoSave();
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.ctrlKey && e.shiftKey && e.key === "S") {
        e.preventDefault();
        saveProject(true);
      } else if (e.ctrlKey && e.key === "s") {
        e.preventDefault();
        saveProject(false);
      } else if (e.ctrlKey && e.key === "o") {
        e.preventDefault();
        loadProject();
      } else if (e.ctrlKey && e.shiftKey && e.key === "Z") {
        e.preventDefault();
        redo();
      } else if (e.ctrlKey && e.key === "z") {
        e.preventDefault();
        undo();
      } else if (e.key === "Delete" || e.key === "Backspace") {
        // Delete selected element - Fabric handles its own deletion,
        // but we also clear selection state
        // The actual canvas deletion is handled in EditorCanvas via Fabric events
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [undo, redo]);

  return (
    <ErrorBoundary fallbackMessage="RemotionV encountered an error">
      <div
        className="app-layout"
        style={{
          gridTemplateColumns: `${sidebarWidth}px 1fr ${propertiesWidth}px`,
        }}
      >
        <TopBar />
        <Sidebar />
        <ErrorBoundary fallbackMessage="Canvas error -- try refreshing">
          <EditorCanvas />
        </ErrorBoundary>
        <PropertiesPanel />
        <SceneStrip />
      </div>
      <ToastContainer />
    </ErrorBoundary>
  );
};
