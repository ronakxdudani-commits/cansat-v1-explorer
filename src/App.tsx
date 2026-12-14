import { useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { Scene } from "./scene/Scene.tsx";
import type { CutawayPlane, LayerId, ViewMode } from "./cansat/types.ts";
import { PRODUCT_LAYERS } from "./cansat/types.ts";
import { useCanSatStore } from "./store/useCanSatStore.ts";

function applyQuery(): void {
  const params = new URLSearchParams(window.location.search);
  const store = useCanSatStore.getState();
  const cutaway = params.get("cutaway");
  if (cutaway === "+X" || cutaway === "+Y" || cutaway === "+Z") {
    store.setCutawayPlane(cutaway as CutawayPlane);
    store.setCutawayEnabled(true);
  }
  const explode = Number(params.get("explode"));
  if (Number.isFinite(explode) && explode > 0) store.setExplodedAmount(explode);
  const mode = params.get("mode");
  if (mode === "assembly" || mode === "layer") store.setViewMode(mode as ViewMode);
  const layer = params.get("layer");
  if (layer === "All" || PRODUCT_LAYERS.includes(layer as (typeof PRODUCT_LAYERS)[number])) {
    store.setActiveLayer(layer as LayerId);
  }
  if (params.get("sim") === "1") store.setSimulationMode(true);
  if (params.get("drop") === "1") store.startDrop();
}

export default function App() {
  useEffect(() => {
    applyQuery();
  }, []);
  return (
    <div className="app">
      <Canvas
        camera={{ position: [0.36, 0.2, 0.42], fov: 34, near: 0.02, far: 300 }}
        shadows
        dpr={[1, 2]}
        gl={{ localClippingEnabled: true, antialias: true }}
        onPointerMissed={() => {
          useCanSatStore.getState().selectPart(null);
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
