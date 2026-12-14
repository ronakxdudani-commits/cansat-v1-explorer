import { Html } from "@react-three/drei";
import { LAYER_PRIMARY_PART } from "../../cansat/partsCatalog.ts";
import { PRODUCT_LAYERS, SEQUENCE_STEPS, type CutawayPlane, type ProductLayer } from "../../cansat/types.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";
import { PartPanel } from "./PartPanel.tsx";
import { SimulationControls } from "./SimulationControls.tsx";

const PLANES: CutawayPlane[] = ["+X", "+Y", "+Z"];

const LAYER_NOTE: Record<ProductLayer, string> = {
  Structure: "Shell, pads, frame",
  Attachment: "Eye, plate, bulkhead",
  Mechanisms: "Door and M1 latch",
  Rover: "Chassis, wheels, egg",
  Electronics: "Battery and placeholders",
  Annotations: "Callouts and load paths",
};

export function Hud() {
  const viewMode = useCanSatStore((state) => state.viewMode);
  const activeLayer = useCanSatStore((state) => state.activeLayer);
  const explodedAmount = useCanSatStore((state) => state.explodedAmount);
  const cutawayEnabled = useCanSatStore((state) => state.cutawayEnabled);
  const cutawayPlane = useCanSatStore((state) => state.cutawayPlane);
  const currentSequenceStep = useCanSatStore((state) => state.currentSequenceStep);
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const showLabels = useCanSatStore((state) => state.showLabels);
  const showLoadPaths = useCanSatStore((state) => state.showLoadPaths);
  const showComZone = useCanSatStore((state) => state.showComZone);
  const showDimensions = useCanSatStore((state) => state.showDimensions);
  const wireframe = useCanSatStore((state) => state.wireframe);
  const setViewMode = useCanSatStore((state) => state.setViewMode);
  const setActiveLayer = useCanSatStore((state) => state.setActiveLayer);
  const selectPart = useCanSatStore((state) => state.selectPart);
  const setExplodedAmount = useCanSatStore((state) => state.setExplodedAmount);
  const setCutawayEnabled = useCanSatStore((state) => state.setCutawayEnabled);
  const setCutawayPlane = useCanSatStore((state) => state.setCutawayPlane);

  const hold = (event: { stopPropagation: () => void }) => {
    event.stopPropagation();
  };

  const onLayer = (layer: ProductLayer) => {
    if (viewMode === "assembly") {
      selectPart(LAYER_PRIMARY_PART[layer]);
      return;
    }
    setActiveLayer(layer);
  };

  return (
    <Html fullscreen prepend pointerEvents="none" wrapperClass="hud-anchor" zIndexRange={[80, 0]}>
      <div className="hud">
        <header className="chip">
          <strong>150 × 150 × 200 mm</strong>
          <span>RQ-01 · hanging attitude</span>
        </header>

        <section className="panel panel-left" onPointerDown={hold}>
          <p className="eyebrow">DeTerrA CanSat</p>
          <h1>Version 1</h1>
          <div className="mode" role="group" aria-label="View mode">
            <button
              type="button"
              className={viewMode === "assembly" ? "on" : ""}
              onClick={() => setViewMode("assembly")}
            >
              Assembly
            </button>
            <button
              type="button"
              className={viewMode === "layer" ? "on" : ""}
              onClick={() => setViewMode("layer")}
            >
              Layer
            </button>
          </div>
          <p className="hint">
            {viewMode === "assembly"
              ? "The whole vehicle stays visible. A layer name selects its main part."
              : "A layer name hides the others. Annotations stay up while their toggles are on."}
          </p>
          <SimulationControls />

          <div className="layers" role="listbox" aria-label="Layers">
            <button
              type="button"
              className={activeLayer === "All" ? "layer on" : "layer"}
              onClick={() => {
                setActiveLayer("All");
                if (viewMode === "assembly") selectPart(null);
              }}
            >
              <span>All</span>
              <small>Full vehicle</small>
            </button>
            {PRODUCT_LAYERS.map((layer) => (
              <button
                key={layer}
                type="button"
                className={viewMode === "layer" && activeLayer === layer ? "layer on" : "layer"}
                onClick={() => onLayer(layer)}
              >
                <span>{layer}</span>
                <small>{LAYER_NOTE[layer]}</small>
              </button>
            ))}
          </div>

          <label className="slider">
            <span>Exploded view <b>{explodedAmount.toFixed(2)}</b></span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={explodedAmount}
              disabled={simulationMode}
              aria-label="Exploded view"
              onPointerDown={hold}
              onChange={(event) => setExplodedAmount(Number(event.target.value))}
            />
          </label>
          {simulationMode ? (
            <p className="hint">Explode is off during simulation. Leave simulation mode to use it.</p>
          ) : null}
          {!simulationMode && explodedAmount >= 0.02 ? (
            <p className="hint">Station callouts and load-path arrows belong to the assembled vehicle.</p>
          ) : null}

          <div className="row">
            <button type="button" className={cutawayEnabled ? "on" : ""} onClick={() => setCutawayEnabled(!cutawayEnabled)}>
              Cutaway
            </button>
            {PLANES.map((plane) => (
              <button
                key={plane}
                type="button"
                className={cutawayEnabled && cutawayPlane === plane ? "on" : ""}
                onClick={() => {
                  setCutawayPlane(plane);
                  setCutawayEnabled(true);
                }}
              >
                {plane}
              </button>
            ))}
          </div>

          <div className="toggles">
            <Toggle label="Labels" on={showLabels} flag="showLabels" />
            <Toggle label="Load paths" on={showLoadPaths} flag="showLoadPaths" />
            <Toggle label="CoM zone" on={showComZone} flag="showComZone" />
            <Toggle label="Dimensions" on={showDimensions} flag="showDimensions" />
            <Toggle label="Wireframe" on={wireframe} flag="wireframe" />
          </div>
        </section>

        <PartPanel />

        <footer className="sequence" onPointerDown={hold}>
          <span className="seq-label">{simulationMode ? "Simulation" : "Simulation off"}</span>
          <ol>
            {SEQUENCE_STEPS.map((step) => (
              <li
                key={step}
                className={step === currentSequenceStep ? "current" : ""}
                aria-current={step === currentSequenceStep ? "step" : undefined}
              >
                {step.replace("_", " ")}
              </li>
            ))}
          </ol>
        </footer>
      </div>
    </Html>
  );
}

function Toggle({
  label,
  on,
  flag,
}: {
  label: string;
  on: boolean;
  flag: "showLabels" | "showLoadPaths" | "showComZone" | "showDimensions" | "wireframe";
}) {
  const toggle = useCanSatStore((state) => state.toggle);
  return (
    <button type="button" className={on ? "on" : ""} onClick={() => toggle(flag)} aria-pressed={on}>
      {label}
    </button>
  );
}
