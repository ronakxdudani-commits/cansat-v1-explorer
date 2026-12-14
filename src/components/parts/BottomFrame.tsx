import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-06: rails that collect the four longerons. The hanging path ends in this ring. */
export function BottomFrame(part: PartProps) {
  return (
    <group>
      {layout.bottomRails.map((rail) => (
        <SolidBox
          key={rail.id}
          partId="bottom-frame"
          meshName={rail.id}
          centerMm={rail.center}
          sizeMm={rail.size}
          color={COLOR.frame}
          metalness={0.2}
          {...part}
        />
      ))}
    </group>
  );
}
