import { LayerAnnotations } from "./layers/LayerAnnotations.tsx";
import { LayerAttachment } from "./layers/LayerAttachment.tsx";
import { LayerElectronics } from "./layers/LayerElectronics.tsx";
import { LayerMechanisms } from "./layers/LayerMechanisms.tsx";
import { LayerRover } from "./layers/LayerRover.tsx";
import { LayerStructure } from "./layers/LayerStructure.tsx";

/** Root stays at the origin, unrotated. Product frame and world frame match. */
export function CanSat() {
  return (
    <group name="CanSat_V1" position={[0, 0, 0]} rotation={[0, 0, 0]}>
      <LayerStructure />
      <LayerAttachment />
      <LayerMechanisms />
      <LayerRover />
      <LayerElectronics />
      <LayerAnnotations />
    </group>
  );
}
