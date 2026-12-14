export function Lights() {
  return (
    <>
      <ambientLight intensity={0.55} />
      <directionalLight
        position={[0.45, 0.72, 0.4]}
        intensity={2.1}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={0.05}
        shadow-camera-far={2.2}
        shadow-camera-left={-0.4}
        shadow-camera-right={0.4}
        shadow-camera-top={0.4}
        shadow-camera-bottom={-0.4}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-0.5, 0.25, -0.35]} intensity={0.45} />
      <hemisphereLight args={["#d5e2ef", "#2a241c", 0.35]} />
    </>
  );
}
