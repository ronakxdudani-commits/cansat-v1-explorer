import { layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";
import { SolidBox } from "../shared/SolidBox.tsx";
import type { PartProps } from "../shared/SelectableMesh.tsx";

/** M3 tie. The strand hides when the burn timer finishes. The resistor stays. */
export function BurnTie(props: PartProps) {
  const mechanism = useCanSatStore((state) => state.mechanism);
  const parted = useCanSatStore((state) => state.telemetry.latch === "parted");
  const tieVisible = props.visible !== false && !(mechanism === "M3" && parted);

  return (
    <group name="burn-tie-group">
      <SolidBox
        partId="burn-tie"
        centerMm={layout.burnTie.center}
        sizeMm={layout.burnTie.size}
        color={COLOR.spring}
        metalness={0.2}
        roughness={0.45}
        {...props}
        visible={tieVisible}
      />
      <SolidBox
        partId="burn-resistor"
        centerMm={layout.burnResistor.center}
        sizeMm={layout.burnResistor.size}
        color={COLOR.servo}
        {...props}
      />
    </group>
  );
}
