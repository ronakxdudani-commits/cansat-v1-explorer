import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { BackingPlate } from "../../components/parts/BackingPlate.tsx";
import { Eyebolt } from "../../components/parts/Eyebolt.tsx";
import { TopBulkhead } from "../../components/parts/TopBulkhead.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";
import { SolidBox } from "../../components/shared/SolidBox.tsx";

export function LayerAttachment() {
  return (
    <group name="Layer_Attachment">
      <PartGroup rigidBodyId="RB_TopBulkhead" layer="Attachment">
        <TopBulkhead />
      </PartGroup>
      <PartGroup rigidBodyId="RB_BackingPlate" layer="Attachment">
        <BackingPlate />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Eyebolt" layer="Attachment">
        <Eyebolt />
      </PartGroup>
      {/* RQ-11: crush under the plate so an eye-first landing does not punch into the bay. */}
      <PartGroup rigidBodyId="RB_TopCrushWasher" layer="Attachment">
        <SolidBox
          partId="top-crush-washer"
          centerMm={layout.washer.center}
          sizeMm={layout.washer.size}
          color={COLOR.washer}
          roughness={0.84}
          metalness={0.02}
        />
      </PartGroup>
    </group>
  );
}
