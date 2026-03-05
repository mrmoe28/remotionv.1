interface ElectronAPI {
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  openFile: (filters: any) => Promise<any>;
  saveFile: (filters: any, defaultPath?: string) => Promise<any>;
  startRender: (config: any) => Promise<any>;
  onRenderProgress: (callback: (progress: number) => void) => void;
  openExternal: (url: string) => void;
  readFileAsDataUrl: (filePath: string) => Promise<string>;
  writeFile: (filePath: string, data: string) => Promise<void>;
  readFile: (filePath: string) => Promise<string>;
  getAppDataPath: () => Promise<string>;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
