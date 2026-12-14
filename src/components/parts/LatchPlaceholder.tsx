import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { mm } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "../shared/SelectableMesh.tsx";
import { SolidBox } from "../shared/SolidBox.tsx";

/**
 * M1 placeholder, shown engaged and closed.
 * The bolt is in shear in the guide. The servo can only pull it. No radio path (RS-08).
 * Impact load does not pass through these parts.
 */
export function LatchPlaceholder({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const spring = layout.latchSpring.center;
  const coils = [0, 1, 2, 3, 4].map((index) => spring[2] - 4 + index * 2);
  const shared = { visible, explodedOffset, cutaway, highlighted, position };

  return (
    <group name="latch">
      <SolidBox
        partId="latch-guide"
        centerMm={layout.latchGuide.center}
        sizeMm={layout.latchGuide.size}
        color={COLOR.latch}
        {...shared}
      />
      {coils.map((z) => (
        <SelectableMesh
          key={z}
          partId="latch-spring"
          color={COLOR.spring}
          metalness={0.55}
          roughness={0.35}
          rotation={[Math.PI / 2, 0, 0]}
          position={[mm(spring[0]) + position[0], mm(spring[1]) + position[1], mm(z) + position[2]]}
          geometry={<torusGeometry args={[mm(3), mm(0.55), 8, 16]} />}
          visible={visible}
          explodedOffset={explodedOffset}
          cutaway={cutaway}
          highlighted={highlighted}
        />
      ))}
      <SolidBox
        partId="latch-servo"
        centerMm={layout.latchServo.center}
        sizeMm={layout.latchServo.size}
        color={COLOR.servo}
        metalness={0.4}
        roughness={0.45}
        {...shared}
      />
    </group>
  );
}

/** RQ-10: engaged until DEPLOY. The mesh name stays latch-bolt. The body is RB_LatchBolt. */
export function LatchBolt({
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
}: PartProps) {
  const center = layout.latchBolt.center;
  return (
    <SelectableMesh
      partId="latch-bolt"
      meshName="latch-bolt"
      color={COLOR.nut}
      metalness={0.7}
      roughness={0.28}
      rotation={[Math.PI / 2, 0, 0]}
      visible={visible}
      explodedOffset={explodedOffset}
      cutaway={cutaway}
      highlighted={highlighted}
      position={[mm(center[0]) + position[0], mm(center[1]) + position[1], mm(center[2]) + position[2]]}
      geometry={
        <cylinderGeometry
          args={[
            mm(layout.latchBolt.size[0] / 2),
            mm(layout.latchBolt.size[0] / 2),
            mm(layout.latchBolt.size[2]),
            12,
          ]}
        />
      }
    />
  );
}
