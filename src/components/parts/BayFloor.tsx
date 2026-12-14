import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-11: the stowed rover sits on this floor. Bottom impact arrives here, not through the latch. */
export function BayFloor(part: PartProps) {
  return (
    <SolidBox
      partId="bay-floor"
      centerMm={layout.bayFloor.center}
      sizeMm={layout.bayFloor.size}
      color={COLOR.floor}
      {...part}
    />
  );
}
