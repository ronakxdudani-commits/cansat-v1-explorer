/**
 * Geometric invariants for Version 1. Run with: npm run check
 * Does not load Three.js and does not claim a mass-properties certification.
 */
import { noteDecision, type DecisionEntry } from "./decisionLog.ts";
import { COM_RADIUS_MM, DOOR_CLOSED_RAD, EYE, ENVELOPE, HALF, MASS_LIMIT_G, PLATE_MM } from "./dimensions.ts";
import { EXPLOSION_MM } from "./explosion.ts";
import { allAabbs, frame, layout } from "./layout.ts";
import { estimateCom } from "./massEstimate.ts";
import {
  burnAsBoltTravel,
  canOpenDoor,
  crushDeceleration,
  exitBlockedByOrientation,
  hookAsBoltTravel,
  initialMission,
  pointAfterHingeOpen,
  requestDrop,
  roverExitTranslation,
  roverVisual,
  stepMission,
  type MissionSample,
} from "./missionMachine.ts";
import { FUTURE_JOINTS, NON_COLLIDERS, RIGID_BODIES } from "./physicsReady.ts";
import { PARTS } from "./partsCatalog.ts";
import {
  BOLT_CLEAR_M,
  BURN_S,
  DRAG_COEFFICIENT,
  DROP_HEIGHT_DEFAULT_M,
  DROP_HEIGHT_MAX_M,
  DROP_HEIGHT_MIN_M,
  EXIT_BLOCK_UP,
  HOOK_LOCK_RAD,
  HOOK_OPEN_RAD,
  altitudeFromCenterY,
  spawnCenterY,
} from "./simulationConfig.ts";
import type { SequenceStep } from "./types.ts";
import type { Aabb } from "./layout.ts";

const failures: string[] = [];

function check(condition: boolean, message: string): void {
  if (!condition) failures.push(message);
}

function near(a: number, b: number, eps = 0.05): boolean {
  return Math.abs(a - b) <= eps;
}

function overlaps(a: Aabb, b: Aabb, eps = 0.2): boolean {
  return (
    a.min[0] < b.max[0] - eps &&
    a.max[0] > b.min[0] + eps &&
    a.min[1] < b.max[1] - eps &&
    a.max[1] > b.min[1] + eps &&
    a.min[2] < b.max[2] - eps &&
    a.max[2] > b.min[2] + eps
  );
}

const aabbs = allAabbs();

check(ENVELOPE.x === 150 && ENVELOPE.y === 150 && ENVELOPE.z === 200, "RQ-01 envelope is 150 × 150 × 200");
check(EYE.x === 0 && EYE.z === 0, "Eyebolt axis is the envelope centre (75 mm across, 100 mm along)");
check(near(frame.eyeCenter[1], HALF.y + EYE.aboveTopMm), "Eye centre is 12 mm above the top face");
check(EYE.innerRadiusMm === 5, "Nominal eye inner radius is R5");
check(EYE.innerRadiusMm * 2 >= 8 && EYE.innerRadiusMm * 2 <= 20, "Nominal eye ID is inside 8–20 mm");
check(PLATE_MM.x === 40 && PLATE_MM.z === 40, "Backing plate is 40 × 40 mm");
check(COM_RADIUS_MM === 15, "CoM cylinder radius is 15 mm");
check(layout.egg.center[0] === 0 && layout.egg.center[2] === 0, "Egg centre is on the eyebolt axis");
check(layout.battery.center[0] === 0 && layout.battery.center[2] === 0, "Battery centre is on the eyebolt axis");
check(frame.doorClosedRad === DOOR_CLOSED_RAD && DOOR_CLOSED_RAD === 0, "Door hinge angle is closed");
check(frame.hingeAxis === "X", "Door hinge axis is +X");
check(layout.longerons.length === 4, "Four longerons");
check(
  EXPLOSION_MM.RB_Envelope[0] === 0 &&
    EXPLOSION_MM.RB_Envelope[1] === 0 &&
    EXPLOSION_MM.RB_Envelope[2] === 0,
  "Envelope ghost does not explode",
);

for (const id of RIGID_BODIES) {
  const offset = EXPLOSION_MM[id];
  check(offset !== undefined && offset.every((value) => Number.isFinite(value)), `${id} has a finite explode offset`);
}

for (const joint of FUTURE_JOINTS) {
  if (joint.kind === "prismatic") {
    check(joint.child === "RB_LatchBolt", "Prismatic joint body is RB_LatchBolt");
    check(RIGID_BODIES.includes(joint.parent), `${joint.parent} is a rigid body`);
  } else {
    check(RIGID_BODIES.includes(joint.child), `${joint.child} is a rigid body`);
    check(RIGID_BODIES.includes(joint.parent), `${joint.parent} is a rigid body`);
  }
}

check(NON_COLLIDERS.includes("RB_Envelope"), "Envelope is listed as a non-collider");

const ids = PARTS.map((part) => part.id);
check(new Set(ids).size === ids.length, "Catalog ids are unique");

for (const solid of aabbs) {
  const overX = solid.min[0] < -HALF.x - 0.05 || solid.max[0] > HALF.x + 0.05;
  const overZ = solid.min[2] < -HALF.z - 0.05 || solid.max[2] > HALF.z + 0.05;
  const underY = solid.min[1] < -HALF.y - 0.05;
  const overY = solid.max[1] > HALF.y + 0.05;
  check(!overX && !overZ && !underY, `${solid.id} stays inside the X/Z envelope and above the bottom face`);
  check(solid.mayExceedTop || !overY, `${solid.id} stays inside the 150 mm height`);
}

const eye = aabbs.find((solid) => solid.id === "eyebolt");
check(eye !== undefined && eye.min[1] >= HALF.y - 0.05, "The eye ring sits on or above the top face");
check(eye !== undefined && eye.max[1] > HALF.y, "The eye is drawn above the envelope, as in Fig. 1");

const doorCrush = aabbs.find((solid) => solid.id === "door-crush");
check(doorCrush !== undefined && near(doorCrush.max[2], HALF.z), "Door crush outer face is on the +Z envelope face");

const bottom = aabbs.find((solid) => solid.id === "crush-bottom");
check(bottom !== undefined && near(bottom.min[1], -HALF.y), "Bottom crush outer face is on the envelope");

const topPiece = aabbs.find((solid) => solid.id.startsWith("crush-top-"));
check(topPiece !== undefined && near(topPiece.max[1], HALF.y), "Top crush outer face is on the envelope");

const sidePos = aabbs.find((solid) => solid.id === "crush-px");
const sideNeg = aabbs.find((solid) => solid.id === "crush-nx");
check(sidePos !== undefined && near(sidePos.max[0], HALF.x), "+X crush outer face is on the envelope");
check(sideNeg !== undefined && near(sideNeg.min[0], -HALF.x), "−X crush outer face is on the envelope");

const cap = aabbs.find((solid) => solid.id === "master-switch-cap");
check(cap !== undefined && near(cap.min[0], -HALF.x), "Master switch cap reaches the −X face");

/** Pairs that are supposed to occupy the same space. Anything else is a clash. */
const ALLOWED = new Set([
  "latch-bolt|latch-guide",
  "latch-bolt|door",
  "latch-spring|latch-guide",
  "hinge|door",
  "master-switch-cap|crush-nx",
  "eyebolt-shank|eyebolt-nut",
  "master-switch-body|master-switch-cap",
]);

function allowed(a: string, b: string): boolean {
  return ALLOWED.has(`${a}|${b}`) || ALLOWED.has(`${b}|${a}`);
}

for (let i = 0; i < aabbs.length; i += 1) {
  for (let j = i + 1; j < aabbs.length; j += 1) {
    const a = aabbs[i];
    const b = aabbs[j];
    if (!overlaps(a, b)) continue;
    if (allowed(a.id, b.id)) continue;
    failures.push(`Clash ${a.id} ∩ ${b.id}`);
  }
}

const com = estimateCom();
check(com.radialMm <= COM_RADIUS_MM, `Estimated CoM radius ${com.radialMm.toFixed(2)} mm is inside ${COM_RADIUS_MM} mm`);
check(com.budgetGrams <= MASS_LIMIT_G, `Placeholder budget ${com.budgetGrams} g is within ${MASS_LIMIT_G} g`);
check(com.budgetGrams === com.flightGrams - 60, "Egg mass is excluded from the budget");

const boltAabb = aabbs.find((solid) => solid.id === "latch-bolt");
const doorAabb = aabbs.find((solid) => solid.id === "door");
const doorCrushAabb = aabbs.find((solid) => solid.id === "door-crush");
check(boltAabb !== undefined && doorAabb !== undefined && overlaps(boltAabb, doorAabb), "Latch bolt starts engaged in the door");
check(
  boltAabb !== undefined && doorCrushAabb !== undefined && boltAabb.max[2] <= doorCrushAabb.min[2] + 0.05,
  "Engaged bolt stops short of the outer crush face",
);

check(DRAG_COEFFICIENT === 0, "Free-fall has no drag term (RQ-10)");
check(
  DROP_HEIGHT_DEFAULT_M === 40 &&
    DROP_HEIGHT_DEFAULT_M >= DROP_HEIGHT_MIN_M &&
    DROP_HEIGHT_DEFAULT_M <= DROP_HEIGHT_MAX_M,
  "Default drop height is 40 m inside 30–50 m",
);
check(Math.abs(altitudeFromCenterY(spawnCenterY(40)) - 40) < 1e-9, "Spawn altitude matches the selected drop height");

const opened = pointAfterHingeOpen(50, 0, Math.PI / 2);
check(opened.z > 40 && opened.y < 10, "Positive hinge rotation swings the door out and down");

const shutSteps: SequenceStep[] = ["PAD", "ARMED", "FREE_FALL", "IMPACT", "SETTLED"];
for (const step of shutSteps) {
  check(!canOpenDoor(step, true), `Door stays shut in ${step}`);
}
check(!canOpenDoor("DEPLOY", false), "Power cut blocks the door in DEPLOY");
check(canOpenDoor("DEPLOY", true), "Door may open in DEPLOY when power is on");

const still = (powerOn: boolean, extras: Partial<MissionSample> = {}): MissionSample => ({
  dt: 0.1,
  altitude: 30,
  speed: 0,
  verticalSpeed: 0,
  groundContact: false,
  doorAngle: 0,
  boltTravel: 0,
  roverOutside: false,
  powerOn,
  impactG: 0,
  ...extras,
});

let mission = requestDrop(initialMission());
check(mission.step === "ARMED", "Start Drop leaves PAD for ARMED");
for (let i = 0; i < 6; i += 1) mission = stepMission(mission, still(true));
check(mission.step === "FREE_FALL", "Arming beat advances to free-fall");
mission = stepMission(mission, still(true, { altitude: 10, speed: 20, verticalSpeed: -20 }));
check(mission.step === "FREE_FALL", "Free-fall continues before contact");
mission = stepMission(mission, still(true, { altitude: 0.02, speed: 25, verticalSpeed: -25, groundContact: true, impactG: 40 }));
check(mission.step === "IMPACT", "Ground contact enters IMPACT");
for (let i = 0; i < 8; i += 1) {
  mission = stepMission(mission, still(true, { altitude: 0.01, speed: 0.1, groundContact: true }));
}
check(mission.step === "SETTLED", "A quiet window after impact enters SETTLED");
const held = stepMission(mission, still(false, { altitude: 0.01, speed: 0.05, groundContact: true }));
check(held.step === "SETTLED", "Power cut at SETTLED keeps the door shut");
mission = stepMission(mission, still(true, { altitude: 0.01, speed: 0.05, groundContact: true }));
for (let i = 0; i < 4; i += 1) {
  mission = stepMission(mission, still(true, { altitude: 0.01, speed: 0.05, groundContact: true }));
}
check(mission.step === "DEPLOY", "Power on after the hold enters DEPLOY");
const bounced = stepMission(mission, still(false, { altitude: 0.01, speed: 0.05, boltTravel: 0, doorAngle: 0 }));
check(bounced.step === "SETTLED", "Power cut before the bolt is clear returns to SETTLED");
mission = stepMission(
  mission,
  still(true, { altitude: 0.01, speed: 0.05, boltTravel: -0.01, doorAngle: 1.3, groundContact: true }),
);
check(mission.step === "EXIT", "A clear bolt and an open door enter EXIT");
check(roverVisual("DEPLOY", false) === "stowed", "The rover stays stowed until EXIT");
check(roverVisual("EXIT", false) === "driving", "EXIT reads driving before the centre clears the bay");
check(roverVisual("EXIT", true) === "exited", "A centre past the bay reads exited");
check(roverVisual("EXIT", false, true) === "blocked", "A steep door axis blocks the exit");
check(hookAsBoltTravel(HOOK_LOCK_RAD) === 0, "A hook on the stop stays engaged");
check(hookAsBoltTravel(0) === 0, "A hook at centre stays engaged");
check(hookAsBoltTravel(HOOK_OPEN_RAD) <= -BOLT_CLEAR_M, "A hook swung through centre is clear");
check(burnAsBoltTravel(BURN_S - 0.1) === 0, "An unfinished burn stays tied");
check(burnAsBoltTravel(BURN_S) <= -BOLT_CLEAR_M, "A finished burn parts the tie");
check(exitBlockedByOrientation(EXIT_BLOCK_UP + 0.1), "A strongly upward door axis is blocked");
check(!exitBlockedByOrientation(0.2), "A mostly horizontal door axis can be driven");
check(
  FUTURE_JOINTS.some((joint) => joint.kind === "revolute" && joint.child === "RB_Hook" && joint.axis === "Y"),
  "M2 is a revolute hook about Y",
);
check(
  FUTURE_JOINTS.some((joint) => joint.kind === "prismatic" && joint.child === "RB_LatchBolt"),
  "M1 keeps the prismatic bolt",
);

const sampleDecision = (key: string, atMs: number, idHint = 0): DecisionEntry => ({
  id: idHint,
  key,
  atMs,
  clock: "12:00:00",
  step: "PAD",
  change: key,
  comRadiusMm: 5,
  budgetGrams: 651,
  flags: "No rule flag",
});
const merged = noteDecision([sampleDecision("crushDeltaMm", 1000, 4)], sampleDecision("crushDeltaMm", 1500));
check(merged.length === 1 && merged[0].id === 4, "A slider drag updates the latest decision");
const added = noteDecision(merged, sampleDecision("mechanism", 1500));
check(added.length === 2 && added[0].key === "mechanism", "A different control starts a new decision");
let capped = added;
for (let i = 0; i < 12; i += 1) {
  capped = noteDecision(capped, sampleDecision(`key-${i}`, 10_000 + i * 2000));
}
check(capped.length === 8, "The decision log keeps the last eight entries");
check(crushDeceleration(20, 0.016) < crushDeceleration(20, 0.008), "A thicker crush pad lowers the braking peak");

// Identity shell: product +Z is world +Z, so travel increases world Z only.
const alongZ = roverExitTranslation({ x: 1, y: 2, z: 3 }, { x: 0, y: 0, z: 1 }, 0.2);
check(Math.abs(alongZ.x - 1) < 1e-9 && Math.abs(alongZ.y - 2) < 1e-9 && Math.abs(alongZ.z - 3.2) < 1e-9, "Exit travel moves the rover along +Z");
// +90° about +X sends local +Z to world −Y (same sign as the door hinge check).
const tilted = roverExitTranslation({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }, 0.11);
check(Math.abs(tilted.x) < 1e-9 && Math.abs(tilted.y + 0.11) < 1e-9 && Math.abs(tilted.z) < 1e-9, "A tilted shell still exits along its door axis");

if (failures.length > 0) {
  console.error(`checkRules: ${failures.length} failure(s)`);
  for (const failure of failures) console.error(`  - ${failure}`);
  throw new Error(`checkRules: ${failures.length} failure(s)`);
}

console.log(
  `checkRules: ok  envelope ${ENVELOPE.x}×${ENVELOPE.y}×${ENVELOPE.z}  eye y=${frame.eyeCenter[1]}  CoM r=${com.radialMm.toFixed(2)} mm  budget ${com.budgetGrams} g`,
);
