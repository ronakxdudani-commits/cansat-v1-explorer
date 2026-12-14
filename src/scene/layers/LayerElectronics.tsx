import { BatteryVolume } from "../../components/parts/BatteryVolume.tsx";
import { MasterSwitch } from "../../components/parts/MasterSwitch.tsx";
import { McuVolume } from "../../components/parts/McuVolume.tsx";
import { SensorVolume } from "../../components/parts/SensorVolume.tsx";
import { PartGroup } from "../../components/shared/PartGroup.tsx";

export function LayerElectronics() {
  return (
    <group name="Layer_Electronics">
      {/* Battery is drawn here and jointed to the rover later, without changing layers. */}
      <PartGroup rigidBodyId="RB_Battery" layer="Electronics">
        <BatteryVolume />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Mcu" layer="Electronics">
        <McuVolume />
      </PartGroup>
      <PartGroup rigidBodyId="RB_Sensors" layer="Electronics">
        <SensorVolume />
      </PartGroup>
      <PartGroup rigidBodyId="RB_MasterSwitch" layer="Electronics">
        <MasterSwitch />
      </PartGroup>
    </group>
  );
}
