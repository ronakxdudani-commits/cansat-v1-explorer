import type { Vec3 } from "../../cansat/types.ts";
import { mm, mmVec } from "../../cansat/units.ts";
import { SelectableMesh, type PartProps } from "./SelectableMesh.tsx";

type SolidBoxProps = PartProps & {
  partId: string;
  meshName?: string;
  centerMm: Vec3;
  sizeMm: Vec3;
  color: string;
  metalness?: number;
  roughness?: number;
  allowWireframe?: boolean;
  opacity?: number;
  rotation?: [number, number, number];
};

export function SolidBox({
  partId,
  meshName,
  centerMm,
  sizeMm,
  color,
  metalness,
  roughness,
  allowWireframe,
  opacity,
  rotation,
  position = [0, 0, 0],
  visible,
  explodedOffset = [0, 0, 0],
  cutaway,
  highlighted,
}: SolidBoxProps) {
  const center = mmVec(centerMm);
  return (
    <SelectableMesh
      partId={partId}
      meshName={meshName}
      position={[
        center[0] + position[0],
        center[1] + position[1],
        center[2] + position[2],
      ]}
      visible={visible}
      explodedOffset={explodedOffset}
      cutaway={cutaway}
      highlighted={highlighted}
      color={color}
      metalness={metalness}
      roughness={roughness}
      allowWireframe={allowWireframe}
      opacity={opacity}
      rotation={rotation}
      geometry={<boxGeometry args={[mm(sizeMm[0]), mm(sizeMm[1]), mm(sizeMm[2])]} />}
    />
  );
}
