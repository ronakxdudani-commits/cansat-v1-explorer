import { layout } from "../../cansat/layout.ts";
import { BayFloor } from "../../components/parts/BayFloor.tsx";
import { BottomFrame } from "../../components/parts/BottomFrame.tsx";
import { CrushPad } from "../../components/parts/CrushPad.tsx";
import { DoorFrame } from "../../components/parts/DoorFrame.tsx";
import { EnvelopeGhost } from "../../components/parts/EnvelopeGhost.tsx";
import { Longeron } from "../../components/parts/Longeron.tsx";
import { RearPanel } from "../../components/parts/RearPanel.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function LayerStructure() {
  const showEnvelope = useCanSatStore(
    (state) => state.viewMode === "layer" && state.activeLayer === "Annotations",
  );

  return (
    <group name="Layer_Structure">
      <PartGroup rigidBodyId="RB_Envelope" layer="Structure" forceVisible={showEnvelope}>
        <EnvelopeGhost />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Shell" layer="Structure">
        {layout.longerons.map((post) => (
          <Longeron key={post.id} partId={post.id} centerMm={post.center} sizeMm={post.size} />
        ))}
        <BottomFrame />
        <BayFloor />
        <RearPanel />
        <DoorFrame />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Crush_Bottom" layer="Structure">
        <CrushPad partId="crush-bottom" pieces={[layout.crushBottom]} />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Crush_Top" layer="Structure">
        <CrushPad partId="crush-top" pieces={layout.crushTop} />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Crush_PosX" layer="Structure">
        <CrushPad partId="crush-px" pieces={[layout.crushPosX]} />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Crush_NegX" layer="Structure">
        <CrushPad partId="crush-nx" pieces={[layout.crushNegX]} />
      </PartGroup>
    </group>
  );
}
