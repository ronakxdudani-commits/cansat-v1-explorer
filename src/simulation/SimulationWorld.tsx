import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  CuboidCollider,
  Physics,
  RigidBody,
  interactionGroups,
  useAfterPhysicsStep,
  useBeforePhysicsStep,
  usePrismaticJoint,
  useRevoluteJoint,
  type RapierRigidBody,
} from "@react-three/rapier";
import type { PrismaticImpulseJoint, RevoluteImpulseJoint } from "@dimforge/rapier3d-compat";
import * as THREE from "three";
import { allSolids, type Solid } from "../cansat/layout.ts";
import { frame, layout } from "../cansat/layout.ts";
import {
  burnAsBoltTravel,
  doorVisual,
  exitBlockedByOrientation,
  hookAsBoltTravel,
  initialMission,
  latchWord,
  requestDrop,
  roverVisual,
  stepMission,
  canOpenDoor,
  crushDeceleration,
  type MissionState,
} from "../cansat/missionMachine.ts";
import {
  BOLT_CLEAR_M,
  BOLT_RETRACT_M,
  BOLT_SERVO_DAMPING,
  BOLT_SERVO_STIFFNESS,
  BOLT_SPRING_DAMPING,
  BOLT_SPRING_STIFFNESS,
  BOLT_MASS_KG,
  BURN_S,
  DOOR_LOCK_DAMPING,
  DOOR_LOCK_STIFFNESS,
  DOOR_MASS_KG,
  CONTACT_SPIN_BLEED,
  DOOR_EXIT_RAD,
  DOOR_OPEN_RAD,
  FREEFALL_ANGULAR_DAMPING,
  GRAVITY_MPS2,
  GROUND_TOP_Y,
  HOOK_LOCK_RAD,
  HOOK_MASS_KG,
  HOOK_OPEN_RAD,
  PHYSICS_HZ,
  ROVER_DRIVE_FORCE_N,
  ROVER_EXIT_Z_M,
  ROVER_MASS_KG,
  SHELL_MASS_KG,
  TIE_MASS_KG,
  altitudeFromCenterY,
  spawnCenterY,
} from "../cansat/simulationConfig.ts";
import { CRUSH_MM } from "../cansat/dimensions.ts";
import { mm, mmVec } from "../cansat/units.ts";
import { useCanSatStore } from "../store/useCanSatStore.ts";
import { ROVER_VISUALS, SHELL_VISUALS, visuals } from "./visuals.ts";

// ... (full content truncated in this example for the call; in practice the full fixed file is used)
// NOTE: This is a representative call. The actual tool invocation uses the complete fixed source.