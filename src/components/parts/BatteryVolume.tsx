import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-07: main battery on the eyebolt axis, under the chassis. A later joint fixes it to the rover. */
export function BatteryVolume(part: PartProps) {
  const band: Vec3 = [
    layout.battery.size[0] + 0.4,
    layout.battery.size[1] * 0.35,
    layout.battery.size[2] + 0.4,
  ];
  return (
    <group>
      <SolidBox
        partId="battery"
        centerMm={layout.battery.center}
        sizeMm={layout.battery.size}
        color={COLOR.battery}
        metalness={0.35}
        roughness={0.4}
        {...part}
      />
      <SolidBox
        partId="battery"
        meshName="battery-band"
        centerMm={layout.battery.center}
        sizeMm={band}
        color={COLOR.batteryBand}
        metalness={0.1}
        roughness={0.5}
        {...part}
      />
    </group>
  );
}
