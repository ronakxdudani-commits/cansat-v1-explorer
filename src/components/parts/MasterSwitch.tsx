import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";
import { SolidBox } from "../shared/SolidBox.tsx";

/** RQ-09: tool-free switch. The cap reaches the outside face. It is not the door latch. */
export function MasterSwitch({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const cap = layout.switchCap.center;
  const shared = { visible, explodedOffset, cutaway, highlighted, position };
  return (
    <group name="master-switch">
      <SolidBox
        partId="master-switch"
        meshName="master-switch-body"
        centerMm={layout.switchBody.center}
        sizeMm={layout.switchBody.size}
        color={COLOR.switchBody}
        metalness={0.3}
        {...shared}
      />
      <SelectableMesh
        partId="master-switch"
        meshName="master-switch-cap"
        color={COLOR.switchCap}
        roughness={0.4}
        metalness={0.15}
        rotation={[0, 0, Math.PI / 2]}
        visible={visible}
        explodedOffset={explodedOffset}
        cutaway={cutaway}
        highlighted={highlighted}
        position={[mm(cap[0]) + position[0], mm(cap[1]) + position[1], mm(cap[2]) + position[2]]}
        geometry={
          <cylinderGeometry
            args={[
              mm(layout.switchCap.size[1] / 2),
              mm(layout.switchCap.size[1] / 2),
              mm(layout.switchCap.size[0]),
              16,
            ]}
          />
        }
      />
    </group>
  );
}
