import { HALF } from "../../cansat/dimensions.ts";
import { frame, layout } from "../../cansat/layout.ts";
import { COLOR } from "../../cansat/materials.ts";
import type { Vec3 } from "../../cansat/types.ts";
import { ComCylinder } from "../../components/viz/ComCylinder.tsx";
import { DimensionCallout } from "../../components/viz/DimensionCallout.tsx";
import { LoadArrow } from "../../components/viz/LoadArrow.tsx";
import { PartLabel } from "../../components/viz/PartLabel.tsx";
import { useEffect, useRef } from "react";
import type { Group } from "three";
import { useAnnotationsVisible } from "../../components/shared/useLayerVisible.ts";
import { bindVisual } from "../../simulation/visuals.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

export function LayerAnnotations() {
  const ref = useRef<Group>(null);
  const visible = useAnnotationsVisible();
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const showDimensions = useCanSatStore((state) => state.showDimensions);
  const showLoadPaths = useCanSatStore((state) => state.showLoadPaths);
  const showComZone = useCanSatStore((state) => state.showComZone);
  const assembled = useCanSatStore((state) => state.explodedAmount < 0.02);
  const post = layout.longerons[0];
  const postTop: Vec3 = [post.center[0], post.center[1] + post.size[1] / 2, post.center[2]];
  const postBottom: Vec3 = [post.center[0], post.center[1] - post.size[1] / 2, post.center[2]];
  const doorY = layout.doorPanel.center[1];

  useEffect(() => {
    bindVisual("Layer_Annotations", ref.current);
    return () => bindVisual("Layer_Annotations", null);
  }, []);

  useEffect(() => {
    if (!simulationMode && ref.current) {
      ref.current.position.set(0, 0, 0);
      ref.current.quaternion.identity();
    }
  }, [simulationMode]);

  return (
    <group ref={ref} name="Layer_Annotations" visible={visible}>
      {showComZone ? <ComCylinder /> : null}

      {showDimensions ? (
        <group>
          <DimensionCallout a={[-HALF.x, -HALF.y - 28, HALF.z + 36]} b={[HALF.x, -HALF.y - 28, HALF.z + 36]} label="150 mm" />
          <DimensionCallout a={[HALF.x + 28, -HALF.y, HALF.z + 28]} b={[HALF.x + 28, HALF.y, HALF.z + 28]} label="150 mm high" />
          <DimensionCallout a={[HALF.x + 28, -HALF.y - 28, -HALF.z]} b={[HALF.x + 28, -HALF.y - 28, HALF.z]} label="200 mm" />
          {assembled ? (
            <group>
              <DimensionCallout a={[-HALF.x, 132, 55]} b={[0, 132, 55]} label="75 mm across" />
              <DimensionCallout a={[-96, 8, -HALF.z]} b={[-96, 8, 0]} label="100 mm along" />
              <DimensionCallout a={[58, HALF.y, 62]} b={[58, frame.eyeCenter[1], 62]} label="+12 mm" />
              <DimensionCallout a={[96, 46, -30]} b={[112, 46, -30]} label="R15 mm" />
            </group>
          ) : null}
        </group>
      ) : null}

      {showLoadPaths && assembled ? (
        <group name="LoadPaths">
          <LoadArrow
            from={[0, 96, 0]}
            to={[0, 68, 0]}
            color={COLOR.hang}
            label="Hang: eye → bulkhead"
            labelAt={[-78, 140, 10]}
          />
          {layout.longerons.map((item) => (
            <LoadArrow
              key={item.id}
              from={[0, 64, 0]}
              to={[item.center[0], item.center[1] + item.size[1] / 2, item.center[2]]}
              color={COLOR.hang}
            />
          ))}
          <LoadArrow
            from={postTop}
            to={postBottom}
            color={COLOR.hang}
            label="Longeron → frame"
            labelAt={[HALF.x + 28, 10, HALF.z]}
          />
          <LoadArrow from={postBottom} to={[0, postBottom[1], 0]} color={COLOR.hang} />
          <LoadArrow
            from={[0, -102, 0]}
            to={[0, -HALF.y, 0]}
            color={COLOR.impact}
            label="Ground → crush"
            labelAt={[-55, -96, 36]}
          />
          <LoadArrow from={[0, -70, 0]} to={[0, layout.bayFloor.center[1], 0]} color={COLOR.impact} />
          <LoadArrow
            from={[0, doorY, 118]}
            to={[0, doorY, HALF.z]}
            color={COLOR.impact}
            label="Door crush → frame"
            labelAt={[48, doorY + 28, 124]}
          />
        </group>
      ) : null}

      <PartLabel partId="eyebolt" at={[78, 130, 70]} text="Eyebolt" />
      <PartLabel
        partId="latch-bolt"
        at={[78, layout.latchBolt.center[1] + 24, 70]}
        text="Latch · no impact load"
      />
      <PartLabel partId="door" at={[36, doorY - 36, HALF.z + 42]} text="Door · closed" />
      <PartLabel partId="rover-chassis" at={[-HALF.x - 24, -8, 20]} text="Rover" />
      <PartLabel partId="egg" at={[HALF.x + 16, layout.egg.center[1], 10]} text="Egg" />
      <PartLabel partId="battery" at={[HALF.x + 16, layout.battery.center[1], -10]} text="Battery" />
      <PartLabel partId="master-switch" at={[-HALF.x - 28, layout.switchCap.center[1] + 24, layout.switchCap.center[2]]} text="Master switch" />
    </group>
  );
}
