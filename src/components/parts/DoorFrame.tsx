import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-11: stiff ring around the opening so the latch still has a square seat after impact. */
export function DoorFrame(part: PartProps) {
  return (
    <group>
      {layout.doorFrame.map((bar) => (
        <SolidBox
          key={bar.id}
          partId="door-frame"
          meshName={bar.id}
          centerMm={bar.center}
          sizeMm={bar.size}
          color={COLOR.frame}
          metalness={0.2}
          {...part}
        />
      ))}
    </group>
  );
}
