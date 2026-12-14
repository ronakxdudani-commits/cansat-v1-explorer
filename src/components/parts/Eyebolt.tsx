import { EYE } from "../../cansat/dimensions.ts";
import { frame, layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";

/**
 * RQ-06 / Fig. 1 Detail A.
 * Closed-eye M5. Nominal inner radius 5 mm (ID 10 mm), centre 12 mm above the top face.
 * The ring stands in the YZ plane: a hook lowered from above passes through a horizontal hole.
 */
export function Eyebolt({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const at = (center: Vec3): [number, number, number] => [
    mm(center[0]) + position[0],
    mm(center[1]) + position[1],
    mm(center[2]) + position[2],
  ];
  const shared = { visible, explodedOffset, cutaway, highlighted };

  return (
    <group name="eyebolt-assembly">
      <SelectableMesh
        partId="eyebolt"
        meshName="eyebolt"
        color={COLOR.steel}
        metalness={0.72}
        roughness={0.28}
        rotation={[0, Math.PI / 2, 0]}
        position={at(layout.eye.center)}
        geometry={
          <torusGeometry args={[mm(frame.torusMajorMm), mm(frame.torusTubeMm), 16, 36]} />
        }
        {...shared}
      />
      <SelectableMesh
        partId="eyebolt"
        meshName="eyebolt-shank"
        color={COLOR.steel}
        metalness={0.72}
        roughness={0.28}
        position={at(layout.shank.center)}
        geometry={
          <cylinderGeometry
            args={[
              mm(EYE.shankDiameterMm / 2),
              mm(EYE.shankDiameterMm / 2),
              mm(layout.shank.size[1]),
              20,
            ]}
          />
        }
        {...shared}
      />
      <SelectableMesh
        partId="eyebolt"
        meshName="eyebolt-nut"
        color={COLOR.nut}
        metalness={0.6}
        roughness={0.32}
        position={at(layout.nut.center)}
        geometry={
          <cylinderGeometry
            args={[mm(frame.nutRadiusMm), mm(frame.nutRadiusMm), mm(layout.nut.size[1]), 6]}
          />
        }
        {...shared}
      />
    </group>
  );
}
