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

export type Vec3 = [number, number, number];
