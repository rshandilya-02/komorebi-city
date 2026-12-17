# Komorebi

See [the visual review](ART_DIRECTION.md) for the latest art and animation changes. Open art-review.html beside the included PNG files to drag between the original and revised scenes.

A local, single-player Three.js exploration game. Use a recent Node 22 or 24 installation with npm and a WebGL 2 desktop browser.

```sh
npm install
npm run dev
```

Open the Vite URL. Choose **New Journey**, customize your traveller and companion, then **Set out**. The game starts at the fountain. Mio is to the right and the nearest bicycle is to the left. The balloon platform is on Cloud Hill in the northeast. No account or external assets are needed.

## Controls

| Input | Action |
| --- | --- |
| WASD or arrow keys, Shift, Space | Jog relative to the camera, run faster, jump |
| Drag on the world, wheel or C | Orbit, zoom or cycle distance |
| E | Talk, interact, sit, stand or advance text |
| P | Pet your companion |
| F | Mount or dismount a nearby vehicle |
| Bicycle | W pedal, Shift boost, S brake or reverse, A/D steer, B bell |
| Balloon | WASD drift, Space rise, left Shift descend, L return to launch, F leave when down |
| T, M | Environment, map |
| Map | Drag to pan, wheel to zoom, click to pin, crossed pin to clear |
| V | Photo mode. Drag and use WASD, Space and left Shift. Save PNG excludes the HUD |
| H, Esc | Hide UI, back or pause |

Walk toward the front door of a named shop. Inside, return to the small wooden mat by the open side to leave. Save from Pause or wait for autosave every 15 seconds. Data is stored under komorebi.v1 on this browser origin. Indoors resumes outside. Balloon saves resume at the launch platform. Vehicles return to their starting points on page reload. Reset is available from Settings.

## Quality and deployment

Start on Medium. Low disables sun shadows, reduces pixel ratio to 0.72 and shortens draw range. High increases draw range and uses up to 1.75 device pixels per CSS pixel. Settings includes audio levels, sensitivity, inverted Y, minimap and performance counters.

```sh
npm test
npm run build
npx vite preview
```

Serve the **contents of dist/** over HTTP(S). Vite uses relative asset paths for nested hosting. On Netlify or Vercel use npm run build with dist as the output directory. On GitHub Pages publish dist as the Pages artifact. Keep all generated asset filenames together. No API configuration is needed.

## Verification

With the dev server at http://127.0.0.1:5173 and Microsoft Edge installed, run node playtest.mjs for automated checks. node inspect.mjs captures the opening flow. node tour.mjs moves the player to representative views and logs rendering counters. Browser scripts use isolated profiles. The coordinate tests require Node with native TypeScript stripping.

See [PROGRESS.md](PROGRESS.md) for limitations and test coverage. [ARCHITECTURE.md](ARCHITECTURE.md) and [WORLD_PLAN.md](WORLD_PLAN.md) describe the runtime and layout.
