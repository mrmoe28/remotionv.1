import React, { useState, useRef, useCallback } from "react";
import {
  Music,
  Play,
  Square,
  Plus,
  X,
  Upload,
  Trash2,
  ChevronDown,
  ChevronRight,
  Volume2,
} from "lucide-react";
import { audioManager } from "../../lib/audioManager";
import {
  SFX_LIBRARY,
  SFXItem,
  getSFXUrl,
} from "../../lib/sfxLibrary";
import { useProjectStore } from "../../store/projectStore";

const PANEL_WIDTH = 208;

type TabId = "library" | "uploads";
type CategoryId = SFXItem["category"];

const CATEGORY_LABELS: Record<CategoryId, string> = {
  transitions: "Transitions",
  impacts: "Impacts",
  ambient: "Ambient",
  ui: "UI",
};

interface UploadedAudio {
  id: string;
  name: string;
  dataUrl: string;
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const AudioPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabId>("library");
  const [collapsedCategories, setCollapsedCategories] = useState<
    Set<CategoryId>
  >(new Set());
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [uploadedAudios, setUploadedAudios] = useState<UploadedAudio[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Background music state from store
  const backgroundMusic = useProjectStore((s) => s.project.backgroundMusic);
  const setBackgroundMusic = useProjectStore((s) => s.setBackgroundMusic);
  const activeSceneId = useProjectStore((s) => s.activeSceneId);
  const addAudioToScene = useProjectStore((s) => s.addAudioToScene);

  const [bgVolume, setBgVolume] = useState(
    backgroundMusic ? Math.round(backgroundMusic.volume * 100) : 70
  );
  const [bgLoop, setBgLoop] = useState(backgroundMusic?.loop ?? true);

  const toggleCategory = useCallback((cat: CategoryId) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(cat)) next.delete(cat);
      else next.add(cat);
      return next;
    });
  }, []);

  const handlePreview = useCallback(
    (id: string) => {
      if (playingId === id) {
        audioManager.stopAll();
        setPlayingId(null);
      } else {
        const url = getSFXUrl(id);
        audioManager.preview(url);
        setPlayingId(id);
        // Auto-clear playing state after a reasonable time
        setTimeout(() => setPlayingId(null), 1000);
      }
    },
    [playingId]
  );

  const handleAddSFX = useCallback(
    (item: SFXItem) => {
      if (!activeSceneId) return;
      addAudioToScene(activeSceneId, {
        id: crypto.randomUUID(),
        name: item.name,
        src: getSFXUrl(item.id),
        type: "sfx",
        volume: 1,
        offset: 0,
        loop: false,
      });
    },
    [activeSceneId, addAudioToScene]
  );

  const handleBgMusicUpload = useCallback(async () => {
    if (window.electronAPI?.openFile) {
      const result = await window.electronAPI.openFile([
        {
          name: "Audio",
          extensions: ["mp3", "wav", "ogg", "m4a"],
        },
      ]);
      if (result && !result.canceled && result.filePaths?.length > 0) {
        const filePath = result.filePaths[0];
        if (window.electronAPI.readFileAsDataUrl) {
          const dataUrl = await window.electronAPI.readFileAsDataUrl(filePath);
          const fileName = filePath.split(/[\\/]/).pop() || "Background Music";
          setBackgroundMusic({
            id: crypto.randomUUID(),
            name: fileName,
            src: dataUrl,
            type: "music",
            volume: bgVolume / 100,
            offset: 0,
            loop: bgLoop,
          });
        }
      }
      return;
    }
    // Browser fallback - use file input
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "audio/mp3,audio/wav,audio/ogg,audio/m4a,audio/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      setBackgroundMusic({
        id: crypto.randomUUID(),
        name: file.name,
        src: dataUrl,
        type: "music",
        volume: bgVolume / 100,
        offset: 0,
        loop: bgLoop,
      });
    };
    input.click();
  }, [bgVolume, bgLoop, setBackgroundMusic]);

  const handleBgVolumeChange = useCallback(
    (val: number) => {
      setBgVolume(val);
      if (backgroundMusic) {
        setBackgroundMusic({ ...backgroundMusic, volume: val / 100 });
      }
    },
    [backgroundMusic, setBackgroundMusic]
  );

  const handleBgLoopToggle = useCallback(() => {
    const newLoop = !bgLoop;
    setBgLoop(newLoop);
    if (backgroundMusic) {
      setBackgroundMusic({ ...backgroundMusic, loop: newLoop });
    }
  }, [bgLoop, backgroundMusic, setBackgroundMusic]);

  const handleRemoveBgMusic = useCallback(() => {
    audioManager.stopAll();
    setBackgroundMusic(null);
  }, [setBackgroundMusic]);

  // Uploaded audio handlers
  const handleAudioUpload = useCallback(async () => {
    if (window.electronAPI?.openFile) {
      const result = await window.electronAPI.openFile([
        {
          name: "Audio",
          extensions: ["mp3", "wav", "ogg", "m4a"],
        },
      ]);
      if (result && !result.canceled && result.filePaths?.length > 0) {
        const filePath = result.filePaths[0];
        if (window.electronAPI.readFileAsDataUrl) {
          const dataUrl = await window.electronAPI.readFileAsDataUrl(filePath);
          const fileName = filePath.split(/[\\/]/).pop() || "Audio";
          setUploadedAudios((prev) => [
            ...prev,
            { id: crypto.randomUUID(), name: fileName, dataUrl },
          ]);
        }
      }
      return;
    }
    fileInputRef.current?.click();
  }, []);

  const handleFileInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await readFileAsDataUrl(files[i]);
        setUploadedAudios((prev) => [
          ...prev,
          { id: crypto.randomUUID(), name: files[i].name, dataUrl },
        ]);
      }
      e.target.value = "";
    },
    []
  );

  const handleFileDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files).filter(
      (f) =>
        f.type.startsWith("audio/") ||
        /\.(mp3|wav|ogg|m4a)$/i.test(f.name)
    );
    for (const file of files) {
      const dataUrl = await readFileAsDataUrl(file);
      setUploadedAudios((prev) => [
        ...prev,
        { id: crypto.randomUUID(), name: file.name, dataUrl },
      ]);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handlePreviewUpload = useCallback(
    (uploaded: UploadedAudio) => {
      if (playingId === uploaded.id) {
        audioManager.stopAll();
        setPlayingId(null);
      } else {
        audioManager.preview(uploaded.dataUrl);
        setPlayingId(uploaded.id);
        setTimeout(() => setPlayingId(null), 3000);
      }
    },
    [playingId]
  );

  const handleAddUpload = useCallback(
    (uploaded: UploadedAudio) => {
      if (!activeSceneId) return;
      addAudioToScene(activeSceneId, {
        id: crypto.randomUUID(),
        name: uploaded.name,
        src: uploaded.dataUrl,
        type: "sfx",
        volume: 1,
        offset: 0,
        loop: false,
      });
    },
    [activeSceneId, addAudioToScene]
  );

  const handleDeleteUpload = useCallback((id: string) => {
    setUploadedAudios((prev) => prev.filter((a) => a.id !== id));
  }, []);

  // Group SFX by category
  const grouped = SFX_LIBRARY.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<CategoryId, SFXItem[]>
  );

  return (
    <div
      style={{
        width: PANEL_WIDTH,
        padding: 12,
        overflowY: "auto",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
      }}
    >
      {/* Background Music Section */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            color: "var(--text-secondary)",
            textTransform: "uppercase",
            letterSpacing: 0.5,
          }}
        >
          Background Music
        </span>

        {!backgroundMusic ? (
          <button
            onClick={handleBgMusicUpload}
            style={{
              width: "100%",
              padding: "10px 12px",
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              fontSize: 12,
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "border-color 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          >
            <Music size={14} />
            Add Music
          </button>
        ) : (
          <div
            style={{
              padding: 10,
              background: "var(--bg-surface)",
              borderRadius: 6,
              border: "1px solid var(--border)",
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <span
                style={{
                  fontSize: 11,
                  color: "var(--text-primary)",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  flex: 1,
                  marginRight: 8,
                }}
                title={backgroundMusic.name}
              >
                {backgroundMusic.name}
              </span>
              <button
                onClick={handleRemoveBgMusic}
                style={{
                  width: 20,
                  height: 20,
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                  background: "transparent",
                  color: "var(--text-secondary)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
                title="Remove"
                onMouseEnter={(e) =>
                  (e.currentTarget.style.color = "#ef4444")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.color = "var(--text-secondary)")
                }
              >
                <X size={12} />
              </button>
            </div>

            {/* Volume slider */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Volume2 size={12} style={{ color: "var(--text-secondary)", flexShrink: 0 }} />
              <input
                type="range"
                min={0}
                max={100}
                value={bgVolume}
                onChange={(e) =>
                  handleBgVolumeChange(Number(e.target.value))
                }
                style={{ flex: 1, accentColor: "var(--accent)", height: 4 }}
              />
              <span
                style={{
                  fontSize: 10,
                  color: "var(--text-secondary)",
                  minWidth: 24,
                  textAlign: "right",
                }}
              >
                {bgVolume}
              </span>
            </div>

            {/* Loop toggle */}
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 11,
                color: "var(--text-secondary)",
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={bgLoop}
                onChange={handleBgLoopToggle}
                style={{ accentColor: "var(--accent)" }}
              />
              Loop
            </label>
          </div>
        )}
      </div>

      {/* Divider */}
      <div
        style={{ height: 1, background: "var(--border)", flexShrink: 0 }}
      />

      {/* Tabs */}
      <div style={{ display: "flex", gap: 0 }}>
        {(["library", "uploads"] as TabId[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              flex: 1,
              padding: "6px 0",
              border: "none",
              borderBottom:
                activeTab === tab
                  ? "2px solid var(--accent)"
                  : "2px solid transparent",
              background: "transparent",
              color:
                activeTab === tab
                  ? "var(--text-primary)"
                  : "var(--text-secondary)",
              fontSize: 12,
              fontWeight: activeTab === tab ? 600 : 400,
              cursor: "pointer",
              textTransform: "capitalize",
              transition: "color 0.15s, border-color 0.15s",
            }}
          >
            {tab === "library" ? "Library" : "Uploads"}
          </button>
        ))}
      </div>

      {/* Tab content */}
      {activeTab === "library" && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: 4 }}
        >
          {(Object.keys(CATEGORY_LABELS) as CategoryId[]).map((cat) => {
            const items = grouped[cat] || [];
            const isCollapsed = collapsedCategories.has(cat);
            return (
              <div key={cat}>
                {/* Category header */}
                <button
                  onClick={() => toggleCategory(cat)}
                  style={{
                    width: "100%",
                    padding: "6px 4px",
                    border: "none",
                    borderRadius: 4,
                    background: "transparent",
                    color: "var(--text-secondary)",
                    fontSize: 11,
                    fontWeight: 600,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background =
                      "var(--bg-surface)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  {isCollapsed ? (
                    <ChevronRight size={12} />
                  ) : (
                    <ChevronDown size={12} />
                  )}
                  {CATEGORY_LABELS[cat]}
                </button>

                {/* Items */}
                {!isCollapsed && (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: 2,
                      paddingLeft: 4,
                    }}
                  >
                    {items.map((item) => (
                      <div
                        key={item.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 4,
                          padding: "4px 4px",
                          borderRadius: 4,
                          background: "transparent",
                          transition: "background 0.1s",
                        }}
                        onMouseEnter={(e) =>
                          (e.currentTarget.style.background =
                            "var(--bg-surface)")
                        }
                        onMouseLeave={(e) =>
                          (e.currentTarget.style.background =
                            "transparent")
                        }
                      >
                        <span
                          style={{
                            flex: 1,
                            fontSize: 12,
                            color: "var(--text-primary)",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.name}
                        </span>

                        {/* Preview button */}
                        <button
                          onClick={() => handlePreview(item.id)}
                          title="Preview"
                          style={{
                            width: 22,
                            height: 22,
                            border: "none",
                            borderRadius: 4,
                            cursor: "pointer",
                            background: "transparent",
                            color:
                              playingId === item.id
                                ? "var(--accent)"
                                : "var(--text-secondary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            transition: "color 0.1s",
                          }}
                        >
                          {playingId === item.id ? (
                            <Square size={10} />
                          ) : (
                            <Play size={10} />
                          )}
                        </button>

                        {/* Add button */}
                        <button
                          onClick={() => handleAddSFX(item)}
                          title="Add to scene"
                          style={{
                            width: 22,
                            height: 22,
                            border: "none",
                            borderRadius: 4,
                            cursor: "pointer",
                            background: "transparent",
                            color: "var(--text-secondary)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                            transition: "color 0.1s",
                          }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.color =
                              "var(--accent)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.color =
                              "var(--text-secondary)")
                          }
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "uploads" && (
        <div
          style={{ display: "flex", flexDirection: "column", gap: 8 }}
        >
          {/* Drop zone */}
          <div
            onDrop={handleFileDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            style={{
              width: "100%",
              height: 80,
              border: `2px dashed ${isDragging ? "var(--accent)" : "var(--border)"}`,
              borderRadius: 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              background: isDragging
                ? "rgba(245, 158, 11, 0.05)"
                : "transparent",
              transition: "border-color 0.15s, background 0.15s",
              cursor: "default",
            }}
          >
            <Upload
              size={20}
              style={{
                color: isDragging
                  ? "var(--accent)"
                  : "var(--text-secondary)",
              }}
            />
            <span
              style={{ fontSize: 11, color: "var(--text-secondary)" }}
            >
              Drop audio here
            </span>
          </div>

          <button
            onClick={handleAudioUpload}
            style={{
              width: "100%",
              padding: "8px 12px",
              border: "1px solid var(--border)",
              borderRadius: 6,
              cursor: "pointer",
              background: "var(--bg-surface)",
              color: "var(--text-primary)",
              fontSize: 12,
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              transition: "border-color 0.15s",
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.borderColor = "var(--accent)")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.borderColor = "var(--border)")
            }
          >
            <Upload size={14} />
            Upload Audio
          </button>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/mp3,audio/wav,audio/ogg,audio/m4a,audio/*"
            style={{ display: "none" }}
            onChange={handleFileInputChange}
          />

          {/* Uploaded list */}
          {uploadedAudios.length === 0 ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px 12px",
                gap: 6,
              }}
            >
              <Music
                size={24}
                style={{
                  color: "var(--text-secondary)",
                  opacity: 0.5,
                }}
              />
              <span
                style={{
                  fontSize: 12,
                  color: "var(--text-secondary)",
                  opacity: 0.7,
                }}
              >
                No audio uploaded
              </span>
            </div>
          ) : (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
              }}
            >
              {uploadedAudios.map((audio) => (
                <div
                  key={audio.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                    padding: "4px 4px",
                    borderRadius: 4,
                    background: "transparent",
                    transition: "background 0.1s",
                  }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background =
                      "var(--bg-surface)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background =
                      "transparent")
                  }
                >
                  <span
                    style={{
                      flex: 1,
                      fontSize: 11,
                      color: "var(--text-primary)",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                    title={audio.name}
                  >
                    {audio.name}
                  </span>

                  {/* Preview */}
                  <button
                    onClick={() => handlePreviewUpload(audio)}
                    title="Preview"
                    style={{
                      width: 22,
                      height: 22,
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                      background: "transparent",
                      color:
                        playingId === audio.id
                          ? "var(--accent)"
                          : "var(--text-secondary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {playingId === audio.id ? (
                      <Square size={10} />
                    ) : (
                      <Play size={10} />
                    )}
                  </button>

                  {/* Add to scene */}
                  <button
                    onClick={() => handleAddUpload(audio)}
                    title="Add to scene"
                    style={{
                      width: 22,
                      height: 22,
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                      background: "transparent",
                      color: "var(--text-secondary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color =
                        "var(--accent)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color =
                        "var(--text-secondary)")
                    }
                  >
                    <Plus size={12} />
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteUpload(audio.id)}
                    title="Remove"
                    style={{
                      width: 22,
                      height: 22,
                      border: "none",
                      borderRadius: 4,
                      cursor: "pointer",
                      background: "transparent",
                      color: "var(--text-secondary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.color = "#ef4444")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.color =
                        "var(--text-secondary)")
                    }
                  >
                    <Trash2 size={10} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
