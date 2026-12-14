import type { Vec3 } from "./types.ts";

/**
 * Placeholder grams used only to draw an estimated CoM marker.
 * This is not a weighed mass budget and it does not certify RQ-05 or RQ-07.
 * The egg is excluded from the 900 g limit and included in the flight CoM.
 */
export type MassItem = {
  id: string;
  grams: number;
  at: Vec3;
  /** RQ-05: the egg is not part of the 900 g limit. */
  excludedFromBudget: boolean;
};

export const MASS_ITEMS: MassItem[] = [
  { id: "structure", grams: 250, at: [0, -4, -6], excludedFromBudget: false },
  { id: "attachment", grams: 40, at: [0, 68, 0], excludedFromBudget: false },
  { id: "door-and-latch", grams: 36, at: [0, 4, 86], excludedFromBudget: false },
  { id: "rear-panel", grams: 40, at: [0, 2, -98], excludedFromBudget: false },
  { id: "rover", grams: 180, at: [0, -28, 0], excludedFromBudget: false },
  { id: "egg", grams: 60, at: [0, 14, 0], excludedFromBudget: true },
  { id: "battery", grams: 70, at: [0, -47, 0], excludedFromBudget: false },
  { id: "electronics", grams: 35, at: [8, -12, -46], excludedFromBudget: false },
];

export type ComEstimate = {
  at: Vec3;
  radialMm: number;
  budgetGrams: number;
  flightGrams: number;
};

export function estimateCom(items: MassItem[] = MASS_ITEMS): ComEstimate {
  let grams = 0;
  let mx = 0;
  let my = 0;
  let mz = 0;
  let budget = 0;
  for (const item of items) {
    grams += item.grams;
    mx += item.grams * item.at[0];
    my += item.grams * item.at[1];
    mz += item.grams * item.at[2];
    if (!item.excludedFromBudget) budget += item.grams;
  }
  const at: Vec3 = [mx / grams, my / grams, mz / grams];
  return {
    at,
    radialMm: Math.hypot(at[0], at[2]),
    budgetGrams: budget,
    flightGrams: grams,
  };
}
