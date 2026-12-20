import { Component, Suspense, useEffect, type ReactNode } from "react";
import { useThree } from "@react-three/fiber";
import { Environment, GizmoHelper, GizmoViewport, OrbitControls } from "@react-three/drei";
import { CanSat } from "./CanSat.tsx";
import { Ground } from "./Ground.tsx";
import { Lights } from "./Lights.tsx";
import { Hud } from "../components/ui/Hud.tsx";
import { SimulationWorld } from "../simulation/SimulationWorld.tsx";
import { useCanSatStore } from "../store/useCanSatStore.ts";

class QuietBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}

export function Scene() {
  const simulationMode = useCanSatStore((state) => state.simulationMode);
  const camera = useThree((state) => state.camera);
  const controls = useThree((state) => state.controls) as {
    target: { set: (x: number, y: number, z: number) => void };
  } | null;

  useEffect(() => {
    if (simulationMode) return;
    camera.position.set(0.36, 0.2, 0.42);
    controls?.target.set(0, 0.01, 0);
  }, [simulationMode, camera, controls]);

  return (
    <>
      <color attach="background" args={["#12161c"]} />
      <Lights />
      <QuietBoundary>
        <Suspense fallback={null}>
          <Environment preset="city" environmentIntensity={0.35} />
        </Suspense>
      </QuietBoundary>
      <Ground />
      <CanSat />
      <Suspense fallback={null}>
        <SimulationWorld />
      </Suspense>
      <OrbitControls
        makeDefault
        enableDamping
        dampingFactor={0.08}
        target={[0, 0.01, 0]}
        minDistance={0.15}
        maxDistance={simulationMode ? 80 : 1.5}
      />
      <GizmoHelper alignment="bottom-right" margin={[72, 88]}>
        <GizmoViewport axisColors={["#e06a5c", "#7dcea0", "#6cb2e0"]} labelColor="#f4f7fb" />
      </GizmoHelper>
      <Hud />
    </>
  );
}
