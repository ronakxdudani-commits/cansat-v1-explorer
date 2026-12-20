import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** M2 over-centre hook. The group rotates about +Y at the pivot. */
export function HookLatch(props: PartProps) {
  return (
    <group name="hook">
      <SolidBox
        partId="hook-pivot"
        centerMm={layout.hookPivot.center}
        sizeMm={layout.hookPivot.size}
        color={COLOR.steel}
        metalness={0.6}
        roughness={0.3}
        {...props}
      />
      <SolidBox
        partId="hook-arm"
        centerMm={layout.hookArm.center}
        sizeMm={layout.hookArm.size}
        color={COLOR.latch}
        {...props}
      />
    </group>
  );
}
