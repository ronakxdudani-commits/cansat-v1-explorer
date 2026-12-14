import type { ProductLayer } from "../../cansat/types.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

/** Assembly mode shows every product layer. Layer mode shows the active one, or all of them. */
export function useLayerVisible(layer: ProductLayer): boolean {
  const viewMode = useCanSatStore((state) => state.viewMode);
  const activeLayer = useCanSatStore((state) => state.activeLayer);
  if (viewMode === "assembly") return true;
  return activeLayer === "All" || activeLayer === layer;
}

/** Callouts stay available in Layer mode unless every annotation toggle is off. */
export function useAnnotationsVisible(): boolean {
  const activeLayer = useCanSatStore((state) => state.activeLayer);
  const showLabels = useCanSatStore((state) => state.showLabels);
  const showDimensions = useCanSatStore((state) => state.showDimensions);
  const showLoadPaths = useCanSatStore((state) => state.showLoadPaths);
  const showComZone = useCanSatStore((state) => state.showComZone);
  return activeLayer === "Annotations" || showLabels || showDimensions || showLoadPaths || showComZone;
}
