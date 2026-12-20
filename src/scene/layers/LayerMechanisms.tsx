import { layout } from "../../cansat/layout.ts";
import { BurnTie } from "../../components/parts/BurnTie.tsx";
import { CrushPad } from "../../components/parts/CrushPad.tsx";
import { Door } from "../../components/parts/Door.tsx";
import { Hinge } from "../../components/parts/Hinge.tsx";
import { HookLatch } from "../../components/parts/HookLatch.tsx";
import { LatchBolt, LatchPlaceholder } from "../../components/parts/LatchPlaceholder.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function LayerMechanisms() {
  const mechanism = useCanSatStore((state) => state.mechanism);
  return (
    <group name="Layer_Mechanisms">
      <PartGroup rigidBodyId="RB_Door" layer="Mechanisms">
        <Door />
        <CrushPad partId="door-crush" pieces={[layout.doorCrush]} />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Hinge" layer="Mechanisms">
        <Hinge />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Latch" layer="Mechanisms" active={mechanism === "M1"}>
        <LatchPlaceholder />
      </PartGroup>
      <PartGroup rigidBodyId="RB_LatchBolt" layer="Mechanisms" active={mechanism === "M1"}>
        <LatchBolt />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Hook" layer="Mechanisms" active={mechanism === "M2"}>
        <HookLatch />
      </PartGroup>
      <PartGroup rigidBodyId="RB_BurnTie" layer="Mechanisms" active={mechanism === "M3"}>
        <BurnTie />
      </PartGroup>
    </group>
  );
}
