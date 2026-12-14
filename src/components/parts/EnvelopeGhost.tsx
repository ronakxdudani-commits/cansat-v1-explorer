import { useMemo } from "react";
import * as THREE from "three";
import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { mm } from "../../cansat/units.ts";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-01 ghost box. Not a collider and not clickable, so it never steals a pick from the parts inside. */
export function EnvelopeGhost({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
}: PartProps) {
  const size = layout.envelope.size;
  const geometry = useMemo(
    () => new THREE.BoxGeometry(mm(size[0]), mm(size[1]), mm(size[2])),
    [size],
  );

  if (!visible) return null;

  const placed: [number, number, number] = [
    position[0] + explodedOffset[0],
    position[1] + explodedOffset[1],
    position[2] + explodedOffset[2],
  ];

  return (
    <group name="envelope" position={placed} userData={{ partId: "envelope", collider: false }}>
      <mesh geometry={geometry} raycast={() => null}>
        <meshStandardMaterial
          color={COLOR.envelope}
          transparent
          opacity={0.045}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <lineSegments raycast={() => null}>
        <edgesGeometry args={[geometry]} />
        <lineBasicMaterial color={COLOR.envelope} />
      </lineSegments>
    </group>
  );
}
