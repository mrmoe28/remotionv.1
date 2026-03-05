import { ExportPreset } from "../types";

export const EXPORT_PRESETS: ExportPreset[] = [
  {
    name: "Instagram Reel",
    width: 1080,
    height: 1920,
    fps: 30,
    maxDuration: 2700,
  },
  {
    name: "TikTok",
    width: 1080,
    height: 1920,
    fps: 30,
    maxDuration: 1800,
  },
  {
    name: "YouTube Short",
    width: 1080,
    height: 1920,
    fps: 30,
    maxDuration: 1800,
  },
  {
    name: "Facebook Story",
    width: 1080,
    height: 1920,
    fps: 30,
    maxDuration: 600,
  },
  { name: "YouTube Landscape", width: 1920, height: 1080, fps: 30 },
  {
    name: "Square Post",
    width: 1080,
    height: 1080,
    fps: 30,
    maxDuration: 1800,
  },
];
