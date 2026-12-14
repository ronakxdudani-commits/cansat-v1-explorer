import { useMemo } from "react";
import * as THREE from "three";
import { useCanSatStore } from "../../store/useCanSatStore.ts";

/**
 * World-space planes. The CanSat root stays at the origin with no rotation,
 * so product-frame metres and world metres are the same.
 * Three.js discards the half-space where `normal · point + constant < 0`.
 * A normal of −X and constant 0 discards +X, which is the default section
 * through the eyebolt axis.
 */
export function useClippingPlanes(enabled: boolean): THREE.Plane[] | undefined {
  const cutawayEnabled = useCanSatStore((state) => state.cutawayEnabled);
  const plane = useCanSatStore((state) => state.cutawayPlane);

  return useMemo(() => {
    if (!enabled || !cutawayEnabled) return undefined;
    const normal =
      plane === "+X"
        ? new THREE.Vector3(-1, 0, 0)
        : plane === "+Y"
          ? new THREE.Vector3(0, -1, 0)
          : new THREE.Vector3(0, 0, -1);
    return [new THREE.Plane(normal, 0)];
  }, [enabled, cutawayEnabled, plane]);
}
