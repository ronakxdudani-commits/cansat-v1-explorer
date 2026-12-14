import { EGG_MM } from "../../cansat/dimensions.ts";
import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";

/** RQ-03: chicken-egg size, centred on the eyebolt axis. Not counted in the 900 g limit. */
export function Egg({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const center = layout.egg.center;
  return (
    <SelectableMesh
      partId="egg"
      color={COLOR.egg}
      roughness={0.42}
      metalness={0.04}
      allowWireframe={false}
      visible={visible}
      explodedOffset={explodedOffset}
      cutaway={cutaway}
      highlighted={highlighted}
      position={[mm(center[0]) + position[0], mm(center[1]) + position[1], mm(center[2]) + position[2]]}
      scale={[EGG_MM.diameter / 2, EGG_MM.diameter / 2, EGG_MM.length / 2]}
      geometry={<sphereGeometry args={[mm(1), 40, 28]} />}
    />
  );
}
