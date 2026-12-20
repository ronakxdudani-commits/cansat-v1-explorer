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
  active = true,
  children,
}: {
  rigidBodyId: string;
  layer: ProductLayer;
  forceVisible?: boolean;
  /** False hides this mechanism without unmounting it. */
  active?: boolean;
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

  useEffect(() => {
    const object = ref.current;
    if (!object || simulationMode) return;
    // The physics weld writes a world pose onto this group. Put the static explorer back.
    object.position.set(position[0], position[1], position[2]);
    object.quaternion.identity();
    object.scale.set(1, 1, 1);
  }, [simulationMode, position[0], position[1], position[2]]);

  return (
    <group
      ref={ref}
      name={rigidBodyId}
      {...(simulationMode ? {} : { position })}
      visible={(forceVisible || layerVisible) && active}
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
