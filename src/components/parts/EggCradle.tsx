import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-03: the egg is carried on the rover, so the door releases the rover and the egg together. */
export function EggCradle(part: PartProps) {
  return (
    <group>
      {[layout.cradleLeft, layout.cradleRight].map((support) => (
        <SolidBox
          key={support.id}
          partId="egg-cradle"
          meshName={support.id}
          centerMm={support.center}
          sizeMm={support.size}
          color={COLOR.cradle}
          roughness={0.7}
          {...part}
        />
      ))}
    </group>
  );
}
