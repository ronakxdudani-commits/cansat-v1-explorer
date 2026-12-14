import { Grid } from "@react-three/drei";

/** Reference plane under the hanging vehicle. Contact and impact are a later phase. */
export function Ground() {
  return (
    <group name="GroundReference">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} receiveShadow>
        <planeGeometry args={[4, 4]} />
        <meshStandardMaterial color="#171c24" />
      </mesh>
      <Grid
        position={[0, -0.1195, 0]}
        args={[2, 2]}
        cellSize={0.05}
        cellThickness={0.6}
        cellColor="#314052"
        sectionSize={0.2}
        sectionThickness={1.15}
        sectionColor="#4d6278"
        fadeDistance={2.2}
        infiniteGrid
      />
    </group>
  );
}
