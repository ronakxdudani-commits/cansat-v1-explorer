import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-06: stiff plate. The nut and backing plate bear on it and the load splits into the longerons. */
export function TopBulkhead(part: PartProps) {
  return (
    <group>
      {layout.bulkhead.map((piece) => (
        <SolidBox
          key={piece.id}
          partId="top-bulkhead"
          meshName={piece.id}
          centerMm={piece.center}
          sizeMm={piece.size}
          color={COLOR.bulkhead}
          metalness={0.28}
          {...part}
        />
      ))}
    </group>
  );
}
