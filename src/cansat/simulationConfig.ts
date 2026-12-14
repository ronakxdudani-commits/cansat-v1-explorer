/**
 * Simulation knobs. Guide geometry stays in dimensions.ts.
 * RQ-10: free-fall is gravity only. DRAG_COEFFICIENT stays 0.
 */

export const GRAVITY_MPS2 = 9.81;
export const DRAG_COEFFICIENT = 0;

export const DROP_HEIGHT_DEFAULT_M = 40;
export const DROP_HEIGHT_MIN_M = 30;
export const DROP_HEIGHT_MAX_M = 50;

/** Existing ground plane. The collider top matches this. */
export const GROUND_TOP_Y = -0.12;
/** Envelope bottom face in the product frame, metres. */
export const BOTTOM_FACE_LOCAL_Y = -0.075;

export const ARMING_S = 0.5;
export const IMPACT_ALTITUDE_M = 0.2;
export const SETTLE_SPEED_MPS = 0.35;
export const SETTLE_ALTITUDE_M = 0.08;
export const SETTLE_WINDOW_S = 0.6;
export const SETTLED_HOLD_S = 0.25;

/** Retract along −Z, out of the door. 0 is the engaged pose. */
export const BOLT_RETRACT_M = 0.012;
export const BOLT_CLEAR_M = 0.008;

/** Positive rotation about +X swings the door out and down. */
export const DOOR_OPEN_RAD = 1.75;
export const DOOR_EXIT_RAD = 1.2;

export const BOLT_SPRING_STIFFNESS = 80;
export const BOLT_SPRING_DAMPING = 8;
export const BOLT_SERVO_STIFFNESS = 500;
export const BOLT_SERVO_DAMPING = 18;

export const DOOR_LOCK_STIFFNESS = 250;
export const DOOR_LOCK_DAMPING = 25;
export const DOOR_MOTOR_STIFFNESS = 14;
export const DOOR_MOTOR_DAMPING = 1.6;

/** Analytic crush stop. Higher cap lets pad thickness change the peak. */
export const CRUSH_DECEL_CAP_MPS2 = 50000;

export const ROVER_DRIVE_N = 0.35;
export const ROVER_EXIT_Z_M = 0.11;

export const SHELL_MASS_KG = 0.4;
export const DOOR_MASS_KG = 0.04;
export const BOLT_MASS_KG = 0.008;
export const ROVER_MASS_KG = 0.31;

export const PHYSICS_HZ = 120;

export function spawnCenterY(dropHeightM: number): number {
  return dropHeightM + GROUND_TOP_Y - BOTTOM_FACE_LOCAL_Y;
}

export function altitudeFromCenterY(centerY: number): number {
  return centerY + BOTTOM_FACE_LOCAL_Y - GROUND_TOP_Y;
}
