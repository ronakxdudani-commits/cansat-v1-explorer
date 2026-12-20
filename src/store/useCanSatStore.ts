import { create } from "zustand";
import { noteDecision, type DecisionEntry } from "../cansat/decisionLog.ts";
import { evaluateDesign, ZERO_OVERRIDES, type DesignOverrides } from "../cansat/designFeedback.ts";
import type { DoorVisual, RoverVisual } from "../cansat/missionMachine.ts";
import {
  DROP_HEIGHT_DEFAULT_M,
  DROP_HEIGHT_MAX_M,
  DROP_HEIGHT_MIN_M,
} from "../cansat/simulationConfig.ts";
import type { CutawayPlane, LayerId, MechanismId, SequenceStep, ViewMode } from "../cansat/types.ts";

export type SimStatus = "idle" | "running" | "paused";

export type Telemetry = {
  altitudeM: number;
  verticalSpeed: number;
  peakG: number;
  crushEstimateG: number;
  door: DoorVisual;
  rover: RoverVisual;
  boltEngaged: boolean;
  /** engaged/clear, locked/released, or tied/parted. */
  latch: string;
  failShut: boolean;
};

const MECHANISM_PART: Record<MechanismId, string> = {
  M1: "latch-bolt",
  M2: "hook-pivot",
  M3: "burn-tie",
};

const MECHANISM_CHANGE: Record<MechanismId, string> = {
  M1: "Latch set to M1 spring-biased sliding bolt",
  M2: "Latch set to M2 over-centre hook",
  M3: "Latch set to M3 burn-wire tie (conditional, RS-11)",
};

function clockNow(): string {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function flagText(violations: string[], extra: string[] = []): string {
  const lines = [...violations, ...extra];
  return lines.length > 0 ? lines.join("; ") : "No rule flag";
}

function describeOverride(key: keyof DesignOverrides, overrides: DesignOverrides, crushMm: number): string {
  if (key === "crushDeltaMm") return `Crush thickness set to ${crushMm.toFixed(1)} mm`;
  if (key === "comOffsetMm") return `CoM offset set to ${overrides.comOffsetMm.toFixed(0)} mm`;
  return `Door clearance set to ${overrides.doorClearanceMm.toFixed(1)} mm`;
}

function freshTelemetry(height: number): Telemetry {
  return {
    altitudeM: height,
    verticalSpeed: 0,
    peakG: 0,
    crushEstimateG: 0,
    door: "closed",
    rover: "stowed",
    boltEngaged: true,
    latch: "engaged",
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
  mechanism: MechanismId;
  resetEpoch: number;
  telemetry: Telemetry;
  designOverrides: DesignOverrides;
  decisions: DecisionEntry[];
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
  setMechanism: (mechanism: MechanismId) => void;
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
  mechanism: "M1",
  resetEpoch: 0,
  telemetry: freshTelemetry(DROP_HEIGHT_DEFAULT_M),
  designOverrides: ZERO_OVERRIDES,
  decisions: [],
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
  setMechanism: (mechanism) => {
    const current = get();
    if (current.mechanism === mechanism) return;
    if (current.currentSequenceStep !== "PAD" || current.simStatus !== "idle") return;
    const report = evaluateDesign(current.designOverrides);
    const extra = mechanism === "M3" ? ["RS-11: conditional, needs PEU approval"] : [];
    const decisions = noteDecision(current.decisions, {
      key: "mechanism",
      atMs: Date.now(),
      clock: clockNow(),
      step: current.currentSequenceStep,
      change: MECHANISM_CHANGE[mechanism],
      comRadiusMm: report.comRadiusMm,
      budgetGrams: report.budgetGrams,
      flags: flagText(report.violations, extra),
    });
    const partId = MECHANISM_PART[mechanism];
    set({
      mechanism,
      selectedPart: partId,
      resetEpoch: current.resetEpoch + 1,
      currentSequenceStep: "PAD",
      simStatus: "idle",
      telemetry: freshTelemetry(current.dropHeightM),
      decisions,
    });
    // A HUD click is also a miss on the canvas, which clears the selection.
    queueMicrotask(() => {
      if (get().mechanism === mechanism) set({ selectedPart: partId });
    });
  },
  setDesignOverride: (key, value) => {
    const limits: Record<keyof DesignOverrides, [number, number]> = {
      crushDeltaMm: [-4, 8],
      comOffsetMm: [-20, 20],
      doorClearanceMm: [-2, 2],
    };
    const [min, max] = limits[key];
    const clamped = Math.min(max, Math.max(min, value));
    const current = get();
    if (current.designOverrides[key] === clamped) return;
    const designOverrides = { ...current.designOverrides, [key]: clamped };
    const report = evaluateDesign(designOverrides);
    const extra =
      key === "doorClearanceMm" ? report.notes.filter((line) => line.toLowerCase().includes("clearance")) : [];
    const decisions = noteDecision(current.decisions, {
      key,
      atMs: Date.now(),
      clock: clockNow(),
      step: current.currentSequenceStep,
      change: describeOverride(key, designOverrides, report.crushMm),
      comRadiusMm: report.comRadiusMm,
      budgetGrams: report.budgetGrams,
      flags: flagText(report.violations, extra),
    });
    set({ designOverrides, decisions });
  },
  toggle: (flag) => set({ [flag]: !get()[flag] }),
}));
