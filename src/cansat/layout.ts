/**
 * Placed Version 1 solids, in millimetres, product frame.
 * Built only from dimensions.ts. checkRules.ts asserts the Guide invariants.
 */
import {
  BATTERY_MM,
  BOLT_MM,
  BULKHEAD_MM,
  CHASSIS_MM,
  COM_RADIUS_MM,
  CRUSH_MM,
  DOOR_CLOSED_RAD,
  DOOR_PANEL_MM,
  EGG_MM,
  ENVELOPE,
  EYE,
  FLOOR_MM,
  FRAME_SECTION_MM,
  HALF,
  NUT_MM,
  PLATE_MM,
  POST_MM,
  RAIL_MM,
  REAR_MM,
  SERVO_MM,
  WASHER_MM,
  WHEEL_MM,
} from "./dimensions.ts";
import type { Vec3 } from "./types.ts";

export type Solid = {
  id: string;
  center: Vec3;
  size: Vec3;
  /** Eye and shank are allowed to rise above the RQ-01 top face (Fig. 1). */
  mayExceedTop: boolean;
};

export type Aabb = {
  id: string;
  min: Vec3;
  max: Vec3;
  mayExceedTop: boolean;
};

const pieces: Solid[] = [];

function add(id: string, center: Vec3, size: Vec3, mayExceedTop = false): Solid {
  const solid = { id, center, size, mayExceedTop };
  pieces.push(solid);
  return solid;
}

function centerOf(min: Vec3, max: Vec3): Vec3 {
  return [
    (min[0] + max[0]) / 2,
    (min[1] + max[1]) / 2,
    (min[2] + max[2]) / 2,
  ];
}

function sizeOf(min: Vec3, max: Vec3): Vec3 {
  return [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
}

/** Four boxes around a square clearance hole whose axis is +Y through (0, z). */
function addAroundHole(
  id: string,
  bounds: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number },
  holeHalf: number,
): Solid[] {
  const hx0 = -holeHalf;
  const hx1 = holeHalf;
  const hz0 = -holeHalf;
  const hz1 = holeHalf;
  const spans: Array<[number, number, number, number]> = [
    [bounds.x0, hx0, bounds.z0, bounds.z1],
    [hx1, bounds.x1, bounds.z0, bounds.z1],
    [hx0, hx1, bounds.z0, hz0],
    [hx0, hx1, hz1, bounds.z1],
  ];
  return spans.map(([x0, x1, z0, z1], index) => {
    const min: Vec3 = [x0, bounds.y0, z0];
    const max: Vec3 = [x1, bounds.y1, z1];
    return add(`${id}-${index}`, centerOf(min, max), sizeOf(min, max));
  });
}

const yTop = HALF.y;
const yBot = -HALF.y;
const zFront = HALF.z;
const zRear = -HALF.z;

const topPad = { y0: yTop - CRUSH_MM, y1: yTop };
const botPad = { y0: yBot, y1: yBot + CRUSH_MM };
const sidePad = { y0: botPad.y1, y1: topPad.y0 };

const postX = HALF.x - CRUSH_MM - POST_MM / 2;
const postZFront = zFront - CRUSH_MM - POST_MM / 2;
const postZRear = zRear + POST_MM / 2;
const postY0 = botPad.y1;
const postY1 = topPad.y0 - BULKHEAD_MM;

const eyeCenterY = yTop + EYE.aboveTopMm;
const torusMajor = EYE.innerRadiusMm + EYE.wireRadiusMm;
const torusOuter = torusMajor + EYE.wireRadiusMm;
const torusBottom = eyeCenterY - torusOuter;

const bulkY1 = topPad.y0;
const bulkY0 = bulkY1 - BULKHEAD_MM;
const plateY1 = bulkY0;
const plateY0 = plateY1 - PLATE_MM.y;
const nutY1 = plateY0;
const nutY0 = nutY1 - NUT_MM.height;
const washerY1 = nutY0;
const washerY0 = washerY1 - WASHER_MM.y;

const railY0 = botPad.y1;
const railY1 = railY0 + RAIL_MM;
const floorY0 = railY1;
const floorY1 = floorY0 + FLOOR_MM;

const frameZ0 = postZFront - POST_MM / 2;
const frameZ1 = postZFront + POST_MM / 2;
const openingX0 = -(postX - POST_MM / 2) + FRAME_SECTION_MM;
const openingX1 = -openingX0;
const openingY0 = floorY1 + FRAME_SECTION_MM;
const openingY1 = postY1 - FRAME_SECTION_MM;

const doorGap = 2;
const doorX = openingX1 - openingX0 - doorGap;
const doorY = openingY1 - openingY0 - doorGap;
const doorZ0 = frameZ1 - DOOR_PANEL_MM;
const doorZ1 = frameZ1;
const doorCenterY = (openingY0 + openingY1) / 2;

const wheelX = 36;
const wheelR = WHEEL_MM.diameter / 2;
const wheelY = floorY1 + 1 + wheelR;
const chassisY = wheelY;

const eggRy = EGG_MM.diameter / 2;
const eggY = chassisY + CHASSIS_MM.y / 2 + 8 + eggRy;

const batteryY = chassisY - CHASSIS_MM.y / 2 - 1 - BATTERY_MM.y / 2;

export const layout = {
  envelope: add("envelope", [0, 0, 0], [ENVELOPE.x, ENVELOPE.y, ENVELOPE.z]),

  crushBottom: add("crush-bottom", [0, (botPad.y0 + botPad.y1) / 2, 0], [ENVELOPE.x, CRUSH_MM, ENVELOPE.z]),
  crushTop: addAroundHole(
    "crush-top",
    { x0: -HALF.x, x1: HALF.x, y0: topPad.y0, y1: topPad.y1, z0: zRear, z1: zFront },
    8,
  ),
  crushPosX: add(
    "crush-px",
    [HALF.x - CRUSH_MM / 2, (sidePad.y0 + sidePad.y1) / 2, 0],
    [CRUSH_MM, sidePad.y1 - sidePad.y0, ENVELOPE.z],
  ),
  crushNegX: add(
    "crush-nx",
    [-HALF.x + CRUSH_MM / 2, (sidePad.y0 + sidePad.y1) / 2, 0],
    [CRUSH_MM, sidePad.y1 - sidePad.y0, ENVELOPE.z],
  ),

  longerons: [
    ["longeron-px-pz", postX, postZFront],
    ["longeron-nx-pz", -postX, postZFront],
    ["longeron-px-nz", postX, postZRear],
    ["longeron-nx-nz", -postX, postZRear],
  ].map(([id, x, z]) =>
    add(String(id), [Number(x), (postY0 + postY1) / 2, Number(z)], [POST_MM, postY1 - postY0, POST_MM]),
  ),

  bottomRails: [
    add(
      "bottom-rail-pz",
      [0, (railY0 + railY1) / 2, postZFront],
      [postX * 2 - POST_MM, RAIL_MM, POST_MM],
    ),
    add(
      "bottom-rail-nz",
      [0, (railY0 + railY1) / 2, postZRear],
      [postX * 2 - POST_MM, RAIL_MM, POST_MM],
    ),
    add(
      "bottom-rail-px",
      [postX, (railY0 + railY1) / 2, (postZRear + postZFront) / 2],
      [POST_MM, RAIL_MM, postZFront - postZRear - POST_MM],
    ),
    add(
      "bottom-rail-nx",
      [-postX, (railY0 + railY1) / 2, (postZRear + postZFront) / 2],
      [POST_MM, RAIL_MM, postZFront - postZRear - POST_MM],
    ),
  ],

  bayFloor: add(
    "bay-floor",
    [0, (floorY0 + floorY1) / 2, 0],
    [postX * 2 - POST_MM - 4, FLOOR_MM, postZFront - postZRear - POST_MM - 4],
  ),

  rearPanel: add(
    "rear-panel",
    [0, (railY1 + postY1) / 2, zRear + REAR_MM / 2],
    [postX * 2 - POST_MM - 4, postY1 - railY1, REAR_MM],
  ),

  doorFrame: [
    add(
      "door-rail-bottom",
      [0, openingY0 - FRAME_SECTION_MM / 2, (frameZ0 + frameZ1) / 2],
      [postX * 2 - POST_MM, FRAME_SECTION_MM, frameZ1 - frameZ0],
    ),
    add(
      "door-rail-top",
      [0, openingY1 + FRAME_SECTION_MM / 2, (frameZ0 + frameZ1) / 2],
      [postX * 2 - POST_MM, FRAME_SECTION_MM, frameZ1 - frameZ0],
    ),
    add(
      "door-stile-nx",
      [openingX0 - FRAME_SECTION_MM / 2, (openingY0 + openingY1) / 2, (frameZ0 + frameZ1) / 2],
      [FRAME_SECTION_MM, openingY1 - openingY0, frameZ1 - frameZ0],
    ),
    add(
      "door-stile-px",
      [openingX1 + FRAME_SECTION_MM / 2, (openingY0 + openingY1) / 2, (frameZ0 + frameZ1) / 2],
      [FRAME_SECTION_MM, openingY1 - openingY0, frameZ1 - frameZ0],
    ),
  ],

  bulkhead: addAroundHole(
    "top-bulkhead",
    {
      x0: -(postX + POST_MM / 2),
      x1: postX + POST_MM / 2,
      y0: bulkY0,
      y1: bulkY1,
      z0: zRear,
      z1: frameZ1,
    },
    3.5,
  ),

  plate: addAroundHole(
    "backing-plate",
    {
      x0: -PLATE_MM.x / 2,
      x1: PLATE_MM.x / 2,
      y0: plateY0,
      y1: plateY1,
      z0: -PLATE_MM.z / 2,
      z1: PLATE_MM.z / 2,
    },
    3.5,
  ),

  washer: add("top-crush-washer", [0, (washerY0 + washerY1) / 2, 0], [WASHER_MM.x, WASHER_MM.y, WASHER_MM.z]),

  shank: add(
    "eyebolt-shank",
    [0, (nutY0 + torusBottom) / 2, 0],
    [EYE.shankDiameterMm, torusBottom - nutY0, EYE.shankDiameterMm],
    true,
  ),

  nut: add(
    "eyebolt-nut",
    [0, (nutY0 + nutY1) / 2, 0],
    [NUT_MM.acrossFlats, NUT_MM.height, NUT_MM.acrossFlats],
  ),

  eye: add(
    "eyebolt",
    [0, eyeCenterY, 0],
    [EYE.wireRadiusMm * 2, torusOuter * 2, torusOuter * 2],
    true,
  ),

  doorPanel: add(
    "door",
    [0, doorCenterY, (doorZ0 + doorZ1) / 2],
    [doorX, doorY, DOOR_PANEL_MM],
  ),

  doorCrush: add(
    "door-crush",
    [0, doorCenterY, zFront - CRUSH_MM / 2],
    [doorX - 16, doorY - 18, CRUSH_MM],
  ),

  hingePin: add(
    "hinge",
    [0, doorCenterY - doorY / 2 + 1.5, doorZ0],
    [64, 3, 3],
  ),

  latchGuide: add("latch-guide", [0, openingY1 - 6, frameZ0 - 8], [10, 10, 14]),
  // Engaged: the bolt tip enters the door panel and stops short of the outer crush pad.
  latchBolt: add(
    "latch-bolt",
    [0, openingY1 - 6, frameZ0 - 2],
    [BOLT_MM.diameter, BOLT_MM.diameter, BOLT_MM.length],
  ),
  latchSpring: add("latch-spring", [0, openingY1 - 6, frameZ0 - 18], [8, 8, 10]),
  latchServo: add(
    "latch-servo",
    [-18, openingY1 - 14, frameZ0 - 16],
    [SERVO_MM.x, SERVO_MM.y, SERVO_MM.z],
  ),
  // M2 sits on the +X side of the opening so it does not occupy the M1 bolt.
  hookPivot: add("hook-pivot", [28, openingY1 - 6, frameZ0 - 14], [6, 8, 6]),
  hookArm: add("hook-arm", [28, openingY1 - 16, frameZ0 - 6], [4, 12, 8]),
  // M3 sits on the −X side. The strand is the tie; the block is the resistor.
  burnTie: add("burn-tie", [-32, openingY1 - 18, frameZ0 - 6], [3, 3, 12]),
  burnResistor: add("burn-resistor", [-32, openingY1 - 18, frameZ0 - 16], [8, 5, 6]),

  chassis: add("rover-chassis", [0, chassisY, 0], [CHASSIS_MM.x, CHASSIS_MM.y, CHASSIS_MM.z]),
  wheelLeft: add(
    "wheel-nx",
    [-wheelX, wheelY, 0],
    [WHEEL_MM.width, WHEEL_MM.diameter, WHEEL_MM.diameter],
  ),
  wheelRight: add(
    "wheel-px",
    [wheelX, wheelY, 0],
    [WHEEL_MM.width, WHEEL_MM.diameter, WHEEL_MM.diameter],
  ),
  cradleLeft: add(
    "egg-cradle-nz",
    [0, chassisY + CHASSIS_MM.y / 2 + 4, -16],
    [22, 8, 12],
  ),
  cradleRight: add(
    "egg-cradle-pz",
    [0, chassisY + CHASSIS_MM.y / 2 + 4, 16],
    [22, 8, 12],
  ),
  egg: add("egg", [0, eggY, 0], [EGG_MM.diameter, EGG_MM.diameter, EGG_MM.length]),
  battery: add("battery", [0, batteryY, 0], [BATTERY_MM.x, BATTERY_MM.y, BATTERY_MM.z]),
  mcu: add("mcu", [22, chassisY + 6, -52], [34, 2, 20]),
  sensors: add("sensors", [-20, chassisY + 14, -46], [16, 10, 16]),
  switchBody: add("master-switch-body", [-56, 12, 42], [16, 12, 14]),
  switchCap: add("master-switch-cap", [-HALF.x + 6, 12, 42], [12, 8, 8]),
};

export const frame = {
  eyeCenter: [EYE.x, eyeCenterY, EYE.z] as Vec3,
  torusMajorMm: torusMajor,
  torusTubeMm: EYE.wireRadiusMm,
  shank: layout.shank,
  nutRadiusMm: NUT_MM.acrossFlats / 2,
  hingeCenter: layout.hingePin.center,
  hingeAxis: "X" as const,
  doorClosedRad: DOOR_CLOSED_RAD,
  comRadiusMm: COM_RADIUS_MM,
  /** Cylinder spans below the floor and above the bulkhead: height is free. */
  comCylinder: {
    center: [0, 8, 0] as Vec3,
    radiusMm: COM_RADIUS_MM,
    heightMm: 170,
  },
  wheelXMm: wheelX,
  floorTopY: floorY1,
};

export function allSolids(): Solid[] {
  return pieces;
}

export function aabbOf(solid: Solid): Aabb {
  return {
    id: solid.id,
    mayExceedTop: solid.mayExceedTop,
    min: [
      solid.center[0] - solid.size[0] / 2,
      solid.center[1] - solid.size[1] / 2,
      solid.center[2] - solid.size[2] / 2,
    ],
    max: [
      solid.center[0] + solid.size[0] / 2,
      solid.center[1] + solid.size[1] / 2,
      solid.center[2] + solid.size[2] / 2,
    ],
  };
}

export function allAabbs(): Aabb[] {
  return allSolids()
    .filter((solid) => solid.id !== "envelope")
    .map(aabbOf);
}
