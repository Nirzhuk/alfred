import { create } from "zustand";

/** Decorative canvas motion. Each one is a separate user preference. */
export type CanvasEffect =
  | "stepWave"
  | "failWave"
  | "edgePulse"
  | "pointerLean"
  | "runningGlow";

export const CANVAS_EFFECTS: { id: CanvasEffect; label: string; description: string }[] = [
  {
    id: "stepWave",
    label: "Wave when a step finishes",
    description: "A ring of dots spreads out from the step that just finished.",
  },
  {
    id: "failWave",
    label: "Red wave when a step fails",
    description: "Shows where a run stopped.",
  },
  {
    id: "edgePulse",
    label: "Pulse along connections",
    description: "A dot travels down the connection into the step that starts next.",
  },
  {
    id: "runningGlow",
    label: "Glow around running steps",
    description: "The grid lights up around whatever step is working right now.",
  },
  {
    id: "pointerLean",
    label: "Dots follow the pointer",
    description: "The grid leans away from the pointer as you move over the canvas.",
  },
];

type Effects = Record<CanvasEffect, boolean>;

const KEY = "alfred:canvas-effects";
const DEFAULTS: Effects = {
  stepWave: true,
  failWave: true,
  edgePulse: true,
  pointerLean: true,
  runningGlow: true,
};

export function readCanvasEffects(): Effects {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    const out = { ...DEFAULTS };
    for (const id of Object.keys(DEFAULTS) as CanvasEffect[]) {
      if (typeof saved?.[id] === "boolean") out[id] = saved[id];
    }
    return out;
  } catch {
    return { ...DEFAULTS };
  }
}

type State = {
  effects: Effects;
  setEffect: (id: CanvasEffect, on: boolean) => void;
};

export const useCanvasEffectsStore = create<State>((set, get) => ({
  effects: readCanvasEffects(),
  setEffect: (id, on) => {
    const effects = { ...get().effects, [id]: on };
    try {
      localStorage.setItem(KEY, JSON.stringify(effects));
    } catch {
      /* ignore — the choice still applies for this session */
    }
    set({ effects });
  },
}));
