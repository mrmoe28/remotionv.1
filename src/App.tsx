import React, { useEffect } from "react";
import "./App.css";
import { TopBar } from "./components/TopBar/TopBar";
import { Sidebar } from "./components/Sidebar/Sidebar";
import { EditorCanvas } from "./components/Canvas/EditorCanvas";
import { PropertiesPanel } from "./components/Properties/PropertiesPanel";
import { SceneStrip } from "./components/Canvas/SceneStrip";
import { useEditorStore } from "./store/editorStore";
import { useProjectStore } from "./store/projectStore";

export const App: React.FC = () => {
  const activeTool = useEditorStore((s) => s.activeTool);
  const selectedElementId = useEditorStore((s) => s.selectedElementId);
  const undo = useProjectStore((s) => s.undo);
  const redo = useProjectStore((s) => s.redo);

  const sidebarWidth = activeTool ? 280 : 72;
  const propertiesWidth = selectedElementId ? 260 : 0;

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore when typing in inputs
      const tag = (e.target as HTMLElement).tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.ctrlKey && e.shiftKey && e.key === "Z") {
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
    <div
      className="app-layout"
      style={{
        gridTemplateColumns: `${sidebarWidth}px 1fr ${propertiesWidth}px`,
      }}
    >
      <TopBar />
      <Sidebar />
      <EditorCanvas />
      <PropertiesPanel />
      <SceneStrip />
    </div>
  );
};
