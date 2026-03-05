import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
  minimize: () => ipcRenderer.send("window:minimize"),
  maximize: () => ipcRenderer.send("window:maximize"),
  close: () => ipcRenderer.send("window:close"),
  openFile: (filters: any) => ipcRenderer.invoke("dialog:openFile", filters),
  saveFile: (filters: any, defaultPath?: string) =>
    ipcRenderer.invoke("dialog:saveFile", filters, defaultPath),
  startRender: (config: any) => ipcRenderer.invoke("render:start", config),
  onRenderProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on("render:progress", (_, progress) => callback(progress));
  },
  openExternal: (url: string) => ipcRenderer.send("shell:openExternal", url),
  readFileAsDataUrl: (filePath: string) =>
    ipcRenderer.invoke("file:readAsDataUrl", filePath),
  writeFile: (filePath: string, data: string) =>
    ipcRenderer.invoke("file:writeFile", filePath, data),
  readFile: (filePath: string) =>
    ipcRenderer.invoke("file:readFile", filePath),
  getAppDataPath: () => ipcRenderer.invoke("app:getAppDataPath"),
});
