import type { ProjectData } from "../types";
import { useProjectStore } from "../store/projectStore";

const PROJECT_FILTERS = [
  { name: "RemotionV Project", extensions: ["remotionv"] },
];

let currentFilePath: string | null = null;
let autoSaveInterval: ReturnType<typeof setInterval> | null = null;

export function getCurrentFilePath(): string | null {
  return currentFilePath;
}

export async function saveProject(saveAs: boolean = false): Promise<boolean> {
  const projectData = useProjectStore.getState().getProjectJSON();
  const jsonStr = JSON.stringify(projectData, null, 2);

  if (!currentFilePath || saveAs) {
    const result = await window.electronAPI?.saveFile(
      PROJECT_FILTERS,
      `${projectData.name}.remotionv`
    );
    if (result?.canceled || !result?.filePath) return false;
    currentFilePath = result.filePath;
  }

  try {
    await window.electronAPI?.writeFile?.(currentFilePath!, jsonStr);
    return true;
  } catch {
    // Fallback: download as blob in browser context
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectData.name}.remotionv`;
    a.click();
    URL.revokeObjectURL(url);
    return true;
  }
}

export async function loadProject(): Promise<boolean> {
  const result = await window.electronAPI?.openFile(PROJECT_FILTERS);
  if (result?.canceled || !result?.filePaths?.length) return false;

  const filePath = result.filePaths[0];
  try {
    const content = await window.electronAPI?.readFile?.(filePath);
    if (!content) return false;

    const data = JSON.parse(content) as ProjectData;
    if (!data.id || !data.scenes || !Array.isArray(data.scenes)) {
      throw new Error("Invalid project file");
    }

    useProjectStore.getState().loadProject(data);
    currentFilePath = filePath;
    return true;
  } catch {
    return false;
  }
}

export function startAutoSave(): void {
  if (autoSaveInterval) return;
  autoSaveInterval = setInterval(async () => {
    const projectData = useProjectStore.getState().getProjectJSON();
    const jsonStr = JSON.stringify(projectData);
    try {
      const appDataPath = await window.electronAPI?.getAppDataPath?.();
      if (appDataPath) {
        await window.electronAPI?.writeFile?.(
          `${appDataPath}/remotionv/autosave/latest.remotionv`,
          jsonStr
        );
      }
    } catch {
      // Silent fail for auto-save
    }
  }, 60000);
}

export function stopAutoSave(): void {
  if (autoSaveInterval) {
    clearInterval(autoSaveInterval);
    autoSaveInterval = null;
  }
}
