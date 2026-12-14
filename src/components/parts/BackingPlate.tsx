import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-06: 40 × 40 mm plate under the bulkhead. It spreads shank tension into bearing. */
export function BackingPlate(part: PartProps) {
  return (
    <group>
      {layout.plate.map((piece) => (
        <SolidBox
          key={piece.id}
          partId="backing-plate"
          meshName={piece.id}
          centerMm={piece.center}
          sizeMm={piece.size}
          color={COLOR.steel}
          metalness={0.55}
          roughness={0.35}
          {...part}
        />
      ))}
    </group>
  );
}
