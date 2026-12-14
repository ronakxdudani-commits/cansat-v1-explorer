import type { Vec3 } from "./types.ts";

/** Scene units are metres. Every CanSat number is stored in millimetres. */
export const MM_TO_M = 0.001;

export function mm(valueMm: number): number {
  return valueMm * MM_TO_M;
}

export function mmVec(valueMm: Vec3): Vec3 {
  return [valueMm[0] * MM_TO_M, valueMm[1] * MM_TO_M, valueMm[2] * MM_TO_M];
}
