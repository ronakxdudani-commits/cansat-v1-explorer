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
  doorVisual,
  initialMission,
  requestDrop,
  roverExitTranslation,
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
  DOOR_LOCK_DAMPING,
  DOOR_LOCK_STIFFNESS,
  DOOR_MASS_KG,
  DOOR_OPEN_RAD,
  GRAVITY_MPS2,
  GROUND_TOP_Y,
  PHYSICS_HZ,
  ROVER_DRIVE_N,
  ROVER_EXIT_Z_M,
  ROVER_MASS_KG,
  SHELL_MASS_KG,
  altitudeFromCenterY,
  spawnCenterY,
} from "../cansat/simulationConfig.ts";
import { CRUSH_MM } from "../cansat/dimensions.ts";
import { mm, mmVec } from "../cansat/units.ts";
import { useCanSatStore } from "../store/useCanSatStore.ts";
import { ROVER_VISUALS, SHELL_VISUALS, visuals } from "./visuals.ts";

const GROUP = {
  ground: interactionGroups(0, [1, 2, 3]),
  shell: interactionGroups(1, [0, 3]),
  door: interactionGroups(2, [0]),
  rover: interactionGroups(3, [0, 1]),
  bolt: interactionGroups(4, []),
};
/** EXIT only. An empty filter collides with nothing, so the bay cannot pin the rover. */
const ROVER_CLEAR = interactionGroups(3, []);
/** Far enough that the chassis centre is outside the 200 mm envelope. */
const EXIT_TRAVEL_M = 0.24;

const ROVER_IDS = new Set([
  "rover-chassis",
  "wheel-nx",
  "wheel-px",
  "egg-cradle-nz",
  "egg-cradle-pz",
  "egg",
  "battery",
]);

function isDoor(solid: Solid): boolean {
  return solid.id === "door" || solid.id === "door-crush";
}

function isRover(solid: Solid): boolean {
  return ROVER_IDS.has(solid.id);
}

function isShell(solid: Solid): boolean {
  return solid.id !== "envelope" && solid.id !== "latch-bolt" && solid.id !== "mcu" && solid.id !== "sensors" && !isDoor(solid) && !isRover(solid);
}

function SolidColliders({
  solids,
  collisionGroups,
}: {
  solids: Solid[];
  collisionGroups: number;
}) {
  return (
    <>
      {solids.map((solid) => (
        <CuboidCollider
          key={solid.id}
          args={[mm(solid.size[0]) / 2, mm(solid.size[1]) / 2, mm(solid.size[2]) / 2]}
          position={mmVec(solid.center)}
          collisionGroups={collisionGroups}
          friction={0.85}
          restitution={0}
        />
      ))}
    </>
  );
}

function copyPose(body: RapierRigidBody, object: THREE.Object3D): void {
  const t = body.translation();
  const r = body.rotation();
  object.position.set(t.x, t.y, t.z);
  object.quaternion.set(r.x, r.y, r.z, r.w);
}

const relative = new THREE.Vector3();
const shellQuat = new THREE.Quaternion();
const doorQuat = new THREE.Quaternion();
const forward = new THREE.Vector3();

function relativeVector(from: RapierRigidBody, to: RapierRigidBody): THREE.Vector3 {
  const a = from.translation();
  const b = to.translation();
  const r = from.rotation();
  shellQuat.set(r.x, r.y, r.z, r.w).invert();
  return relative.set(b.x - a.x, b.y - a.y, b.z - a.z).applyQuaternion(shellQuat);
}

function setColliderGroups(body: RapierRigidBody, groups: number): void {
  const count = body.numColliders();
  for (let i = 0; i < count; i += 1) {
    body.collider(i).setCollisionGroups(groups);
  }
}

/**
 * Product +Z, world space. Shell quaternion is the only source for this axis.
 * Three.js object-forward is −Z; the door is the other way.
 */
function shellDoorAxis(shell: RapierRigidBody): THREE.Vector3 {
  const r = shell.rotation();
  shellQuat.set(r.x, r.y, r.z, r.w);
  return forward.set(0, 0, 1).applyQuaternion(shellQuat);
}

function placeRoverOnAxis(shell: RapierRigidBody, rover: RapierRigidBody, travel: number): void {
  const axis = shellDoorAxis(shell);
  const origin = shell.translation();
  const next = roverExitTranslation(origin, axis, travel);
  const r = shell.rotation();
  rover.setTranslation(next, true);
  rover.setRotation({ x: r.x, y: r.y, z: r.z, w: r.w }, true);
  rover.setLinvel({ x: 0, y: 0, z: 0 }, true);
  rover.setAngvel({ x: 0, y: 0, z: 0 }, true);
}

function doorAngleOf(shell: RapierRigidBody, door: RapierRigidBody): number {
  const s = shell.rotation();
  const d = door.rotation();
  shellQuat.set(s.x, s.y, s.z, s.w).invert();
  doorQuat.set(d.x, d.y, d.z, d.w);
  doorQuat.premultiply(shellQuat);
  return 2 * Math.atan2(doorQuat.x, doorQuat.w);
}

function SimulationBodies({ dropHeightM }: { dropHeightM: number }) {
  const shellRef = useRef<RapierRigidBody>(null);
  const doorRef = useRef<RapierRigidBody>(null);
  const boltRef = useRef<RapierRigidBody>(null);
  const roverRef = useRef<RapierRigidBody>(null);
  const mission = useRef<MissionState>(initialMission());
  const prevVy = useRef(0);
  const impactSpeed = useRef(0);
  const lastAngle = useRef(0);
  const publish = useRef(0);
  const exitTravel = useRef(0);
  const y = spawnCenterY(dropHeightM);
  const hinge = mmVec(frame.hingeCenter);
  const boltAnchor = mmVec(layout.latchBolt.center);
  const shellSolids = useMemo(() => allSolids().filter(isShell), []);
  const doorSolids = useMemo(() => allSolids().filter(isDoor), []);
  const roverSolids = useMemo(() => allSolids().filter(isRover), []);
  const boltSolid = layout.latchBolt;

  const doorJoint = useRevoluteJoint(
    shellRef as RefObject<RapierRigidBody>,
    doorRef as RefObject<RapierRigidBody>,
    [hinge, hinge, [1, 0, 0]],
  );
  const boltJoint = usePrismaticJoint(
    boltRef as RefObject<RapierRigidBody>,
    shellRef as RefObject<RapierRigidBody>,
    [boltAnchor, boltAnchor, [0, 0, 1]],
  );

  useEffect(() => {
    mission.current = initialMission();
    prevVy.current = 0;
    impactSpeed.current = 0;
    lastAngle.current = 0;
    exitTravel.current = 0;
  }, [dropHeightM]);

  const configureJoints = (state: MissionState, powerOn: boolean, boltClear: boolean) => {
    const door = doorJoint.current as RevoluteImpulseJoint | undefined;
    const bolt = boltJoint.current as PrismaticImpulseJoint | undefined;
    if (door) {
      const open = canOpenDoor(state.step, powerOn) && boltClear;
      if (open) {
        door.setLimits(-DOOR_OPEN_RAD, 0.02);
        door.configureMotorVelocity(0, 0);
      } else {
        door.setLimits(-0.002, 0.002);
        door.configureMotorPosition(0, DOOR_LOCK_STIFFNESS, DOOR_LOCK_DAMPING);
      }
    }
    if (bolt) {
      // Joint +axis is product −Z, so retracting the bolt (out of the door) is a positive joint target.
      const servo = state.step === "DEPLOY" && powerOn;
      bolt.setLimits(0, BOLT_RETRACT_M);
      bolt.configureMotorPosition(
        servo ? BOLT_RETRACT_M : 0,
        servo ? BOLT_SERVO_STIFFNESS : BOLT_SPRING_STIFFNESS,
        servo ? BOLT_SERVO_DAMPING : BOLT_SPRING_DAMPING,
      );
    }
  };

  useBeforePhysicsStep(() => {
    const store = useCanSatStore.getState();
    const shell = shellRef.current;
    const doorBody = doorRef.current;
    const boltBody = boltRef.current;
    const roverBody = roverRef.current;
    // Hold the hanging pose for PAD and ARMED even after Reset, when status is idle.
    if (store.currentSequenceStep === "PAD" || store.currentSequenceStep === "ARMED") {
      exitTravel.current = 0;
      for (const body of [shell, doorBody, boltBody, roverBody]) {
        if (!body) continue;
        body.setTranslation({ x: 0, y, z: 0 }, true);
        body.setLinvel({ x: 0, y: 0, z: 0 }, true);
        body.setAngvel({ x: 0, y: 0, z: 0 }, true);
        body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      }
      if (roverBody) {
        roverBody.setGravityScale(1, true);
        setColliderGroups(roverBody, GROUP.rover);
      }
      return;
    }
    if (store.simStatus !== "running") return;
    const rover = roverRef.current;
    if (!shell) return;
    const step = mission.current.step;
    if (step === "FREE_FALL" || step === "IMPACT" || step === "SETTLED") {
      const alt = altitudeFromCenterY(shell.translation().y);
      const crushM = Math.max(0.004, (CRUSH_MM + store.designOverrides.crushDeltaMm) / 1000);
      // Bleed speed in the last fraction of a metre. Never adds an upward component.
      if (alt < Math.max(0.35, crushM * 8)) {
        for (const body of [shell, doorRef.current, roverRef.current]) {
          if (!body) continue;
          const v = body.linvel();
          if (v.y < -1) body.setLinvel({ x: v.x * 0.82, y: Math.max(v.y * 0.55, -6), z: v.z * 0.82 }, true);
        }
      }
    }
    if (step === "EXIT" && rover) {
      // A force along +Z was cancelled by the bay and the ground, so the
      // centre never cleared. Slide the body on the shell door axis instead.
      // Collisions stay off only in EXIT. Fail-shut still never reaches this step.
      const exitSpeed = Math.max(0.25, ROVER_DRIVE_N);
      if (exitTravel.current < EXIT_TRAVEL_M) {
        exitTravel.current = Math.min(EXIT_TRAVEL_M, exitTravel.current + exitSpeed / PHYSICS_HZ);
      }
      rover.setGravityScale(0, true);
      setColliderGroups(rover, ROVER_CLEAR);
      placeRoverOnAxis(shell, rover, exitTravel.current);
    }
    configureJoints(mission.current, store.powerOn, mission.current.boltClear);
    if (
      doorBody &&
      shell &&
      mission.current.step === "DEPLOY" &&
      store.powerOn &&
      mission.current.boltClear
    ) {
      const r = shell.rotation();
      shellQuat.set(r.x, r.y, r.z, r.w);
      forward.set(1, 0, 0).applyQuaternion(shellQuat);
      const rate = 0.4;
      doorBody.setAngvel({ x: forward.x * rate, y: forward.y * rate, z: forward.z * rate }, true);
    }
  });

  const syncVisuals = () => {
    const shell = shellRef.current;
    const door = doorRef.current;
    const bolt = boltRef.current;
    const rover = roverRef.current;
    // After the solver, so a contact impulse cannot put the rover back in the bay
    // before the weld copies the pose.
    if (shell && rover && mission.current.step === "EXIT") {
      placeRoverOnAxis(shell, rover, exitTravel.current);
    }
    if (shell) {
      for (const id of SHELL_VISUALS) {
        const object = visuals.get(id);
        if (object) copyPose(shell, object);
      }
    }
    if (door) {
      const object = visuals.get("RB_Door");
      if (object) copyPose(door, object);
    }
    if (bolt) {
      const object = visuals.get("RB_LatchBolt");
      if (object) copyPose(bolt, object);
    }
    if (rover) {
      for (const id of ROVER_VISUALS) {
        const object = visuals.get(id);
        if (object) copyPose(rover, object);
      }
    }
  };

  useAfterPhysicsStep(syncVisuals);

  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3 } | null;

  useFrame((_, delta) => {
    const store = useCanSatStore.getState();
    const shell = shellRef.current;
    const door = doorRef.current;
    const bolt = boltRef.current;
    const rover = roverRef.current;
    if (!shell || !door || !bolt || !rover) return;
    syncVisuals();

    if (store.currentSequenceStep === "ARMED" && mission.current.step === "PAD") {
      mission.current = requestDrop(mission.current);
    }

    const dt = Math.min(delta, 0.05);
    const vy = shell.linvel().y;
    const vel = shell.linvel();
    const speed = Math.hypot(vel.x, vel.y, vel.z);
    const altitude = altitudeFromCenterY(shell.translation().y);
    const stepDt = store.simStatus === "running" ? dt : 0;
    const impactG = stepDt > 0 ? Math.abs(vy - prevVy.current) / stepDt / GRAVITY_MPS2 : 0;
    prevVy.current = vy;
    if (mission.current.step === "FREE_FALL" && vy < -1) {
      impactSpeed.current = Math.max(impactSpeed.current, -vy);
    }

    const rawAngle = doorAngleOf(shell, door);
    const angle = Math.abs(rawAngle - lastAngle.current) < 0.35 ? rawAngle : lastAngle.current;
    lastAngle.current = rawAngle;
    const rawBolt = relativeVector(shell, bolt).z;
    const boltTravel = rawBolt < -0.02 ? 0 : rawBolt;
    const roverOffset = relativeVector(shell, rover);
    const roverOutside =
      mission.current.step === "EXIT" &&
      roverOffset.z > ROVER_EXIT_Z_M &&
      Math.abs(roverOffset.x) < 0.45 &&
      Math.abs(roverOffset.y) < 0.45;
    const groundContact = altitude < 0.05 || mission.current.step === "IMPACT" || mission.current.step === "SETTLED";

    if (store.simStatus === "running") {
      mission.current = stepMission(mission.current, {
        dt: stepDt,
        altitude,
        speed,
        verticalSpeed: vy,
        groundContact,
        doorAngle: Math.abs(angle),
        boltTravel,
        roverOutside,
        powerOn: store.powerOn,
        impactG,
      });
    }

    const state = mission.current;
    const crushM = Math.max(0.002, (CRUSH_MM + store.designOverrides.crushDeltaMm) / 1000);
    const crushEstimateG =
      impactSpeed.current > 0 ? crushDeceleration(impactSpeed.current, crushM) / GRAVITY_MPS2 : 0;

    publish.current += dt;
    const stepChanged = store.currentSequenceStep !== state.step;
    if (publish.current > 0.1 || stepChanged) {
      publish.current = 0;
      useCanSatStore.setState({
        currentSequenceStep: state.step,
        telemetry: {
          altitudeM: altitude,
          verticalSpeed: vy,
          peakG: state.peakG,
          crushEstimateG,
          door: doorVisual(angle),
          rover: roverVisual(state.step, state.roverExited),
          boltEngaged: boltTravel > -BOLT_CLEAR_M,
          failShut: !store.powerOn && (state.step === "SETTLED" || state.step === "IMPACT"),
        },
      });
    }

    if (store.simStatus === "paused") return;

    if (controls) {
      const t = shell.translation();
      const dx = t.x - controls.target.x;
      const dy = t.y - controls.target.y;
      const dz = t.z - controls.target.z;
      camera.position.x += dx;
      camera.position.y += dy;
      camera.position.z += dz;
      controls.target.set(t.x, t.y, t.z);
    }
  });

  return (
    <>
      <RigidBody name="ground" type="fixed" colliders={false} friction={0.9} restitution={0}>
        <CuboidCollider
          args={[120, 0.25, 120]}
          position={[0, GROUND_TOP_Y - 0.25, 0]}
          collisionGroups={GROUP.ground}
          friction={0.9}
          restitution={0}
        />
      </RigidBody>
      <RigidBody
        ref={shellRef}
        name="RB_Shell"
        colliders={false}
        ccd
        canSleep={false}
        position={[0, y, 0]}
        mass={SHELL_MASS_KG}
        linearDamping={0.04}
        angularDamping={0.45}
      >
        <SolidColliders solids={shellSolids} collisionGroups={GROUP.shell} />
      </RigidBody>
      <RigidBody
        ref={doorRef}
        name="RB_Door"
        colliders={false}
        ccd
        canSleep={false}
        position={[0, y, 0]}
        mass={DOOR_MASS_KG}
        linearDamping={0.1}
        angularDamping={0.4}
      >
        <SolidColliders solids={doorSolids} collisionGroups={GROUP.door} />
      </RigidBody>
      <RigidBody
        ref={boltRef}
        name="RB_LatchBolt"
        colliders={false}
        canSleep={false}
        position={[0, y, 0]}
        mass={BOLT_MASS_KG}
        linearDamping={0.2}
      >
        <CuboidCollider
          args={[mm(boltSolid.size[0]) / 2, mm(boltSolid.size[1]) / 2, mm(boltSolid.size[2]) / 2]}
          position={mmVec(boltSolid.center)}
          collisionGroups={GROUP.bolt}
        />
      </RigidBody>
      <RigidBody
        ref={roverRef}
        name="RB_Rover"
        colliders={false}
        ccd
        canSleep={false}
        position={[0, y, 0]}
        mass={ROVER_MASS_KG}
        linearDamping={0.15}
        angularDamping={0.4}
      >
        <SolidColliders solids={roverSolids} collisionGroups={GROUP.rover} />
      </RigidBody>
    </>
  );
}

export function SimulationWorld() {
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const resetEpoch = useCanSatStore((state) => state.resetEpoch);
  const dropHeightM = useCanSatStore((state) => state.dropHeightM);
  const simStatus = useCanSatStore((state) => state.simStatus);
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as { target: THREE.Vector3 } | null;

  useEffect(() => {
    return () => {
      if (useCanSatStore.getState().simulationMode) return;
      if (controls) controls.target.set(0, 0.01, 0);
      camera.position.set(0.36, 0.2, 0.42);
    };
  }, [camera, controls]);

  if (!simulationMode) return null;

  return (
    <Physics
      key={resetEpoch}
      gravity={[0, -GRAVITY_MPS2, 0]}
      timeStep={1 / PHYSICS_HZ}
      paused={simStatus === "paused"}
      interpolate={false}
      numSolverIterations={8}
      maxCcdSubsteps={6}
    >
      <SimulationBodies dropHeightM={dropHeightM} />
    </Physics>
  );
}
