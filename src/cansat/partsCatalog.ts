import { COM_RADIUS_MM, EYE, ENVELOPE, MASS_LIMIT_G, PLATE_MM } from "./dimensions.ts";
import { frame } from "./layout.ts";
import type { ProductLayer } from "./types.ts";

export type PartInfo = {
  id: string;
  name: string;
  layer: ProductLayer;
  rule: string;
  summary: string;
  numbers: string;
};

const eyeId = EYE.innerRadiusMm * 2;
const eyeIdMin = (EYE.innerRadiusMm - 1) * 2;
const eyeIdMax = (EYE.innerRadiusMm + 5) * 2;

function longeron(id: string, corner: string): PartInfo {
  return {
    id,
    name: `Longeron ${corner}`,
    layer: "Structure",
    rule: "RQ-06",
    summary:
      "Corner post. Hanging load comes from the top bulkhead and goes down this post into the bottom frame. Four posts share that load. The rover bay stays open between them.",
    numbers: "8 × 8 mm section",
  };
}

export const PARTS: PartInfo[] = [
  {
    id: "envelope",
    name: "RQ-01 envelope",
    layer: "Structure",
    rule: "RQ-01",
    summary:
      "Maximum volume 150 × 150 × 200 mm. The 200 mm axis is horizontal while the CanSat hangs. This ghost box is the limit, not a wall. Shell, pads, door, and latch are inside it.",
    numbers: `${ENVELOPE.x} × ${ENVELOPE.y} × ${ENVELOPE.z} mm`,
  },
  {
    id: "crush-bottom",
    name: "Bottom crush pad",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Sacrificial pad on a long face. A bottom impact goes ground → pad → bottom frame → bay floor. It does not go through the door latch.",
    numbers: "8 mm, inside the envelope",
  },
  {
    id: "crush-top",
    name: "Top crush pad",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Pad on the top long face, with a clearance hole for the eyebolt shank. A top-first landing crushes here and in the washer under the backing plate, so the plate does not punch into the bay.",
    numbers: "8 mm, hole for the M5 shank",
  },
  {
    id: "crush-px",
    name: "Side crush pad (+X)",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Pad on a long side face. After release the CanSat is most likely to rest on one of the four 200 × 150 faces, so those faces carry crush material.",
    numbers: "8 mm, inside the envelope",
  },
  {
    id: "crush-nx",
    name: "Side crush pad (−X)",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Pad on a long side face. The master switch is mounted through this face so it can be reached without opening the shell.",
    numbers: "8 mm, inside the envelope",
  },
  longeron("longeron-px-pz", "(+X, +Z)"),
  longeron("longeron-nx-pz", "(−X, +Z)"),
  longeron("longeron-px-nz", "(+X, −Z)"),
  longeron("longeron-nx-nz", "(−X, −Z)"),
  {
    id: "bottom-frame",
    name: "Bottom frame",
    layer: "Structure",
    rule: "RQ-06",
    summary:
      "Ring that ties the four longerons together. Hanging load ends here. The rover sits on the bay floor above this ring, so the latch carries essentially none of the hanging load.",
    numbers: "8 mm rails",
  },
  {
    id: "bay-floor",
    name: "Bay floor",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Thin floor the stowed rover rests on. Impact from the bottom pad arrives through the frame into this floor and then the rover chassis.",
    numbers: "2 mm plate",
  },
  {
    id: "rear-panel",
    name: "Rear panel",
    layer: "Structure",
    rule: "RQ-01",
    summary:
      "Closes the end opposite the door. The rover leaves through the +Z door, not through this panel.",
    numbers: "3 mm panel on the −Z end",
  },
  {
    id: "door-frame",
    name: "Door frame",
    layer: "Structure",
    rule: "RQ-11",
    summary:
      "Stiff ring around the door opening. The latch guide sits on this frame so a crushed outer pad does not have to stay square for the bolt to move. Critical functions have to survive the landing.",
    numbers: "10 mm section",
  },
  {
    id: "top-bulkhead",
    name: "Top bulkhead",
    layer: "Attachment",
    rule: "RQ-06",
    summary:
      "Stiff plate under the top pad. The eyebolt nut and backing plate bear on it, and it delivers the hanging load into the four longerons. One M5 hole, on the eyebolt axis.",
    numbers: `${BULKHEAD_NOTE()}`,
  },
  {
    id: "backing-plate",
    name: "Backing plate",
    layer: "Attachment",
    rule: "RQ-06",
    summary:
      "40 × 40 mm plate under the bulkhead. It turns the shank tension into bearing on the plate instead of a point load on the printed bulkhead. A nut below the plate completes the stack.",
    numbers: `${PLATE_MM.x} × ${PLATE_MM.y} × ${PLATE_MM.z} mm`,
  },
  {
    id: "eyebolt",
    name: "Closed-eye M5 eyebolt",
    layer: "Attachment",
    rule: "RQ-06",
    summary:
      "Mandatory eye-lag attachment (argolla con tornillo). Version 1 uses a closed-eye M5 machine eyebolt, not a wood screw and not a hook. The eye is centred on the top face: 75 mm across and 100 mm along. Its centre is 12 mm above that face. A machine eyebolt in place of the wood-screw example in Detail A is still an open question for the organisers.",
    numbers: `ID ${eyeId} mm nominal (allowed ${eyeIdMin}–${eyeIdMax} mm). Centre +${EYE.aboveTopMm} mm.`,
  },
  {
    id: "top-crush-washer",
    name: "Washer under the plate",
    layer: "Attachment",
    rule: "RQ-11",
    summary:
      "Crush layer directly under the backing plate. If the CanSat lands eye-first, this washer collapses before the steel plate can drive into the rover bay. The hanging path still ends at the plate and the bulkhead, not at this washer.",
    numbers: "48 × 4 × 48 mm",
  },
  {
    id: "door",
    name: "End door",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "The single 150 × 150 end at +Z. It is fully closed in flight. An open door on the way down would be a deployable surface, which free-fall forbids. The hinge is a placeholder on the lower edge. After a real landing that edge is often not the bottom.",
    numbers: "Closed. Hinge axis +X. Exit direction +Z.",
  },
  {
    id: "door-crush",
    name: "Door-end crush pad",
    layer: "Mechanisms",
    rule: "RQ-11",
    summary:
      "Pad on the outside of the door. An end-on impact goes into this pad and the door frame. The latch bolt stops inside the door panel and does not carry that load.",
    numbers: "8 mm, outer face on the envelope",
  },
  {
    id: "hinge",
    name: "Door hinge",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "Pin along +X on the lower edge of the closed door. Phase 1 does not swing it. A later revolute joint uses this axis and stays locked from pad through settled.",
    numbers: `Closed angle ${frame.doorClosedRad} rad. Pin at the door's lower edge.`,
  },
  {
    id: "latch-guide",
    name: "Latch guide",
    layer: "Mechanisms",
    rule: "RQ-11",
    summary:
      "M1 placeholder. The guide is on the door frame and holds the bolt in shear. The servo never takes the door load. This is a closed visual, not a sized mechanism.",
    numbers: "Guide on the frame, not on the crush pad",
  },
  {
    id: "latch-bolt",
    name: "Sliding bolt",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "Spring-biased bolt, shown engaged in the door. It stays shut with no power. Nothing in this model can open it by radio. In Simulation Mode the servo pulls it only after the vehicle has settled.",
    numbers: "Ø4 mm, shear, engaged",
  },
  {
    id: "latch-spring",
    name: "Latch spring",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "Holds the bolt shut when the servo is unpowered. A power loss in the air keeps the door closed, which keeps the egg inside the shell.",
    numbers: "Bias toward closed",
  },
  {
    id: "latch-servo",
    name: "Servo block",
    layer: "Mechanisms",
    rule: "RS-08",
    summary:
      "Volume for a small hobby servo that can only pull the bolt open. There is no radio release command. The block is offset from the bolt so the impact path does not run through the servo.",
    numbers: "About 12 × 22 × 30 mm",
  },
  {
    id: "hook-pivot",
    name: "Over-centre hook",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "M2. The hook sits a few degrees past centre, so a load on the door pushes it onto the stop. The servo has to swing it back through centre to release. Power loss returns it to the stop. It is not a radio release.",
    numbers: "Revolute about +Y at the latch station",
  },
  {
    id: "hook-arm",
    name: "Hook arm",
    layer: "Mechanisms",
    rule: "RQ-10",
    summary:
      "The arm that reaches the door. Past centre it is self-locking. The servo only works after landing, and only while power is on.",
    numbers: "Shown on the +X side of the opening",
  },
  {
    id: "burn-tie",
    name: "Dyneema tie",
    layer: "Mechanisms",
    rule: "RS-11",
    summary:
      "M3, conditional. A resistor is meant to part this tie after landing. The model uses a one-second timer and does not simulate heat. PEU has not approved this under RS-11. Power loss before the timer finishes leaves the tie whole.",
    numbers: "Conditional. Needs PEU approval.",
  },
  {
    id: "burn-resistor",
    name: "Burn resistor",
    layer: "Mechanisms",
    rule: "RS-11",
    summary:
      "Placeholder for the resistor that would heat the tie. There is no temperature solver. The circuit must not modify the cells (RS-07). This path stays shut if power is lost.",
    numbers: "Timer only. Not a heat model.",
  },
  {
    id: "rover-chassis",
    name: "Rover chassis",
    layer: "Rover",
    rule: "RQ-03",
    summary:
      "Invertible two-wheel chassis, stowed on the bay centreline. The axle is +X, so the wheels roll out through the +Z door. The body sits inside the wheel diameter.",
    numbers: "48 × 24 × 64 mm between the wheels",
  },
  {
    id: "wheel-nx",
    name: "Wheel (−X)",
    layer: "Rover",
    rule: "RQ-14",
    summary:
      "One of the two drive wheels. Large enough that the chassis is between them. Driving out is a later phase; this view only shows the stowed rover.",
    numbers: "Ø56 × 10 mm, axle along X",
  },
  {
    id: "wheel-px",
    name: "Wheel (+X)",
    layer: "Rover",
    rule: "RQ-14",
    summary:
      "One of the two drive wheels. The pair is symmetric about the eyebolt axis so the wheels do not pull the centre of mass sideways.",
    numbers: "Ø56 × 10 mm, axle along X",
  },
  {
    id: "egg-cradle",
    name: "Egg cradle",
    layer: "Rover",
    rule: "RQ-03",
    summary:
      "Two supports on the chassis. The egg rides on the rover, so releasing the door releases the egg only because the rover carries it out.",
    numbers: "Supports under the egg",
  },
  {
    id: "egg",
    name: "Egg payload",
    layer: "Rover",
    rule: "RQ-03",
    summary:
      "Chicken-egg-sized crewmember, about 45 mm across and 58 mm long. Its centre is on the eyebolt axis. The 900 g limit does not include this egg. Integration through the door is the reason the door exists.",
    numbers: "Ø45 × 58 mm, on the eyebolt axis",
  },
  {
    id: "battery",
    name: "Main battery",
    layer: "Electronics",
    rule: "RQ-07",
    summary:
      "Placeholder battery on the eyebolt axis, under the chassis. The two heavy items, egg and battery, sit on that axis so the centre of mass can stay inside the 15 mm cylinder. A later fixed joint attaches this volume to the rover.",
    numbers: "56 × 14 × 30 mm, on the axis",
  },
  {
    id: "mcu",
    name: "Controller board",
    layer: "Electronics",
    rule: "RS-08",
    summary:
      "Placeholder board volume. Flight software has to arm, detect free fall, detect impact, and only then allow the latch to move. No ground command is part of that chain.",
    numbers: "34 × 2 × 20 mm placeholder",
  },
  {
    id: "sensors",
    name: "Sensor pack",
    layer: "Electronics",
    rule: "RQ-11",
    summary:
      "Placeholder for the accelerometer and barometer that a later sequence uses to tell free fall from impact and from settled. The volume is not a chosen part.",
    numbers: "16 × 10 × 16 mm placeholder",
  },
  {
    id: "master-switch",
    name: "Master switch",
    layer: "Electronics",
    rule: "RQ-09",
    summary:
      "Tool-free switch on the −X face. The cap reaches the outside of the envelope, so turning the CanSat on does not mean opening the shell or removing a fastener. It is not the door latch.",
    numbers: "Cap flush with the −X face",
  },
  {
    id: "com-zone",
    name: "Centre-of-mass cylinder",
    layer: "Annotations",
    rule: "RQ-07",
    summary:
      "The centre of mass must lie inside a 15 mm radius around the eyebolt axis. Height is not limited, so the cylinder is drawn through the whole vehicle. The marker is an estimate from placeholder masses, not a measurement.",
    numbers: `Radius ${COM_RADIUS_MM} mm. Budget label ≤ ${MASS_LIMIT_G} g excluding the egg.`,
  },
];

function BULKHEAD_NOTE(): string {
  return "4 mm plate, M5 hole on axis";
}

const byId = new Map(PARTS.map((part) => [part.id, part]));

export function partInfo(id: string): PartInfo | undefined {
  return byId.get(id);
}

export const LAYER_PRIMARY_PART: Record<ProductLayer, string> = {
  Structure: "envelope",
  Attachment: "eyebolt",
  Mechanisms: "door",
  Rover: "rover-chassis",
  Electronics: "battery",
  Annotations: "com-zone",
};
