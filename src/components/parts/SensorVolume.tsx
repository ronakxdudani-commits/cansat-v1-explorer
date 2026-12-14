import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** Placeholder for the accelerometer and barometer a later sequence will read. */
export function SensorVolume(part: PartProps) {
  return (
    <SolidBox
      partId="sensors"
      centerMm={layout.sensors.center}
      sizeMm={layout.sensors.size}
      color={COLOR.sensor}
      {...part}
    />
  );
}
