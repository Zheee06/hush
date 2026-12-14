# Hush

A woman in an ochre coat reaches a town that keeps time with the tide. A wordless Three.js adventure for portrait phones and desktop browsers.

<img src="shots/marsh.jpg" width="23%" alt="A beam crosses the marsh"> <img src="shots/road.jpg" width="23%" alt="Searchlight on the road"> <img src="shots/stag.jpg" width="23%" alt="The tagged stag"> <img src="shots/lab.jpg" width="23%" alt="Pumps over deep water">

## Play

Use a WebGL2 browser. Run `npm ci`, then `python -m http.server 4173` and open http://localhost:4173. To make a portable build after installing dependencies, run `python standalone.py` and open **Hush.html**. It contains the models and Three.js. No external assets are required.

Start by moving right. The pursuit starts with your first step. A caught character returns to the last checkpoint in about a second. Checkpoints last for this play session. The build is silent pending audio approval.

| Action | Phone | Keyboard and mouse |
|---|---|---|
| Move or swim | Slide left circle, farther for speed | A/D or left/right arrows. Hold Shift to walk |
| Look | Drag outside the controls | Drag with mouse |
| Jump | Tap up | Space or up arrow |
| Climb | Hold up at the obstacle | Hold Space |
| Sneak or crawl | Hold down while moving | Hold C or down arrow |
| Throw at a glowing fitting | Paper dart | F |
| Use, push, pull or conduct | Hold hand | Hold E |

When the crowd falls into step, keep conducting. Watch the overhead light and take shelter before the hall flashes. In the water, watch the fans and steam. Crouch and use to lift a stone. At the far end of the beach, press Use again to restart.

## Build and verify

- Blender 4.3 can regenerate the mesh library with `blender -b -P forge.py`. The generator exports indexed profiles and joint hierarchies to models.json. Three.js binds vertices to their joints and animates the rigs at runtime.
- Run `node playtest.js` with Node 22+ to simulate both routes and test rewinds and cover. These tests exercise the rules directly. They do not measure a first playthrough or frame rate.
- For the optional portrait capture tool install Playwright and provide Chromium at /usr/bin/chromium. With the local server running, `node capture.cjs marsh,1,1.36` saves a 540 × 960 frame using the game renderer. Arguments are name, route position and clock time. Captures stage the pose and scene state for review.
- Run `node capture.cjs --controls --offline` after packaging to exercise touch and keyboard controls on the standalone document served by the same local server.
- The renderer reduces pixel density, reflection frequency, distant geometry, rain and shadow cost under sustained load. Physical phone performance has yet to be measured.

The four playable checkpoints in Git are tagged `marsh`, `tide`, `resonance` and `undertow`. See [shots](shots/) for portrait frames.
