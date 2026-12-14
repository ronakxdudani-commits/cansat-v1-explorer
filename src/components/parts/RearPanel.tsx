import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** Closes the −Z end. The rover leaves through the opposite face. */
export function RearPanel(part: PartProps) {
  return (
    <SolidBox
      partId="rear-panel"
      centerMm={layout.rearPanel.center}
      sizeMm={layout.rearPanel.size}
      color={COLOR.structure}
      {...part}
    />
  );
}
