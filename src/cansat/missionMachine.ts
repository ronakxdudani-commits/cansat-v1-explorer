import {
  ARMING_S,
  BOLT_CLEAR_M,
  BOLT_RETRACT_M,
  BURN_S,
  CRUSH_DECEL_CAP_MPS2,
  DOOR_EXIT_RAD,
  EXIT_BLOCK_UP,
  HOOK_OPEN_RAD,
  IMPACT_ALTITUDE_M,
  SETTLE_ALTITUDE_M,
  SETTLE_SPEED_MPS,
  SETTLE_WINDOW_S,
  SETTLED_HOLD_S,
} from "./simulationConfig.ts";
import type { MechanismId, SequenceStep } from "./types.ts";

export type DoorVisual = "closed" | "opening" | "open";
export type RoverVisual = "stowed" | "driving" | "exited" | "blocked";

export type MissionState = {
  step: SequenceStep;
  stepTime: number;
  settleTime: number;
  peakG: number;
  boltClear: boolean;
  roverExited: boolean;
};

export type MissionSample = {
  dt: number;
  altitude: number;
  speed: number;
  verticalSpeed: number;
  groundContact: boolean;
  doorAngle: number;
  /** Metres along the bolt axis. 0 is engaged, negative is retracted. */
  boltTravel: number;
  roverOutside: boolean;
  powerOn: boolean;
  impactG: number;
};

export function initialMission(): MissionState {
  return {
    step: "PAD",
    stepTime: 0,
    settleTime: 0,
    peakG: 0,
    boltClear: false,
    roverExited: false,
  };
}

export function requestDrop(state: MissionState): MissionState {
  if (state.step !== "PAD") return state;
  return { ...state, step: "ARMED", stepTime: 0, settleTime: 0 };
}

/**
 * Release permission. The bolt must also be clear before the door motor runs.
 * False through SETTLED, and false in DEPLOY when power is cut (fail-shut).
 */
export function canOpenDoor(step: SequenceStep, powerOn: boolean): boolean {
  if (step === "EXIT") return true;
  return powerOn && step === "DEPLOY";
}

/** Stop from speedDown (m/s, positive downward) inside the remaining crush distance. */
export function crushDeceleration(speedDown: number, remainingM: number): number {
  if (!(speedDown > 0) || !(remainingM > 0)) return 0;
  return Math.min((speedDown * speedDown) / (2 * remainingM), CRUSH_DECEL_CAP_MPS2);
}

/**
 * Rotation about +X. A point above the hinge at +π/2 moves +Z (out) and −Y (down).
 */
export function pointAfterHingeOpen(y: number, z: number, angle: number): { y: number; z: number } {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return { y: y * c - z * s, z: y * s + z * c };
}

export function doorVisual(angle: number): DoorVisual {
  const open = Math.abs(angle);
  if (open < 0.08) return "closed";
  if (open < DOOR_EXIT_RAD) return "opening";
  return "open";
}

export function roverVisual(step: SequenceStep, exited: boolean, blocked = false): RoverVisual {
  if (exited) return "exited";
  if (blocked) return "blocked";
  if (step === "EXIT") return "driving";
  return "stowed";
}

/**
 * Hook angle about +Y onto the bolt scale the reducer already understands.
 * 0 and the locked (negative) side stay engaged. Past centre toward open becomes clear.
 */
export function hookAsBoltTravel(angleRad: number): number {
  if (angleRad <= 0) return 0;
  const t = Math.min(1, angleRad / HOOK_OPEN_RAD);
  return -t * BOLT_RETRACT_M;
}

/** Burn timer onto the same scale. Incomplete stays engaged. No heat model. */
export function burnAsBoltTravel(elapsedS: number): number {
  if (elapsedS < BURN_S) return 0;
  return -BOLT_RETRACT_M;
}

/** Door axis points strongly upward, so a drive would climb out of the bay. */
export function exitBlockedByOrientation(doorAxisUp: number): boolean {
  return doorAxisUp > EXIT_BLOCK_UP;
}

export function latchWord(mechanism: MechanismId, engaged: boolean): string {
  if (mechanism === "M2") return engaged ? "locked" : "released";
  if (mechanism === "M3") return engaged ? "tied" : "parted";
  return engaged ? "engaged" : "clear";
}

/**
 * Rover body origin for a slide along the shell door axis.
 * `doorAxis` is shell-local +Z expressed in world space. Product +Z points
 * out the door; it is not Three.js object-forward (−Z).
 */
export function roverExitTranslation(
  shell: { x: number; y: number; z: number },
  doorAxis: { x: number; y: number; z: number },
  travelM: number,
): { x: number; y: number; z: number } {
  return {
    x: shell.x + doorAxis.x * travelM,
    y: shell.y + doorAxis.y * travelM,
    z: shell.z + doorAxis.z * travelM,
  };
}

export function stepMission(state: MissionState, sample: MissionSample): MissionState {
  const peakG = Math.max(state.peakG, sample.impactG);
  const boltClear = sample.boltTravel <= -BOLT_CLEAR_M;
  let step = state.step;
  let stepTime = state.stepTime + Math.max(0, sample.dt);
  let settleTime = state.settleTime;
  let roverExited = state.roverExited || sample.roverOutside;
  const settledNow = sample.speed < SETTLE_SPEED_MPS && sample.altitude < SETTLE_ALTITUDE_M;

  switch (state.step) {
    case "PAD":
      stepTime = 0;
      break;
    case "ARMED":
      if (stepTime >= ARMING_S) {
        step = "FREE_FALL";
        stepTime = 0;
      }
      break;
    case "FREE_FALL":
      if (sample.groundContact || (sample.altitude < IMPACT_ALTITUDE_M && sample.verticalSpeed < -2)) {
        step = "IMPACT";
        stepTime = 0;
        settleTime = 0;
      }
      break;
    case "IMPACT":
      settleTime = settledNow ? settleTime + Math.max(0, sample.dt) : 0;
      if (settleTime >= SETTLE_WINDOW_S) {
        step = "SETTLED";
        stepTime = 0;
      }
      break;
    case "SETTLED":
      if (sample.powerOn && stepTime >= SETTLED_HOLD_S) {
        step = "DEPLOY";
        stepTime = 0;
      }
      break;
    case "DEPLOY":
      if (!sample.powerOn && !boltClear) {
        step = "SETTLED";
        stepTime = 0;
        break;
      }
      if (sample.powerOn && boltClear && sample.doorAngle >= DOOR_EXIT_RAD) {
        step = "EXIT";
        stepTime = 0;
      }
      break;
    case "EXIT":
      break;
    default:
      break;
  }

  return { step, stepTime, settleTime, peakG, boltClear, roverExited };
}
