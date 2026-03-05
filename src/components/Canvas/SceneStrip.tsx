import React, { useState, useRef, useEffect, useCallback } from "react";
import { Plus, Copy, Trash2, ArrowRightLeft } from "lucide-react";
import { useProjectStore } from "../../store/projectStore";
import { useEditorStore } from "../../store/editorStore";
import { fabricCanvas } from "../../lib/canvasContext";
import { syncCanvasToStore, syncStoreToCanvas } from "../../lib/fabricBridge";

interface ContextMenuState {
  visible: boolean;
  x: number;
  y: number;
  sceneId: string;
}

export const SceneStrip: React.FC = () => {
  const scenes = useProjectStore((s) => s.project.scenes);
  const activeSceneId = useProjectStore((s) => s.activeSceneId);
  const setActiveScene = useProjectStore((s) => s.setActiveScene);
  const addScene = useProjectStore((s) => s.addScene);
  const removeScene = useProjectStore((s) => s.removeScene);
  const updateScene = useProjectStore((s) => s.updateScene);
  const getActiveScene = useProjectStore((s) => s.getActiveScene);
  const fps = useProjectStore((s) => s.project.fps);
  const setSelectedElement = useEditorStore((s) => s.setSelectedElement);

  const [contextMenu, setContextMenu] = useState<ContextMenuState>({
    visible: false,
    x: 0,
    y: 0,
    sceneId: "",
  });

  const scrollRef = useRef<HTMLDivElement>(null);

  // Close context menu on outside click
  useEffect(() => {
    const handleClick = () => setContextMenu((m) => ({ ...m, visible: false }));
    if (contextMenu.visible) {
      window.addEventListener("click", handleClick);
      return () => window.removeEventListener("click", handleClick);
    }
  }, [contextMenu.visible]);

  // Capture thumbnail from current canvas
  const captureThumbnail = useCallback((): string | undefined => {
    if (!fabricCanvas) return undefined;
    try {
      return fabricCanvas.toDataURL({
        format: "png",
        quality: 0.3,
        multiplier: 0.1,
      } as any);
    } catch {
      return undefined;
    }
  }, []);

  // Switch to a different scene
  const handleSceneClick = useCallback(
    (sceneId: string) => {
      if (sceneId === activeSceneId) return;

      // 1. Capture thumbnail of current scene
      const thumbnail = captureThumbnail();
      if (thumbnail) {
        updateScene(activeSceneId, { thumbnail });
      }

      // 2. Save current canvas state to store
      if (fabricCanvas) {
        syncCanvasToStore(fabricCanvas, activeSceneId);
      }

      // 3. Clear selection
      setSelectedElement(null);

      // 4. Switch active scene
      setActiveScene(sceneId);

      // 5. Load new scene (done by EditorCanvas useEffect on activeSceneId change)
    },
    [activeSceneId, captureThumbnail, updateScene, setActiveScene, setSelectedElement]
  );

  // Handle add new scene
  const handleAddScene = useCallback(() => {
    // Capture current scene before adding
    const thumbnail = captureThumbnail();
    if (thumbnail) {
      updateScene(activeSceneId, { thumbnail });
    }
    if (fabricCanvas) {
      syncCanvasToStore(fabricCanvas, activeSceneId);
    }
    addScene();
  }, [activeSceneId, captureThumbnail, updateScene, addScene]);

  // Context menu: right-click
  const handleContextMenu = (e: React.MouseEvent, sceneId: string) => {
    e.preventDefault();
    setContextMenu({ visible: true, x: e.clientX, y: e.clientY, sceneId });
  };

  // Duplicate scene
  const handleDuplicate = () => {
    const sourceScene = scenes.find((s) => s.id === contextMenu.sceneId);
    if (!sourceScene) return;

    // Capture current if it's the active scene
    if (contextMenu.sceneId === activeSceneId) {
      const thumbnail = captureThumbnail();
      if (thumbnail) updateScene(activeSceneId, { thumbnail });
      if (fabricCanvas) syncCanvasToStore(fabricCanvas, activeSceneId);
    }

    // Add a new scene and then update it with the source data
    const store = useProjectStore.getState();
    store.pushHistory();
    const newId = crypto.randomUUID();
    const newScene = {
      ...structuredClone(sourceScene),
      id: newId,
      name: sourceScene.name + " (copy)",
      elements: sourceScene.elements.map((el) => ({
        ...el,
        id: crypto.randomUUID(),
      })),
    };

    // Insert after source
    const idx = scenes.findIndex((s) => s.id === contextMenu.sceneId);
    const updatedScenes = [...scenes];
    updatedScenes.splice(idx + 1, 0, newScene);
    useProjectStore.setState((s) => ({
      project: { ...s.project, scenes: updatedScenes },
    }));

    setContextMenu((m) => ({ ...m, visible: false }));
  };

  // Delete scene
  const handleDelete = () => {
    removeScene(contextMenu.sceneId);
    setContextMenu((m) => ({ ...m, visible: false }));
  };

  return (
    <div
      style={{
        gridArea: "scenestrip",
        height: 80,
        background: "var(--bg-secondary)",
        borderTop: "1px solid var(--border)",
        display: "flex",
        alignItems: "center",
        padding: "0 12px",
        gap: 8,
        position: "relative",
      }}
    >
      {/* Add Scene button */}
      <button
        onClick={handleAddScene}
        style={{
          width: 48,
          height: 48,
          minWidth: 48,
          border: "2px dashed var(--border)",
          borderRadius: 4,
          background: "transparent",
          color: "var(--text-secondary)",
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transition: "border-color 0.15s, color 0.15s",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = "var(--accent)";
          e.currentTarget.style.color = "var(--accent)";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = "var(--border)";
          e.currentTarget.style.color = "var(--text-secondary)";
        }}
        title="Add scene"
      >
        <Plus size={20} />
      </button>

      {/* Scrollable scene thumbnails */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          gap: 8,
          overflowX: "auto",
          overflowY: "hidden",
          paddingTop: 4,
          paddingBottom: 4,
        }}
      >
        {scenes.map((scene, idx) => {
          const isActive = scene.id === activeSceneId;
          const durationSec = (scene.durationInFrames / fps).toFixed(1);
          const hasTransition = scene.transition !== "none" && idx > 0;

          return (
            <React.Fragment key={scene.id}>
              {/* Transition indicator between scenes */}
              {idx > 0 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minWidth: 12,
                  }}
                >
                  {hasTransition ? (
                    <ArrowRightLeft
                      size={10}
                      style={{ color: "var(--accent)", opacity: 0.7 }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 4,
                        height: 4,
                        borderRadius: "50%",
                        background: "var(--border)",
                      }}
                    />
                  )}
                </div>
              )}

              {/* Scene thumbnail */}
              <div
                onClick={() => handleSceneClick(scene.id)}
                onContextMenu={(e) => handleContextMenu(e, scene.id)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  cursor: "pointer",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    width: 60,
                    height: 48,
                    borderRadius: 4,
                    border: isActive
                      ? "2px solid var(--accent)"
                      : "1px solid var(--border)",
                    overflow: "hidden",
                    background: scene.background || "var(--bg-primary)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "border-color 0.15s",
                  }}
                >
                  {scene.thumbnail ? (
                    <img
                      src={scene.thumbnail}
                      alt={scene.name}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: 9,
                        color: "var(--text-secondary)",
                        opacity: 0.5,
                      }}
                    >
                      {idx + 1}
                    </span>
                  )}
                </div>
                <span
                  style={{
                    fontSize: 10,
                    color: isActive
                      ? "var(--accent)"
                      : "var(--text-secondary)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {durationSec}s
                </span>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Context Menu */}
      {contextMenu.visible && (
        <div
          style={{
            position: "fixed",
            left: contextMenu.x,
            top: contextMenu.y,
            background: "var(--bg-surface)",
            border: "1px solid var(--border)",
            borderRadius: 6,
            padding: 4,
            zIndex: 9999,
            boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
            minWidth: 140,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={handleDuplicate}
            style={{
              width: "100%",
              padding: "8px 12px",
              border: "none",
              borderRadius: 4,
              background: "transparent",
              color: "var(--text-primary)",
              fontSize: 12,
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-tertiary)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Copy size={14} />
            Duplicate Scene
          </button>
          <button
            onClick={handleDelete}
            style={{
              width: "100%",
              padding: "8px 12px",
              border: "none",
              borderRadius: 4,
              background: "transparent",
              color: "var(--danger)",
              fontSize: 12,
              cursor: "pointer",
              textAlign: "left",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-tertiary)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <Trash2 size={14} />
            Delete Scene
          </button>
        </div>
      )}
    </div>
  );
};
