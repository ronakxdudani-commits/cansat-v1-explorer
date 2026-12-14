import { evaluateDesign } from "../../cansat/designFeedback.ts";
import { DROP_HEIGHT_MAX_M, DROP_HEIGHT_MIN_M } from "../../cansat/simulationConfig.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function SimulationControls() {
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const simStatus = useCanSatStore((state) => state.simStatus);
  const step = useCanSatStore((state) => state.currentSequenceStep);
  const dropHeightM = useCanSatStore((state) => state.dropHeightM);
  const powerOn = useCanSatStore((state) => state.powerOn);
  const telemetry = useCanSatStore((state) => state.telemetry);
  const overrides = useCanSatStore((state) => state.designOverrides);
  const setSimulationMode = useCanSatStore((state) => state.setSimulationMode);
  const startDrop = useCanSatStore((state) => state.startDrop);
  const pauseSim = useCanSatStore((state) => state.pauseSim);
  const resumeSim = useCanSatStore((state) => state.resumeSim);
  const resetSim = useCanSatStore((state) => state.resetSim);
  const setDropHeight = useCanSatStore((state) => state.setDropHeight);
  const setPowerOn = useCanSatStore((state) => state.setPowerOn);
  const setDesignOverride = useCanSatStore((state) => state.setDesignOverride);

  const report = evaluateDesign(overrides);
  const atPad = step === "PAD" && simStatus === "idle";
  const hold = (event: { stopPropagation: () => void }) => event.stopPropagation();

  return (
    <div className="sim-block">
      <p className="eyebrow">Full mission</p>
      <button
        type="button"
        className={simulationMode ? "on" : ""}
        onClick={() => setSimulationMode(!simulationMode)}
      >
        {simulationMode ? "Simulation on" : "Simulation mode"}
      </button>
      {simulationMode ? (
        <>
          <div className="row">
            <button type="button" disabled={!atPad} onClick={startDrop}>
              Start drop
            </button>
            {simStatus === "running" ? (
              <button type="button" onClick={pauseSim}>
                Pause
              </button>
            ) : (
              <button type="button" disabled={simStatus !== "paused"} onClick={resumeSim}>
                Resume
              </button>
            )}
            <button type="button" onClick={resetSim}>
              Reset
            </button>
          </div>
          <label className="slider">
            <span>
              Drop height <b>{dropHeightM.toFixed(0)} m</b>
            </span>
            <input
              type="range"
              min={DROP_HEIGHT_MIN_M}
              max={DROP_HEIGHT_MAX_M}
              step={1}
              value={dropHeightM}
              disabled={!atPad}
              aria-label="Drop height"
              onPointerDown={hold}
              onChange={(event) => setDropHeight(Number(event.target.value))}
            />
          </label>
          <button type="button" className={powerOn ? "on" : ""} onClick={() => setPowerOn(!powerOn)}>
            {powerOn ? "Power on" : "Power cut"}
          </button>
          {telemetry.failShut ? <p className="hint">Fail-shut: the spring holds the bolt. The door stays closed.</p> : null}
          <dl className="telemetry">
            <div>
              <dt>Altitude</dt>
              <dd>{telemetry.altitudeM.toFixed(1)} m</dd>
            </div>
            <div>
              <dt>Vertical speed</dt>
              <dd>{telemetry.verticalSpeed.toFixed(1)} m/s</dd>
            </div>
            <div>
              <dt>Peak g</dt>
              <dd>{telemetry.peakG.toFixed(0)}</dd>
            </div>
            <div>
              <dt>Rough placeholder estimate</dt>
              <dd>{telemetry.crushEstimateG.toFixed(0)} g</dd>
            </div>
            <div>
              <dt>Door</dt>
              <dd>{telemetry.door}</dd>
            </div>
            <div>
              <dt>Bolt</dt>
              <dd>{telemetry.boltEngaged ? "engaged" : "clear"}</dd>
            </div>
            <div>
              <dt>Rover</dt>
              <dd>{telemetry.rover}</dd>
            </div>
          </dl>
          <label className="slider">
            <span>
              Crush thickness <b>{report.crushMm.toFixed(1)} mm</b>
            </span>
            <input
              type="range"
              min={-4}
              max={8}
              step={0.5}
              value={overrides.crushDeltaMm}
              aria-label="Crush thickness change"
              onPointerDown={hold}
              onChange={(event) => setDesignOverride("crushDeltaMm", Number(event.target.value))}
            />
          </label>
          <label className="slider">
            <span>
              CoM offset <b>{overrides.comOffsetMm.toFixed(0)} mm</b>
            </span>
            <input
              type="range"
              min={-20}
              max={20}
              step={1}
              value={overrides.comOffsetMm}
              aria-label="Centre of mass offset"
              onPointerDown={hold}
              onChange={(event) => setDesignOverride("comOffsetMm", Number(event.target.value))}
            />
          </label>
          <label className="slider">
            <span>
              Door clearance <b>{overrides.doorClearanceMm.toFixed(1)} mm</b>
            </span>
            <input
              type="range"
              min={-2}
              max={2}
              step={0.1}
              value={overrides.doorClearanceMm}
              aria-label="Door clearance change"
              onPointerDown={hold}
              onChange={(event) => setDesignOverride("doorClearanceMm", Number(event.target.value))}
            />
          </label>
          <p className="numbers">
            CoM {report.comRadiusMm.toFixed(1)} mm · {report.budgetGrams.toFixed(0)} g excl. egg
          </p>
          {report.violations.map((line) => (
            <p key={line} className="violation">
              {line}
            </p>
          ))}
          {report.notes.map((line) => (
            <p key={line} className="hint">
              {line}
            </p>
          ))}
        </>
      ) : (
        <p className="hint">Turns on the drop. The static model stays as it is until then.</p>
      )}
    </div>
  );
}
