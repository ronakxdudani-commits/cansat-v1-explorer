import { Line, Html } from "@react-three/drei";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { mmVec } from "../../cansat/units.ts";

export function DimensionCallout({
  a,
  b,
  label,
}: {
  a: Vec3;
  b: Vec3;
  label: string;
}) {
  const start = mmVec(a);
  const end = mmVec(b);
  const mid: Vec3 = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2, (start[2] + end[2]) / 2];

  return (
    <group name="DimensionCallouts">
      <Line points={[start, end]} color={COLOR.dimension} lineWidth={1.4} />
      <Html position={mid} center distanceFactor={0.48} style={{ pointerEvents: "none" }}>
        <div className="dim">{label}</div>
      </Html>
    </group>
  );
}
