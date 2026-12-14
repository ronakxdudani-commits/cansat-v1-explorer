import { Html } from "@react-three/drei";
import { partInfo } from "../../cansat/partsCatalog.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { mmVec } from "../../cansat/units.ts";
import { useLayerVisible } from "../shared/useLayerVisible.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function PartLabel({ partId, at, text }: { partId: string; at: Vec3; text: string }) {
  const info = partInfo(partId);
  const showLabels = useCanSatStore((state) => state.showLabels);
  const selectPart = useCanSatStore((state) => state.selectPart);
  const ownerVisible = useLayerVisible(info?.layer ?? "Structure");

  if (!info || !showLabels || !ownerVisible) return null;

  return (
    <Html position={mmVec(at)} center distanceFactor={0.55} zIndexRange={[30, 0]} style={{ pointerEvents: "none" }}>
      <button
        type="button"
        className="tag"
        onClick={(event) => {
          event.stopPropagation();
          selectPart(partId);
        }}
      >
        {text}
      </button>
    </Html>
  );
}
