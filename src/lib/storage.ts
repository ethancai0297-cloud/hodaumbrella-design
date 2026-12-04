import { DesignProject } from "@/types/design";

const KEY = "urs:projects";

const withDefaults = (p: DesignProject): DesignProject => ({
  hasPouch: false,
  pouchArtwork: [],
  pouchView: "spread",
  panelColors: {},
  capColor: "#111111",
  hasDoubleLayer: false,
  doubleLayerStyle: "vented",
  innerLayer: { fabricColor: "#f5f6f8", panelColors: {}, artworkItems: [] },
  ...p,
});

export const loadProjects = (): DesignProject[] => {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as DesignProject[]).map(withDefaults) : [];
  } catch {
    return [];
  }
};

export const saveProject = (project: DesignProject) => {
  const all = loadProjects();
  const idx = all.findIndex((p) => p.id === project.id);
  const next = { ...project, updatedAt: Date.now() };
  if (idx >= 0) all[idx] = next;
  else all.push(next);
  localStorage.setItem(KEY, JSON.stringify(all));
};

export const deleteProject = (id: string) => {
  const all = loadProjects().filter((p) => p.id !== id);
  localStorage.setItem(KEY, JSON.stringify(all));
};

export const getProject = (id: string) =>
  loadProjects().find((p) => p.id === id);

const LAST_KEY = "urs:lastProject";

/** Remember which project was edited last, so the user can get back to it. */
export const setLastProject = (id: string) => {
  try {
    localStorage.setItem(LAST_KEY, id);
  } catch {
    /* storage unavailable */
  }
};

export const getLastProject = (): DesignProject | undefined => {
  try {
    const id = localStorage.getItem(LAST_KEY);
    return id ? getProject(id) : undefined;
  } catch {
    return undefined;
  }
};
