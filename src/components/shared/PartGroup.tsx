import { useEffect, useRef, type ReactNode } from "react";
import type { Group } from "three";
import { explosionOffset } from "../../cansat/explosion.ts";
import type { ProductLayer } from "../../cansat/types.ts";
import { mmVec } from "../../cansat/units.ts";
import { bindVisual } from "../../simulation/visuals.ts";
import { useCanSatStore } from "../../store/useCanSatStore.ts";
import { useLayerVisible } from "./useLayerVisible.ts";

/**
 * One future rigid body. Explode offset moves the whole group, so children
 * stay fixed relative to each other. Layer visibility does not unmount meshes.
 */
export function PartGroup({
  rigidBodyId,
  layer,
  forceVisible = false,
  children,
}: {
  rigidBodyId: string;
  layer: ProductLayer;
  forceVisible?: boolean;
  children: ReactNode;
}) {
  const amount = useCanSatStore((state) => state.explodedAmount);
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const layerVisible = useLayerVisible(layer);
  const ref = useRef<Group>(null);
  const offset = explosionOffset(rigidBodyId);
  const position = mmVec([
    offset[0] * (simulationMode ? 0 : amount),
    offset[1] * (simulationMode ? 0 : amount),
    offset[2] * (simulationMode ? 0 : amount),
  ]);

  useEffect(() => {
    bindVisual(rigidBodyId, ref.current);
    return () => bindVisual(rigidBodyId, null);
  }, [rigidBodyId]);

  return (
    <group
      ref={ref}
      name={rigidBodyId}
      {...(simulationMode ? {} : { position })}
      visible={forceVisible || layerVisible}
      userData={{
        rigidBodyId,
        layer,
        collider: rigidBodyId !== "RB_Envelope",
      }}
    >
      {children}
    </group>
  );
}
