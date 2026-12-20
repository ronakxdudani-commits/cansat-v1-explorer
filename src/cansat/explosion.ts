import type { Vec3 } from "./types.ts";

/**
 * Pedagogical offsets in millimetres at explodedAmount = 1.
 * Applied to the rigid-body group, so parts that share a body stay rigid.
 * The envelope ghost stays put: it is the datum.
 * These are not a deployment.
 */
export const EXPLOSION_MM: Record<string, Vec3> = {
  RB_Envelope: [0, 0, 0],
  RB_Shell: [0, -8, 0],
  RB_Crush_Bottom: [0, -26, 0],
  RB_Crush_Top: [0, 26, 0],
  RB_Crush_PosX: [26, 0, 0],
  RB_Crush_NegX: [-26, 0, 0],
  RB_TopBulkhead: [0, 32, 0],
  RB_BackingPlate: [0, 20, 0],
  RB_Eyebolt: [0, 52, 0],
  RB_TopCrushWasher: [0, 12, 0],
  RB_Door: [0, 0, 58],
  RB_Hinge: [0, -6, 34],
  RB_Latch: [0, 16, 24],
  RB_LatchBolt: [0, 16, 12],
  RB_Hook: [22, 16, 18],
  RB_BurnTie: [-22, 16, 18],
  RB_Rover: [0, -6, 46],
  RB_Battery: [0, -28, 0],
  RB_Mcu: [0, 8, -22],
  RB_Sensors: [-18, 10, -14],
  RB_MasterSwitch: [-22, 0, 0],
};

export function explosionOffset(rigidBodyId: string): Vec3 {
  return EXPLOSION_MM[rigidBodyId] ?? [0, 0, 0];
}
