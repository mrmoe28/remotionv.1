import React, { useState, useRef, useCallback } from "react";
import { Upload, ImageIcon } from "lucide-react";
import { fabricCanvas } from "../../lib/canvasContext";
import { addImageToCanvas } from "../../lib/fabricBridge";
import { toast } from "../Toast";

const PANEL_WIDTH = 208;

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const ImagesPanel: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [projectImages, setProjectImages] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageAdd = useCallback(
    async (dataUrl: string) => {
      if (!fabricCanvas) {
        toast.error("Canvas not ready");
        return;
      }
      try {
        await addImageToCanvas(fabricCanvas, dataUrl);
        setProjectImages((prev) => [...prev, dataUrl]);
        toast.success("Image added");
      } catch (err) {
        toast.error("Failed to add image: " + (err instanceof Error ? err.message : String(err)));
      }
    },
    []
  );

  const handleFileDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files).filter((f) =>
        f.type.startsWith("image/")
      );
      for (const file of files) {
        const dataUrl = await readFileAsDataUrl(file);
        await handleImageAdd(dataUrl);
      }
    },
    [handleImageAdd]
  );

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

  const handleUploadClick = useCallback(async () => {
    // Try Electron dialog first
    if (window.electronAPI?.openFile) {
      const result = await window.electronAPI.openFile([
        {
          name: "Images",
          extensions: ["png", "jpg", "jpeg", "svg", "webp", "gif"],
        },
      ]);
      if (result && !result.canceled && result.filePaths?.length > 0) {
        const filePath = result.filePaths[0];
        if (window.electronAPI.readFileAsDataUrl) {
          const dataUrl = await window.electronAPI.readFileAsDataUrl(filePath);
          await handleImageAdd(dataUrl);
        }
      }
      return;
    }

    // Fallback: use hidden file input for browser context
    fileInputRef.current?.click();
  }, [handleImageAdd]);

  const handleFileInputChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;
      for (let i = 0; i < files.length; i++) {
        const dataUrl = await readFileAsDataUrl(files[i]);
        await handleImageAdd(dataUrl);
      }
      // Reset so same file can be selected again
      e.target.value = "";
    },
    [handleImageAdd]
  );

  const handleThumbnailClick = useCallback(
    async (dataUrl: string) => {
      if (!fabricCanvas) return;
      await addImageToCanvas(fabricCanvas, dataUrl);
    },
    []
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
      {/* Upload zone */}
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
          Upload
        </span>

        <div
          onDrop={handleFileDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          style={{
            width: "100%",
            height: 120,
            border: `2px dashed ${isDragging ? "var(--accent)" : "var(--border)"}`,
            borderRadius: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            background: isDragging ? "rgba(245, 158, 11, 0.05)" : "transparent",
            transition: "border-color 0.15s, background 0.15s",
            cursor: "default",
          }}
        >
          <Upload
            size={24}
            style={{
              color: isDragging ? "var(--accent)" : "var(--text-secondary)",
            }}
          />
          <span
            style={{
              fontSize: 12,
              color: "var(--text-secondary)",
            }}
          >
            Drop image here
          </span>
        </div>

        <button
          onClick={handleUploadClick}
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
          Upload Image
        </button>

        {/* Hidden file input for browser fallback */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/svg+xml,image/webp,image/gif"
          style={{ display: "none" }}
          onChange={handleFileInputChange}
        />
      </div>

      {/* Project images */}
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
          Project Images
        </span>

        {projectImages.length === 0 ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              padding: "24px 12px",
              gap: 8,
            }}
          >
            <ImageIcon size={28} style={{ color: "var(--text-secondary)", opacity: 0.5 }} />
            <span
              style={{
                fontSize: 12,
                color: "var(--text-secondary)",
                opacity: 0.7,
              }}
            >
              No images yet
            </span>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: 6,
            }}
          >
            {projectImages.map((dataUrl, idx) => (
              <button
                key={idx}
                onClick={() => handleThumbnailClick(dataUrl)}
                title="Add to canvas"
                style={{
                  width: "100%",
                  aspectRatio: "1",
                  border: "1px solid var(--border)",
                  borderRadius: 4,
                  cursor: "pointer",
                  background: "var(--bg-surface)",
                  padding: 2,
                  overflow: "hidden",
                  transition: "border-color 0.15s",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = "var(--accent)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = "var(--border)")
                }
              >
                <img
                  src={dataUrl}
                  alt={`Project image ${idx + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    borderRadius: 2,
                  }}
                />
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
