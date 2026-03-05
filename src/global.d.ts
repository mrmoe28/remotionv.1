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
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
