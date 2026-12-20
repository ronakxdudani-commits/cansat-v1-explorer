/** Product types shared by the store, the layout, and the HUD. */

export const PRODUCT_LAYERS = [
  "Structure",
  "Attachment",
  "Mechanisms",
  "Rover",
  "Electronics",
  "Annotations",
] as const;

export type ProductLayer = (typeof PRODUCT_LAYERS)[number];

export type LayerId = "All" | ProductLayer;

export const SEQUENCE_STEPS = [
  "PAD",
  "ARMED",
  "FREE_FALL",
  "IMPACT",
  "SETTLED",
  "DEPLOY",
  "EXIT",
] as const;

export type SequenceStep = (typeof SEQUENCE_STEPS)[number];

export type CutawayPlane = "+X" | "+Y" | "+Z";

export type ViewMode = "assembly" | "layer";

/** M1 is the default. M3 is conditional under RS-11. */
export const MECHANISMS = ["M1", "M2", "M3"] as const;

export type MechanismId = (typeof MECHANISMS)[number];

export type Vec3 = [number, number, number];
