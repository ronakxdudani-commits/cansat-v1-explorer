/**
 * Names a later @react-three/rapier pass can wrap without moving meshes.
 * No physics runtime is created in Version 1.
 *
 * Joints connect rigid-body ids. They do not depend on scene-graph parentage,
 * which is why the layers can stay as sibling groups.
 */

export const RIGID_BODIES = [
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
  "RB_Door",
  "RB_Hinge",
  "RB_Latch",
  "RB_LatchBolt",
  "RB_Hook",
  "RB_BurnTie",
  "RB_Rover",
  "RB_Battery",
  "RB_Mcu",
  "RB_Sensors",
  "RB_MasterSwitch",
] as const;

export type RigidBodyId = (typeof RIGID_BODIES)[number];

export type FutureJoint =
  | { kind: "fixed"; child: RigidBodyId; parent: RigidBodyId }
  | { kind: "revolute"; child: RigidBodyId; parent: RigidBodyId; axis: "X" | "Y"; lockedWhile: "PAD..SETTLED" }
  | { kind: "prismatic"; child: "RB_LatchBolt"; parent: RigidBodyId; axis: "Z"; locked: true };

/**
 * The bolt mesh stays named latch-bolt. Its body is RB_LatchBolt.
 * The guide, spring, and servo stay welded to the shell, so the
 * prismatic parent is RB_Shell rather than a separate latch body.
 */
export const FUTURE_JOINTS: FutureJoint[] = [
  { kind: "fixed", child: "RB_TopBulkhead", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_BackingPlate", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Eyebolt", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_TopCrushWasher", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Crush_Bottom", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Crush_Top", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Crush_PosX", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Crush_NegX", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Hinge", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_MasterSwitch", parent: "RB_Shell" },
  { kind: "fixed", child: "RB_Mcu", parent: "RB_Rover" },
  { kind: "fixed", child: "RB_Sensors", parent: "RB_Rover" },
  { kind: "fixed", child: "RB_Battery", parent: "RB_Rover" },
  { kind: "revolute", child: "RB_Door", parent: "RB_Shell", axis: "X", lockedWhile: "PAD..SETTLED" },
  { kind: "prismatic", child: "RB_LatchBolt", parent: "RB_Shell", axis: "Z", locked: true },
  { kind: "revolute", child: "RB_Hook", parent: "RB_Shell", axis: "Y", lockedWhile: "PAD..SETTLED" },
  { kind: "fixed", child: "RB_BurnTie", parent: "RB_Shell" },
];

/** Drawn, never collided. The envelope is a limit, not a part. */
export const NON_COLLIDERS = [
  "RB_Envelope",
  "CoM_Zone",
  "CoM_Estimate",
  "LoadPaths",
  "DimensionCallouts",
  "PartLabels",
] as const;
