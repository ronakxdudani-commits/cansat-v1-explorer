import type { Object3D } from "three";

/** Visual groups the shell body drags along. Visibility stays on the group. */
export const SHELL_VISUALS = [
  "RB_Envelope",
  "RB_Shell",
  "RB_Crush_Bottom",
  "RB_Crush_Top",
  "RB_Crush_PosX",
  "RB_Crush_NegX",
  "RB_TopBulkhead",
  "RB_BackingPlate",
  "RB_Eyebolt",
  "RB_TopCrushWasher",
  "RB_Hinge",
  "RB_Latch",
  "RB_MasterSwitch",
  "Layer_Annotations",
] as const;

export const ROVER_VISUALS = ["RB_Rover", "RB_Battery", "RB_Mcu", "RB_Sensors"] as const;

export const visuals = new Map<string, Object3D>();

export function bindVisual(id: string, object: Object3D | null): void {
  if (object) visuals.set(id, object);
  else visuals.delete(id);
}
