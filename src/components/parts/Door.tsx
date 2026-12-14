import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-10: end door on the +Z face. Drawn fully closed. It must not open in free fall. */
export function Door(part: PartProps) {
  return (
    <SolidBox
      partId="door"
      centerMm={layout.doorPanel.center}
      sizeMm={layout.doorPanel.size}
      color={COLOR.door}
      roughness={0.48}
      {...part}
    />
  );
}
