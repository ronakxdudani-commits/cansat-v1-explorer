import { COM_RADIUS_MM, CRUSH_MM, MASS_LIMIT_G } from "./dimensions.ts";
import { estimateCom, MASS_ITEMS, type MassItem } from "./massEstimate.ts";
import type { Vec3 } from "./types.ts";

export type DesignOverrides = {
  crushDeltaMm: number;
  comOffsetMm: number;
  doorClearanceMm: number;
};

export const ZERO_OVERRIDES: DesignOverrides = {
  crushDeltaMm: 0,
  comOffsetMm: 0,
  doorClearanceMm: 0,
};

export type DesignReport = {
  comRadiusMm: number;
  budgetGrams: number;
  crushMm: number;
  violations: string[];
  notes: string[];
};

/** Readout only. Drawn Guide geometry stays put during a fall. */
export function evaluateDesign(overrides: DesignOverrides): DesignReport {
  const crushMm = CRUSH_MM + overrides.crushDeltaMm;
  const items: MassItem[] = MASS_ITEMS.map((item) => {
    if (item.id !== "battery") return item;
    const at: Vec3 = [item.at[0] + overrides.comOffsetMm, item.at[1], item.at[2]];
    return { ...item, at };
  });
  const extraGrams = Math.max(0, overrides.crushDeltaMm) * 1.5;
  if (extraGrams > 0) {
    items.push({
      id: "crush-extra",
      grams: extraGrams,
      at: [0, -70, 0],
      excludedFromBudget: false,
    });
  }
  const com = estimateCom(items);
  const violations: string[] = [];
  const notes: string[] = [];
  if (overrides.crushDeltaMm > 0.05) {
    violations.push("RQ-01: thicker pads would leave the 150×150×200 mm envelope.");
  }
  if (crushMm < 2) {
    violations.push("Crush thickness is too small to brake the fall.");
  }
  if (com.radialMm > COM_RADIUS_MM) {
    violations.push(`RQ-07: estimated CoM is ${com.radialMm.toFixed(1)} mm off the eyebolt axis.`);
  }
  if (com.budgetGrams > MASS_LIMIT_G) {
    violations.push(`RQ-05: placeholder mass is ${com.budgetGrams.toFixed(0)} g excluding the egg.`);
  }
  if (overrides.doorClearanceMm < -0.3) {
    notes.push("Door clearance is tight. The bolt may bind after impact.");
  }
  notes.push("Braking distance uses the crush slider. The drawn pads stay at the Guide size.");
  return {
    comRadiusMm: com.radialMm,
    budgetGrams: com.budgetGrams,
    crushMm,
    violations,
    notes,
  };
}
