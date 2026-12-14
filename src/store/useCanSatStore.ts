import { create } from "zustand";
import { ZERO_OVERRIDES, type DesignOverrides } from "../cansat/designFeedback.ts";
import type { DoorVisual, RoverVisual } from "../cansat/missionMachine.ts";
import {
  DROP_HEIGHT_DEFAULT_M,
  DROP_HEIGHT_MAX_M,
  DROP_HEIGHT_MIN_M,
} from "../cansat/simulationConfig.ts";
import type { CutawayPlane, LayerId, SequenceStep, ViewMode } from "../cansat/types.ts";

export type SimStatus = "idle" | "running" | "paused";

export type Telemetry = {
  altitudeM: number;
  verticalSpeed: number;
  peakG: number;
  crushEstimateG: number;
  door: DoorVisual;
  rover: RoverVisual;
  boltEngaged: boolean;
  failShut: boolean;
};

function freshTelemetry(height: number): Telemetry {
  return {
    altitudeM: height,
    verticalSpeed: 0,
    peakG: 0,
    crushEstimateG: 0,
    door: "closed",
    rover: "stowed",
    boltEngaged: true,
    failShut: false,
  };
}

function clampHeight(height: number): number {
  return Math.min(DROP_HEIGHT_MAX_M, Math.max(DROP_HEIGHT_MIN_M, height));
}

type Flag = "showLabels" | "showLoadPaths" | "showComZone" | "showDimensions" | "wireframe";

type CanSatState = {
  activeLayer: LayerId;
  explodedAmount: number;
  cutawayEnabled: boolean;
  cutawayPlane: CutawayPlane;
  selectedPart: string | null;
  currentSequenceStep: SequenceStep;
  /** False keeps the static explorer. True mounts the Rapier world. */
  simulationMode: boolean;
  simStatus: SimStatus;
  dropHeightM: number;
  powerOn: boolean;
  resetEpoch: number;
  telemetry: Telemetry;
  designOverrides: DesignOverrides;
  viewMode: ViewMode;
  showLabels: boolean;
  showLoadPaths: boolean;
  showComZone: boolean;
  showDimensions: boolean;
  wireframe: boolean;
  selectPart: (id: string | null) => void;
  setActiveLayer: (layer: LayerId) => void;
  setExplodedAmount: (value: number) => void;
  setCutawayEnabled: (enabled: boolean) => void;
  setCutawayPlane: (plane: CutawayPlane) => void;
  setViewMode: (mode: ViewMode) => void;
  setSequenceStep: (step: SequenceStep) => void;
  setSimulationMode: (enabled: boolean) => void;
  startDrop: () => void;
  pauseSim: () => void;
  resumeSim: () => void;
  resetSim: () => void;
  setDropHeight: (height: number) => void;
  setPowerOn: (on: boolean) => void;
  setDesignOverride: (key: keyof DesignOverrides, value: number) => void;
  toggle: (flag: Flag) => void;
};

export const useCanSatStore = create<CanSatState>((set, get) => ({
  activeLayer: "All",
  explodedAmount: 0,
  cutawayEnabled: false,
  cutawayPlane: "+X",
  selectedPart: null,
  currentSequenceStep: "PAD",
  simulationMode: false,
  simStatus: "idle",
  dropHeightM: DROP_HEIGHT_DEFAULT_M,
  powerOn: true,
  resetEpoch: 0,
  telemetry: freshTelemetry(DROP_HEIGHT_DEFAULT_M),
  designOverrides: ZERO_OVERRIDES,
  viewMode: "assembly",
  showLabels: true,
  showLoadPaths: true,
  showComZone: true,
  showDimensions: true,
  wireframe: false,
  selectPart: (id) => set({ selectedPart: id }),
  setActiveLayer: (layer) => set({ activeLayer: layer }),
  setExplodedAmount: (value) => set({ explodedAmount: Math.min(1, Math.max(0, value)) }),
  setCutawayEnabled: (enabled) => set({ cutawayEnabled: enabled }),
  setCutawayPlane: (plane) => set({ cutawayPlane: plane }),
  setViewMode: (mode) => {
    const activeLayer = get().activeLayer;
    set({
      viewMode: mode,
      activeLayer: mode === "assembly" ? "All" : activeLayer === "All" ? "Structure" : activeLayer,
    });
  },
  setSequenceStep: (step) => set({ currentSequenceStep: step }),
  setSimulationMode: (enabled) => {
    const current = get();
    if (enabled) {
      set({
        simulationMode: true,
        explodedAmount: 0,
        currentSequenceStep: "PAD",
        simStatus: "idle",
        resetEpoch: current.resetEpoch + 1,
        telemetry: freshTelemetry(current.dropHeightM),
      });
      return;
    }
    set({
      simulationMode: false,
      currentSequenceStep: "PAD",
      simStatus: "idle",
      telemetry: freshTelemetry(current.dropHeightM),
    });
  },
  startDrop: () => {
    const current = get();
    if (!current.simulationMode || current.currentSequenceStep !== "PAD" || current.simStatus === "running") return;
    set({ simStatus: "running", currentSequenceStep: "ARMED" });
  },
  pauseSim: () => {
    const current = get();
    if (!current.simulationMode || current.simStatus !== "running") return;
    set({ simStatus: "paused" });
  },
  resumeSim: () => {
    const current = get();
    if (!current.simulationMode || current.simStatus !== "paused") return;
    set({ simStatus: "running" });
  },
  resetSim: () => {
    const current = get();
    set({
      resetEpoch: current.resetEpoch + 1,
      currentSequenceStep: "PAD",
      simStatus: "idle",
      telemetry: freshTelemetry(current.dropHeightM),
    });
  },
  setDropHeight: (height) => {
    const current = get();
    if (current.currentSequenceStep !== "PAD" || current.simStatus !== "idle") return;
    const dropHeightM = clampHeight(height);
    set({
      dropHeightM,
      resetEpoch: current.resetEpoch + 1,
      telemetry: freshTelemetry(dropHeightM),
    });
  },
  setPowerOn: (powerOn) => set({ powerOn }),
  setDesignOverride: (key, value) => {
    const limits: Record<keyof DesignOverrides, [number, number]> = {
      crushDeltaMm: [-4, 8],
      comOffsetMm: [-20, 20],
      doorClearanceMm: [-2, 2],
    };
    const [min, max] = limits[key];
    const clamped = Math.min(max, Math.max(min, value));
    set({ designOverrides: { ...get().designOverrides, [key]: clamped } });
  },
  toggle: (flag) => set({ [flag]: !get()[flag] }),
}));
