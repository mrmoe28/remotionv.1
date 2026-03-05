import { create } from "zustand";
import { ProjectData, Scene, CanvasElement, SceneAudio } from "../types";

function generateId(): string {
  return crypto.randomUUID();
}

function createBlankScene(index: number): Scene {
  return {
    id: generateId(),
    name: `Scene ${index}`,
    durationInFrames: 90,
    elements: [],
    background: "#1a1a2e",
    transition: "none",
    transitionDuration: 15,
    audio: [],
  };
}

interface ProjectStore {
  project: ProjectData;
  activeSceneId: string;
  setProjectName: (name: string) => void;
  setProjectDimensions: (width: number, height: number, fps: number) => void;
  loadProject: (data: ProjectData) => void;
  getProjectJSON: () => ProjectData;
  addScene: () => void;
  removeScene: (id: string) => void;
  reorderScenes: (fromIndex: number, toIndex: number) => void;
  setActiveScene: (id: string) => void;
  updateScene: (id: string, updates: Partial<Scene>) => void;
  getActiveScene: () => Scene;
  addElement: (sceneId: string, element: CanvasElement) => void;
  removeElement: (sceneId: string, elementId: string) => void;
  updateElement: (sceneId: string, elementId: string, updates: Partial<CanvasElement>) => void;
  reorderElements: (sceneId: string, fromIndex: number, toIndex: number) => void;
  addAudioToScene: (sceneId: string, audio: SceneAudio) => void;
  removeAudioFromScene: (sceneId: string, audioId: string) => void;
  setBackgroundMusic: (audio: SceneAudio | null) => void;
  history: ProjectData[];
  historyIndex: number;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
}

const defaultScene = createBlankScene(1);

export const useProjectStore = create<ProjectStore>((set, get) => ({
  project: {
    id: generateId(),
    name: "Untitled Project",
    width: 1080,
    height: 1920,
    fps: 30,
    scenes: [defaultScene],
    backgroundMusic: null,
  },
  activeSceneId: defaultScene.id,
  history: [],
  historyIndex: -1,

  setProjectName: (name) =>
    set((s) => ({ project: { ...s.project, name } })),

  setProjectDimensions: (width, height, fps) =>
    set((s) => ({ project: { ...s.project, width, height, fps } })),

  loadProject: (data) =>
    set({ project: data, activeSceneId: data.scenes[0]?.id ?? "" }),

  getProjectJSON: () => get().project,

  addScene: () => {
    get().pushHistory();
    set((s) => {
      const newScene = createBlankScene(s.project.scenes.length + 1);
      return {
        project: { ...s.project, scenes: [...s.project.scenes, newScene] },
        activeSceneId: newScene.id,
      };
    });
  },

  removeScene: (id) => {
    get().pushHistory();
    set((s) => {
      const scenes = s.project.scenes.filter((sc) => sc.id !== id);
      if (scenes.length === 0) scenes.push(createBlankScene(1));
      const activeId = s.activeSceneId === id ? scenes[0].id : s.activeSceneId;
      return { project: { ...s.project, scenes }, activeSceneId: activeId };
    });
  },

  reorderScenes: (fromIndex, toIndex) => {
    get().pushHistory();
    set((s) => {
      const scenes = [...s.project.scenes];
      const [moved] = scenes.splice(fromIndex, 1);
      scenes.splice(toIndex, 0, moved);
      return { project: { ...s.project, scenes } };
    });
  },

  setActiveScene: (id) => set({ activeSceneId: id }),

  updateScene: (id, updates) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === id ? { ...sc, ...updates } : sc
        ),
      },
    }));
  },

  getActiveScene: () => {
    const s = get();
    return s.project.scenes.find((sc) => sc.id === s.activeSceneId) ?? s.project.scenes[0];
  },

  addElement: (sceneId, element) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId ? { ...sc, elements: [...sc.elements, element] } : sc
        ),
      },
    }));
  },

  removeElement: (sceneId, elementId) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? { ...sc, elements: sc.elements.filter((el) => el.id !== elementId) }
            : sc
        ),
      },
    }));
  },

  updateElement: (sceneId, elementId, updates) => {
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? {
                ...sc,
                elements: sc.elements.map((el) =>
                  el.id === elementId ? { ...el, ...updates } : el
                ),
              }
            : sc
        ),
      },
    }));
  },

  reorderElements: (sceneId, fromIndex, toIndex) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) => {
          if (sc.id !== sceneId) return sc;
          const elements = [...sc.elements];
          const [moved] = elements.splice(fromIndex, 1);
          elements.splice(toIndex, 0, moved);
          return { ...sc, elements };
        }),
      },
    }));
  },

  addAudioToScene: (sceneId, audio) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId ? { ...sc, audio: [...sc.audio, audio] } : sc
        ),
      },
    }));
  },

  removeAudioFromScene: (sceneId, audioId) => {
    get().pushHistory();
    set((s) => ({
      project: {
        ...s.project,
        scenes: s.project.scenes.map((sc) =>
          sc.id === sceneId
            ? { ...sc, audio: sc.audio.filter((a) => a.id !== audioId) }
            : sc
        ),
      },
    }));
  },

  setBackgroundMusic: (audio) => {
    get().pushHistory();
    set((s) => ({ project: { ...s.project, backgroundMusic: audio } }));
  },

  pushHistory: () =>
    set((s) => {
      const newHistory = s.history.slice(0, s.historyIndex + 1);
      newHistory.push(structuredClone(s.project));
      if (newHistory.length > 50) newHistory.shift();
      return { history: newHistory, historyIndex: newHistory.length - 1 };
    }),

  undo: () =>
    set((s) => {
      if (s.historyIndex < 0) return s;
      const project = s.history[s.historyIndex];
      return { project, historyIndex: s.historyIndex - 1 };
    }),

  redo: () =>
    set((s) => {
      if (s.historyIndex >= s.history.length - 1) return s;
      const project = s.history[s.historyIndex + 1];
      return { project, historyIndex: s.historyIndex + 1 };
    }),
}));
