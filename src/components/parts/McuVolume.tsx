import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** Placeholder controller. No ground command is part of the release chain (RS-08). */
export function McuVolume(part: PartProps) {
  return (
    <SolidBox
      partId="mcu"
      centerMm={layout.mcu.center}
      sizeMm={layout.mcu.size}
      color={COLOR.pcb}
      roughness={0.6}
      metalness={0.1}
      {...part}
    />
  );
}
