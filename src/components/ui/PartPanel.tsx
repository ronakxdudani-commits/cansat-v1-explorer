import { partInfo } from "../../cansat/partsCatalog.ts";
import { estimateCom } from "../../cansat/massEstimate.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function PartPanel() {
  const selectedPart = useCanSatStore((state) => state.selectedPart);
  const selectPart = useCanSatStore((state) => state.selectPart);
  const info = selectedPart ? partInfo(selectedPart) : undefined;
  const estimate = estimateCom();

  return (
    <aside className="panel panel-right">
      {info ? (
        <>
          <div className="panel-head">
            <p className="eyebrow">{info.layer}</p>
            <button type="button" className="text-button" onClick={() => selectPart(null)}>
              Clear
            </button>
          </div>
          <h2>{info.name}</h2>
          <p className="rule">{info.rule}</p>
          <p className="numbers">{info.numbers}</p>
          <p className="summary">{info.summary}</p>
          {info.id === "com-zone" ? (
            <p className="summary">
              Placeholder estimate: {estimate.radialMm.toFixed(1)} mm from the axis, budget{" "}
              {estimate.budgetGrams} g excluding the egg. Not a measurement.
            </p>
          ) : null}
        </>
      ) : (
        <>
          <p className="eyebrow">Selection</p>
          <h2>Click a part</h2>
          <p className="summary">
            The side panel names the part, the Mission Guide rule it answers, and why it is shaped this way.
            Orbit, zoom, and pan the view. Drag a slider only on the slider.
          </p>
        </>
      )}
    </aside>
  );
}
