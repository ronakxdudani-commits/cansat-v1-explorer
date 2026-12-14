import { useMemo } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import type { Vec3 } from "../../cansat/types.ts";
import { mm, mmVec } from "../../cansat/units.ts";

export function LoadArrow({
  from,
  to,
  color,
  label,
  labelAt,
}: {
  from: Vec3;
  to: Vec3;
  color: string;
  label?: string;
  /** World position of the caption, in millimetres. Keeps text off the vehicle. */
  labelAt?: Vec3;
}) {
  const fx = from[0];
  const fy = from[1];
  const fz = from[2];
  const tx = to[0];
  const ty = to[1];
  const tz = to[2];

  const spec = useMemo(() => {
    const start = new THREE.Vector3(...mmVec([fx, fy, fz]));
    const end = new THREE.Vector3(...mmVec([tx, ty, tz]));
    const direction = end.clone().sub(start);
    const length = direction.length();
    const safe = Math.max(length, 1e-6);
    const head = Math.min(Math.max(safe * 0.22, mm(3.5)), mm(8));
    const shaft = Math.max(safe - head, mm(1));
    const quaternion = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      direction.multiplyScalar(1 / safe),
    );
    const caption = labelAt
      ? new THREE.Vector3(...mmVec(labelAt))
      : start.clone().lerp(end, 0.62);
    return { start, quaternion, shaft, head, labelAt: caption };
  }, [fx, fy, fz, tx, ty, tz, labelAt]);

  return (
    <>
      <group position={spec.start} quaternion={spec.quaternion}>
        <mesh position={[0, spec.shaft / 2, 0]} raycast={() => null}>
          <cylinderGeometry args={[mm(0.7), mm(0.7), spec.shaft, 8]} />
          <meshBasicMaterial color={color} />
        </mesh>
        <mesh position={[0, spec.shaft + spec.head / 2, 0]} raycast={() => null}>
          <coneGeometry args={[mm(2.1), spec.head, 12]} />
          <meshBasicMaterial color={color} />
        </mesh>
      </group>
      {label ? (
        <Html position={spec.labelAt} center distanceFactor={0.5} style={{ pointerEvents: "none" }}>
          <div className="arrow-label">{label}</div>
        </Html>
      ) : null}
    </>
  );
}
