# DeTerrA CanSat — Version 1 explorer

Interactive 3D view of a Version 1 CanSat for the CanSat World Contest 2027 (DeTerrA mission, UNAM PEU). The shape follows Mission Guide Rev. 5 as used for this phase. It is a teaching model, not a manufacturing drawing. Dimensions and mechanisms will change when the team updates a decision.

Simulation Mode adds a Rapier drop on the same groups. With the mode off, the view is the static explorer.

## Run

```bash
npm install
npm run check
npm run dev
```

`npm run check` asserts the Guide numbers: the 150 × 150 × 200 mm envelope, the eyebolt station and height, the 40 × 40 mm plate, the 15 mm centre-of-mass cylinder, the egg and battery on that axis, and that the door is closed.

`npm run build` typechecks and writes a production bundle.

Open the URL Vite prints. Orbit, zoom, and pan with the mouse or trackpad. Click a part for its name, the rule it answers, and a short explanation.

A link can open a view directly: `?cutaway=+X`, `?explode=0.6`, `?mode=layer&layer=Rover`, or `?sim=1` for the drop. `?sim=1&drop=1` releases it immediately.

## What you can do

- **Assembly** keeps every layer visible. Choosing a layer name selects that layer’s main part.
- **Layer** shows one layer, or All. Callouts stay visible while their toggles are on. The Annotations layer also keeps the envelope ghost so the limit box does not disappear.
- **Exploded view** separates the rigid groups. It is not a deployment. Station callouts and load-path arrows hide while the model is exploded, because those marks describe the assembled vehicle.
- **Cutaway** slices off the +X, +Y, or +Z half. The default +X cut passes through the eyebolt axis, the egg, and the battery.
- **Load paths** draw the hanging path (eye → plate → bulkhead → longerons → bottom frame) and the impact path (ground → crush → frame or floor). The impact arrows do not go through the latch or the eyebolt.
- **CoM zone** is the 15 mm cylinder around the eyebolt axis. The small marker is an estimate from placeholder masses, not a weighed centre of mass. Height is not limited.
- The footer lists PAD through EXIT. It stays on PAD until Simulation Mode is running.

## Simulation

Turn on **Simulation mode**. The CanSat is held in the hanging attitude at the selected height (30–50 m, default 40 m). **Start drop** releases it with zero speed. Gravity is the only force in the air (RQ-10). There is no parachute and no radio command (RS-08).

The step line advances on its own: ARMED, FREE_FALL, IMPACT, SETTLED, then DEPLOY if power is on. The door hinge stays locked until the bolt has retracted. The rover then drives out along its own +Z. **Power cut** before that keeps the spring on the bolt and the door shut. **Reset** rebuilds the physics world at the PAD pose. **Pause** freezes the solver.

Layer buttons still only hide meshes. The bodies keep moving. Explode is disabled while Simulation mode is on. Cutaway still works.

The crush, CoM, and door-clearance sliders update the estimate (radius, mass, rule flags) and the braking distance. They do not redraw the Guide geometry. Masses, the rover drive force, and the impact peak are placeholders, not a weighed test. The vacuum impact speed is higher than the 20–25 m/s figure, because that figure included air.

## Layers

| Group | What it holds |
|---|---|
| `Layer_Structure` | Envelope ghost, longerons, bottom frame, bay floor, rear panel, door frame, crush pads |
| `Layer_Attachment` | Top bulkhead, 40 × 40 mm backing plate, closed-eye M5 eyebolt, crush washer under the plate |
| `Layer_Mechanisms` | Closed +Z door, hinge, M1 latch placeholder |
| `Layer_Rover` | Two-wheel chassis, egg cradle, egg |
| `Layer_Electronics` | Battery, controller and sensor volumes, tool-free master switch |
| `Layer_Annotations` | Dimension lines, load-path arrows, CoM cylinder, labels |

`RB_*` groups are the future rigid bodies. Joints between them are listed in `src/cansat/physicsReady.ts` and are not simulated.

## Frame and rules

The origin is the centre of the envelope. +Y is up, toward the eyebolt. +Z is the 200 mm axis and points at the door. The root object is not scaled and not rotated: millimetres in `src/cansat/dimensions.ts` are converted to metres at each mesh.

- Envelope 150 × 150 × 200 mm (RQ-01). The long axis is horizontal in this hanging view.
- Closed-eye M5 eyebolt (RQ-06). Station 75 mm across and 100 mm along the top face, so the axis is the centre. Eye centre 12 mm above the top face. Nominal inner diameter 10 mm, inside the Guide band of 8–20 mm.
- The eye is drawn above the 150 mm height, as in Guide Fig. 1. Whether that protrusion counts against the envelope is still an open question for the organisers.
- Centre of mass must lie in a 15 mm radius around that axis (RQ-07). The egg and the main battery are on the axis.
- Mass budget shown in the panel is a placeholder under 900 g excluding the egg (RQ-05). It is not a weighed budget.
- The door is closed (RQ-10). There is no fin, parachute, or other surface that would slow the fall.
- Crush pads sit inside the envelope on the long faces and on the door (RQ-11, CM-02).
- The master switch cap reaches the outside of the −X face (RQ-09).
- The latch is a closed M1 placeholder. Nothing in this view can open it by radio (RS-08).

## Later phases

Drop, free-fall, impact, and rover release are not animated. `currentSequenceStep` and `simulationMode` are already in the store so that work can be added without a new scene graph.
