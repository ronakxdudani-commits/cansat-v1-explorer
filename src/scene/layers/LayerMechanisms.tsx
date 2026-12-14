import { layout } from "../../cansat/layout.ts";
import { CrushPad } from "../../components/parts/CrushPad.tsx";
import { Door } from "../../components/parts/Door.tsx";
import { Hinge } from "../../components/parts/Hinge.tsx";
import { LatchBolt, LatchPlaceholder } from "../../components/parts/LatchPlaceholder.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";

export function LayerMechanisms() {
  return (
    <group name="Layer_Mechanisms">
      <PartGroup rigidBodyId="RB_Door" layer="Mechanisms">
        <Door />
        <CrushPad partId="door-crush" pieces={[layout.doorCrush]} />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Hinge" layer="Mechanisms">
        <Hinge />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Latch" layer="Mechanisms">
        <LatchPlaceholder />
      </PartGroup>
      <PartGroup rigidBodyId="RB_LatchBolt" layer="Mechanisms">
        <LatchBolt />
      </PartGroup>
    </group>
  );
}
