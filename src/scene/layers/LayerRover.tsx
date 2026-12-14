import { layout } from "../../cansat/layout.ts";
import { Egg } from "../../components/parts/Egg.tsx";
import { EggCradle } from "../../components/parts/EggCradle.tsx";
import { RoverChassis } from "../../components/parts/RoverChassis.tsx";
import { RoverWheel } from "../../components/parts/RoverWheel.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";

export function LayerRover() {
  return (
    <group name="Layer_Rover">
      {/* Chassis, wheels, cradle, and egg share one body so a later release moves them together. */}
      <PartGroup rigidBodyId="RB_Rover" layer="Rover">
        <RoverChassis />
        <RoverWheel partId="wheel-nx" centerMm={layout.wheelLeft.center} />
        <RoverWheel partId="wheel-px" centerMm={layout.wheelRight.center} />
        <EggCradle />
        <Egg />
      </PartGroup>
    </group>
  );
}
