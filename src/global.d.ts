interface ElectronAPI {
  minimize: () => void;
  maximize: () => void;
  close: () => void;
  openFile: (filters: any) => Promise<string | null>;
  saveFile: (filters: any, defaultPath?: string) => Promise<string | null>;
  startRender: (config: any) => Promise<any>;
  onRenderProgress: (callback: (progress: number) => void) => void;
  openExternal: (url: string) => void;
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
