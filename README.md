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
- The footer lists every step from PAD through EXIT. The current step is the amber pill. It stays on PAD until a drop is running, then moves as the simulation advances.

## Simulation

Open the local app at [http://127.0.0.1:5173](http://127.0.0.1:5173) after `npm run dev`. A public check uses a temporary Cloudflare quick tunnel (`cloudflared tunnel --url http://127.0.0.1:5173`). That `https://*.trycloudflare.com` address lasts only while the tunnel process is running. Query links: `?sim=1` opens Simulation Mode, and `?sim=1&drop=1` releases the CanSat immediately.

Turn on **Simulation mode**. The CanSat is held in the hanging attitude at the selected height (30–50 m, default 40 m). **Start drop** releases it with zero speed. The footer highlight then moves through ARMED, FREE FALL, IMPACT, and SETTLED. Gravity is the only force in the air (RQ-10). There is no parachute and no radio command (RS-08).

After it settles, and only if power is on, the latch bolt retracts and the door swings open. The rover then slides out through the door along the shell +Z axis. That slide is a placeholder speed, not wheel traction: bay contact was stopping a force from clearing the rover. Telemetry reads **driving**, then **exited** once the rover centre has left the bay. **Power cut** before the bolt is clear keeps the spring engaged and the door shut. **Reset** rebuilds the physics world in the PAD pose and puts the highlight back on PAD. **Pause** freezes the solver.

Layer buttons still only hide meshes. The bodies keep moving. Cutaway still works during a run. Explode is disabled while Simulation mode is on.

These parts are still placeholders, not measured flight hardware:

- Body masses.
- The telemetry row **Rough placeholder estimate**, which is an analytic crush figure and can read as thousands of g. It is not a sensor reading.
- The rover drive speed.

The crush, CoM, and door-clearance sliders update the estimate (radius, mass, rule flags) and the braking distance. They do not redraw the Guide geometry. The vacuum impact speed is higher than the 20–25 m/s figure, because that figure included air.

## Layers

| Group | What it holds |
|---|---|
| `Layer_Structure` | Envelope ghost, longerons, bottom frame, bay floor, rear panel, door frame, crush pads |
| `Layer_Attachment` | Top bulkhead, 40 × 40 mm backing plate, closed-eye M5 eyebolt, crush washer under the plate |
| `Layer_Mechanisms` | Closed +Z door, hinge, and the selected latch (M1, M2, or M3) |
| `Layer_Rover` | Two-wheel chassis, egg cradle, egg |
| `Layer_Electronics` | Battery, controller and sensor volumes, tool-free master switch |
| `Layer_Annotations` | Dimension lines, load-path arrows, CoM cylinder, labels |

In Simulation Mode the shell, door, latch bolt, and rover are Rapier bodies. The other `RB_*` groups are welded to the shell or the rover and move with them. The joint list is in `src/cansat/physicsReady.ts`. The envelope ghost is not a collider.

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
- The latch is closed in flight. Nothing in this view can open it by radio (RS-08). M1 is the default. M2 and M3 are alternatives selected in the HUD.

## Phase 3

On the pad, before the drop, the HUD offers three latches. Changing the choice remounts the physics world in the engaged pose. It does not change the sequence. Each latch only reports clear or not. The door stays shut through SETTLED, and a power cut before clear returns to SETTLED.

- **M1** is the spring-biased sliding bolt. The servo pulls it only in DEPLOY while power is on.
- **M2** is an over-centre hook on a vertical pin. It sits past centre on a stop. The servo swings it back through centre to release. Power loss drives it back to the stop.
- **M3** is a Dyneema tie and a resistor block. It is conditional under RS-11 and needs PEU approval. A one-second timer parts the tie. There is no heat model. Power loss before the timer finishes leaves the tie whole.

The side panel text follows the selected part. Inactive latches are hidden, not deleted.

On EXIT the rover is aligned with the shell and pushed along its local +Z, which is the door axis. That force stands in for wheel torque. The wheels are not separate spinning bodies. If the door axis points strongly upward, telemetry reads **exit blocked by orientation** and the rover stays in the bay.

The decision log keeps the last eight slider or latch changes. Each line has the time, the sequence step, the estimated CoM radius, the placeholder mass, and any rule flags. A drag updates one line instead of adding a line per tick. These figures are for learning. They do not redraw Guide geometry and they are not a flight certification.

## Later phases

The drop, impact, door release, and rover exit already run in Simulation Mode. Still open: weighed masses, a measured crush curve, and wheel traction instead of the placeholder drive force.
