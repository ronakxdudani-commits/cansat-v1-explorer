import type { Vec3 } from "../../cansat/types.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-06 load path: one of the four corner posts from the top bulkhead to the bottom frame. */
export function Longeron({
  partId,
  centerMm,
  sizeMm,
  ...part
}: PartProps & { partId: string; centerMm: Vec3; sizeMm: Vec3 }) {
  return (
    <SolidBox
      partId={partId}
      centerMm={centerMm}
      sizeMm={sizeMm}
      color={COLOR.structure}
      metalness={0.22}
      {...part}
    />
  );
}
