import * as THREE from "three";
import { frame } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { estimateCom } from "../../cansat/massEstimate.ts";
import { mm } from "../../cansat/units.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

/** RQ-07: 15 mm radius about the eyebolt axis. Height is free, so the volume runs past the shell. */
export function ComCylinder() {
  const selected = useCanSatStore((state) => state.selectedPart === "com-zone");
  const selectPart = useCanSatStore((state) => state.selectPart);
  const estimate = estimateCom();
  const cylinder = frame.comCylinder;
  const pick = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
    selectPart("com-zone");
  };

  return (
    <group name="CoM_Zone" userData={{ collider: false }}>
      <mesh
        name="com-zone"
        raycast={() => null}
        position={[mm(cylinder.center[0]), mm(cylinder.center[1]), mm(cylinder.center[2])]}
        userData={{ partId: "com-zone", collider: false }}
      >
        <cylinderGeometry args={[mm(cylinder.radiusMm), mm(cylinder.radiusMm), mm(cylinder.heightMm), 40]} />
        <meshStandardMaterial
          color={COLOR.com}
          transparent
          opacity={selected ? 0.28 : 0.14}
          emissive={COLOR.com}
          emissiveIntensity={selected ? 0.45 : 0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
          roughness={0.25}
        />
      </mesh>
      <mesh
        name="com-estimate"
        position={[mm(estimate.at[0]), mm(estimate.at[1]), mm(estimate.at[2])]}
        userData={{ partId: "com-zone", collider: false, colliderName: "CoM_Estimate" }}
        onClick={pick}
      >
        <sphereGeometry args={[mm(3.2), 20, 16]} />
        <meshStandardMaterial
          color={COLOR.comMarker}
          emissive={COLOR.com}
          emissiveIntensity={selected ? 0.6 : 0.25}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}
