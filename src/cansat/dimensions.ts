/**
 * Mission Guide Rev. 5 numbers and the Version 1 sizes derived from them.
 * Components read the layout, which is built only from these constants.
 *
 * Product frame (millimetres, origin at the envelope centre):
 *   +X across the 150 mm width
 *   +Y up, toward the eyebolt (150 mm height)
 *   +Z along the 200 mm axis, toward the door
 * The root object is never rotated. Hanging attitude is the modeling attitude.
 * +Z is the exit direction. It is not Three.js object-forward (−Z).
 */

export const ENVELOPE = { x: 150, y: 150, z: 200 } as const;

/** Half-extents of the RQ-01 box. Top face is y = +75. */
export const HALF = { x: 75, y: 75, z: 100 } as const;

/** RQ-06 / Fig. 1 Detail A. Nominal eye, not the extreme of the tolerance. */
export const EYE = {
  /** 75 mm across the 150 mm top-face width → local x = 0. */
  stationAcrossMm: 75,
  /** 100 mm along the 200 mm top-face length → local z = 0. */
  stationAlongMm: 100,
  x: 0,
  z: 0,
  /** Eye centre above the top face. Guide: 12 (+5/0) mm. */
  aboveTopMm: 12,
  /** Inner hole radius. Guide: R5 (+5/−1). ID = 10 mm, band 8–20 mm. */
  innerRadiusMm: 5,
  wireRadiusMm: 2,
  shankDiameterMm: 5,
} as const;

export const COM_RADIUS_MM = 15;
export const MASS_LIMIT_G = 900;

export const CRUSH_MM = 8;
export const POST_MM = 8;
export const BULKHEAD_MM = 4;
export const PLATE_MM = { x: 40, y: 2, z: 40 } as const;
export const NUT_MM = { acrossFlats: 8, height: 4 } as const;
export const WASHER_MM = { x: 48, y: 4, z: 48 } as const;
export const RAIL_MM = 8;
export const FLOOR_MM = 2;
export const REAR_MM = 3;
export const DOOR_PANEL_MM = 3;
export const FRAME_SECTION_MM = 10;

export const EGG_MM = { diameter: 45, length: 58 } as const;
export const BATTERY_MM = { x: 56, y: 14, z: 30 } as const;
export const WHEEL_MM = { diameter: 56, width: 10 } as const;
export const CHASSIS_MM = { x: 48, y: 24, z: 64 } as const;

/** MG90S-class block. Placeholder, not a flight servo drawing. */
export const SERVO_MM = { x: 12, y: 22, z: 30 } as const;
export const BOLT_MM = { diameter: 4, length: 18 } as const;

/** Later revolute joint. Closed in every Phase 1 sequence step. */
export const DOOR_CLOSED_RAD = 0;
