import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** Invertible chassis between the wheels. Stowed on the eyebolt axis. Exit is +Z. */
export function RoverChassis(part: PartProps) {
  return (
    <SolidBox
      partId="rover-chassis"
      centerMm={layout.chassis.center}
      sizeMm={layout.chassis.size}
      color={COLOR.rover}
      roughness={0.5}
      {...part}
    />
  );
}
