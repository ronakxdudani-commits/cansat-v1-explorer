import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";

/** Placeholder pin. Axis is +X on the lower edge. A later revolute joint uses this axis. Closed angle is 0. */
export function Hinge({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const pin = layout.hingePin.center;
  const at = (x: number): [number, number, number] => [
    mm(pin[0] + x) + position[0],
    mm(pin[1]) + position[1],
    mm(pin[2]) + position[2],
  ];
  const shared = { visible, explodedOffset, cutaway, highlighted, partId: "hinge" };
  const knuckles: Vec3 = [-22, 0, 22];

  return (
    <group name="hinge">
      <SelectableMesh
        {...shared}
        meshName="hinge-pin"
        color={COLOR.nut}
        metalness={0.65}
        roughness={0.3}
        rotation={[0, 0, Math.PI / 2]}
        position={at(0)}
        geometry={<cylinderGeometry args={[mm(1.5), mm(1.5), mm(layout.hingePin.size[0]), 16]} />}
      />
      {knuckles.map((x) => (
        <SelectableMesh
          key={x}
          {...shared}
          meshName={`hinge-knuckle-${x}`}
          color={COLOR.door}
          metalness={0.3}
          roughness={0.45}
          rotation={[0, 0, Math.PI / 2]}
          position={at(x)}
          geometry={<cylinderGeometry args={[mm(2), mm(2), mm(8), 12]} />}
        />
      ))}
    </group>
  );
}
