# Hush

Run `npm ci` and `python -m http.server 4173` here. Open http://localhost:4173 in a WebGL2 browser.

Move right with A/D or arrows. Hold Shift to walk, C to crouch, tap Space to jump and hold Space against a fence to climb. Drag to look. On touch screens slide the left circle, drag elsewhere to look and use the arrows on the right. Run when the lights come. Listen with your eyes.

Blender 4.3 can rebuild the bundled meshes with `blender -b -P forge.py`. The game is silent pending sound approval.

Use F (paper dart) to tag a nearby glowing fitting. E (hand) interacts. Hold E to keep time with the procession and direct it at obstacles. With the headset, lead the others to the edge of the sea. Press E there to begin again.

Run `node playtest.js` to simulate the route. With Playwright and Chromium installed and the local server running, `node capture.cjs marsh,1,1.36` saves a 540 × 960 game frame in shots/. The arguments are name, route position and clock time.
