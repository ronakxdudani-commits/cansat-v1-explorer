import { WHEEL_MM } from "../../cansat/dimensions.ts";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";

/** Axle along +X so the wheel rolls toward the +Z door. */
export function RoverWheel({
  partId,
  centerMm,
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps & { partId: string; centerMm: Vec3 }) {
  const radius = mm(WHEEL_MM.diameter / 2);
  const width = mm(WHEEL_MM.width);
  const placed: [number, number, number] = [
    mm(centerMm[0]) + position[0],
    mm(centerMm[1]) + position[1],
    mm(centerMm[2]) + position[2],
  ];
  const shared = { partId, visible, explodedOffset, cutaway, highlighted, position: placed };
  return (
    <group>
      <SelectableMesh
        {...shared}
        meshName={partId}
        color={COLOR.wheel}
        metalness={0.2}
        roughness={0.7}
        rotation={[0, 0, Math.PI / 2]}
        geometry={<cylinderGeometry args={[radius, radius, width, 28]} />}
      />
      <SelectableMesh
        {...shared}
        meshName={`${partId}-hub`}
        color={COLOR.hub}
        metalness={0.45}
        roughness={0.4}
        rotation={[0, 0, Math.PI / 2]}
        geometry={<cylinderGeometry args={[mm(8), mm(8), width + mm(1.2), 16]} />}
      />
    </group>
  );
}
