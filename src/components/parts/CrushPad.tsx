import type { Solid } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-11 / CM-02: sacrificial pad. Impact load enters the structure through these faces. */
export function CrushPad({
  partId,
  pieces,
  ...part
}: PartProps & { partId: string; pieces: Solid[] }) {
  return (
    <group>
      {pieces.map((piece) => (
        <SolidBox
          key={piece.id}
          partId={partId}
          meshName={piece.id}
          centerMm={piece.center}
          sizeMm={piece.size}
          color={COLOR.crush}
          roughness={0.82}
          metalness={0.02}
          opacity={0.42}
          {...part}
        />
      ))}
    </group>
  );
}
