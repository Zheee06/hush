# Hush

A woman in an ochre coat reaches a town that keeps time with the tide. A Three.js adventure for portrait phones and desktop browsers.

<img src="screens/pursuit/guard.jpg" width="23%" alt="A guard sweeps the boardwalk"> <img src="screens/pursuit/ridge.jpg" width="23%" alt="Foxes watch from the ridge"> <img src="screens/pursuit/fence.jpg" width="23%" alt="The lit fence"> <img src="screens/pursuit/silhouette.jpg" width="23%" alt="A stag in the mist">

## Play

Use a current WebGL2 browser with gzip DecompressionStream support. Serve the repository root directly. The game loads Three.js 0.180.0 and its Reflector module from jsDelivr. All game assets and recordings use relative paths. For GitHub Pages, select **Deploy from a branch**, **main**, and **/ (root)**. No build step is needed.

To play locally, run `python -m http.server 4173` and open http://localhost:4173. To make an optional offline copy, run `npm ci` followed by `python standalone.py` and open **Hush.html**. It contains Three.js, the models, all eight surface textures, the three coastal paintings and all 69 MP3 recordings. No external assets are required.

Your first key press or touch enables sound. The first torch sweep is safe. Run right to clear the low timbers automatically. When the foxes appear on the ridge, crouch and move quietly. Once the pack gives chase, sprint to the glowing fence and hold Jump as you reach it.

Getting caught returns you to the last checkpoint in about a second. After two catches at the same checkpoint, pursuers slow by 20% and extra light shows the way. This help resets at the next checkpoint. Progress lasts for this play session.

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

## Sound

The audio engine follows the simulation clock at 80 BPM, with a six-second pump and pulse cycle. It layers breath and surface sounds, triggers the PA near the speaker poles and cuts to silence before the secret ending. The six announcements use a library narrator with a bandpass filter and delayed reflection.

The [cue list](audio-plan.json) binds the mixer to 69 original ElevenCreative MP3s. The [source map](audio/sound-map.csv) records each file’s node and generation IDs. Both the served game and portable game play these recordings exclusively. A failed decode leaves that cue silent and reports an error in the console.

The 21 designated loops and the repeating finale theme use short equal-power crossfades in decoded audio. The mixer compensates for the overlap in playback speed to hold the intended period. The original MP3s remain unchanged.

Run `python verify_audio.py` to check the inventory and SHA-256 hashes. The standalone build runs the same verification before embedding the MP3s. With the server and Playwright set up as below, `node audio-test.cjs` decodes the bank and checks repeated loop boundaries in Chromium at 44.1 and 48 kHz. It also exercises the mixer during rewinds, the regular ending, the silent interval and restart.

## Artwork and comparisons

[Original models](review/before/) and [rebuilt models](review/after/) share the same camera and lighting in the Three.js studio. Each subject has a 648 × 1152 full portrait and detail shot. The [portrait playtest](screens/pursuit/) shows the revised camera at 390 × 844. The earlier [game captures](screens/) stage the action at fixed route positions at 540 × 960.

<img src="review/before/hero.jpg" width="23%" alt="Original coat"> <img src="review/after/hero.jpg" width="23%" alt="Rebuilt ochre coat"> <img src="review/before/fox.jpg" width="23%" alt="Original fox"> <img src="review/after/fox.jpg" width="23%" alt="Rebuilt fox">

The Blender generator builds near and distant versions of the cast, including the four-wheel civilian truck and a separate van. Three.js binds the meshes to joints at load time. The Listener bends continuously along a chain of 19 joints. The original models.json is used only in the comparison studio.

The JPEGs in [assets](assets/) are the supplied source images. The material shader preserves each model’s base tint and uses the surface photographs for color variation. At startup, materials.js estimates normal slopes and roughness variation from the photos. These channels are approximations. The headlands, harbor and town paintings scroll at separate rates and crossfade along the route.

## Build and verify

- Blender 4.3 can regenerate the mesh packs with `blender -b -t 4 --python-exit-code 1 -P forge.py`. It writes near.gz, far.gz and coast.gz in assets. Serve these as raw binary files without a Content-Encoding header.
- Run `node playtest.js` with Node 22+ to simulate both routes and test rewinds and cover. These tests exercise the rules directly.
- For optional captures, install Playwright with `npm install --no-save playwright` and provide Chromium at /usr/bin/chromium. With the local server running, `node capture.cjs marsh,1,1.36` saves a frame using the game renderer. Arguments are name, route position and clock time.
- With the same browser and server on port 4173, run `node portrait-test.cjs` for 360 × 640 or `node portrait-test.cjs /tmp/hush-tall --tall` for 390 × 844. The accelerated test sends touch pointer events through the controls, advances every simulation tick to the beach and renders selected moments. It checks framing and catches. It does not measure phone frame rate.
- Run `node capture.cjs --studio before,after hero guard fox stag listener local truck hero-face guard-face fox-face stag-face listener-face local-face truck-face` to refresh the portraits.
- From a Git checkout with the undertow tag, run `python gallery.py` to write a standalone Hush-review.html one directory above the project. Run `node capture.cjs --gallery` to check all 21 comparisons.
- Run `node capture.cjs --controls --offline` after packaging to exercise touch and keyboard controls on the standalone document served by the same local server.
- The renderer adjusts mesh detail, pixel density, reflection frequency, rain and shadow cost under sustained load. Physical phone performance has yet to be measured.

The seven playable checkpoints in Git are tagged `marsh`, `tide`, `resonance`, `undertow`, `fidelity`, `sound` and `recordings`.
