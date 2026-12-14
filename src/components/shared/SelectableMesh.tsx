import { useState, type ReactNode } from "react";
import * as THREE from "three";
import { useCanSatStore } from "../../store/useCanSatStore.ts";
import { useClippingPlanes } from "./useClippingPlanes.ts";

const NO_CLIP: THREE.Plane[] = [];

/** Props every major part accepts. Positions are metres. explodedOffset is metres. */
export type PartProps = {
  position?: [number, number, number];
  visible?: boolean;
  explodedOffset?: [number, number, number];
  cutaway?: boolean;
  highlighted?: boolean;
};

type SelectableMeshProps = PartProps & {
  partId: string;
  meshName?: string;
  color: string;
  metalness?: number;
  roughness?: number;
  allowWireframe?: boolean;
  clip?: boolean;
  castShadow?: boolean;
  opacity?: number;
  geometry: ReactNode;
  rotation?: [number, number, number];
  scale?: [number, number, number];
};

export function SelectableMesh({
  partId,
  meshName,
  position = [0, 0, 0],
  visible = true,
  explodedOffset = [0, 0, 0],
  cutaway = true,
  highlighted = false,
  color,
  metalness = 0.16,
  roughness = 0.55,
  allowWireframe = true,
  clip = true,
  castShadow = true,
  opacity = 1,
  geometry,
  rotation,
  scale,
}: SelectableMeshProps) {
  const selected = useCanSatStore((state) => state.selectedPart === partId);
  const wireframe = useCanSatStore((state) => state.wireframe);
  const selectPart = useCanSatStore((state) => state.selectPart);
  const [hovered, setHovered] = useState(false);
  const planes = useClippingPlanes(clip && cutaway);
  // An undefined prop is ignored, so a turned-off cutaway would keep the old planes.
  const clipPlanes = planes ?? NO_CLIP;
  const hot = highlighted || selected || hovered;

  if (!visible) return null;

  const placed: [number, number, number] = [
    position[0] + explodedOffset[0],
    position[1] + explodedOffset[1],
    position[2] + explodedOffset[2],
  ];

  return (
    <mesh
      name={meshName ?? partId}
      position={placed}
      rotation={rotation}
      scale={scale}
      castShadow={castShadow}
      receiveShadow
      userData={{ partId, collider: true, colliderName: `COL_${partId}` }}
      onClick={(event) => {
        event.stopPropagation();
        selectPart(partId);
      }}
      onPointerOver={(event) => {
        event.stopPropagation();
        setHovered(true);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = "auto";
      }}
    >
      {geometry}
      <meshStandardMaterial
        color={color}
        emissive={hot ? color : "#000000"}
        emissiveIntensity={selected || highlighted ? 0.42 : hovered ? 0.16 : 0}
        metalness={metalness}
        roughness={roughness}
        wireframe={allowWireframe && wireframe}
        transparent={opacity < 1}
        opacity={opacity}
        depthWrite={opacity >= 1}
        clippingPlanes={clipPlanes}
        side={planes || opacity < 1 ? THREE.DoubleSide : THREE.FrontSide}
        polygonOffset
        polygonOffsetFactor={1}
        polygonOffsetUnits={1}
      />
    </mesh>
  );
}
