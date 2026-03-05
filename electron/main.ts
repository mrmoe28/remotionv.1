import { app, BrowserWindow, ipcMain, dialog, shell } from "electron";
import path from "path";
import fs from "fs";

let mainWindow: BrowserWindow | null = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 768,
    frame: false,
    backgroundColor: "#1a1a2e",
    titleBarStyle: "hidden",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  if (process.env.NODE_ENV === "development") {
    mainWindow.loadURL("http://localhost:3000");
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  app.quit();
});

// Window controls IPC
ipcMain.on("window:minimize", () => mainWindow?.minimize());
ipcMain.on("window:maximize", () => {
  if (mainWindow?.isMaximized()) mainWindow.unmaximize();
  else mainWindow?.maximize();
});
ipcMain.on("window:close", () => mainWindow?.close());

// File dialog IPC
ipcMain.handle("dialog:openFile", async (_, filters) => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    filters,
    properties: ["openFile"],
  });
  return result;
});

ipcMain.handle("dialog:saveFile", async (_, filters, defaultPath) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    filters,
    defaultPath,
  });
  return result;
});

ipcMain.on("shell:openExternal", (_, url) => shell.openExternal(url));

// Render IPC
ipcMain.handle("render:start", async (_, config) => {
  try {
    const { renderProject } = require("./renderer");
    await renderProject(config, (progress: number) => {
      mainWindow?.webContents.send("render:progress", progress);
    });
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
});

// File read/write IPC
ipcMain.handle("file:writeFile", async (_, filePath: string, data: string) => {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(filePath, data, "utf-8");
});

ipcMain.handle("file:readFile", async (_, filePath: string) => {
  return fs.readFileSync(filePath, "utf-8");
});

ipcMain.handle("app:getAppDataPath", async () => {
  return app.getPath("appData");
});

// Read a file as a data URL (for image uploads from Electron dialog)
ipcMain.handle("file:readAsDataUrl", async (_, filePath: string) => {
  const data = fs.readFileSync(filePath);
  const ext = path.extname(filePath).slice(1).toLowerCase();
  const mimeMap: Record<string, string> = {
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    svg: "image/svg+xml",
    webp: "image/webp",
    gif: "image/gif",
  };
  const mime = mimeMap[ext] || "image/png";
  return `data:${mime};base64,${data.toString("base64")}`;
});
