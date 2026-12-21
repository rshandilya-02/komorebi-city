# Existing architecture · b23fed2

Paths are relative to the repository root. This describes the inspected build. [Campaign design](CAMPAIGN_ARCHITECTURE.md) is prospective.

## Build and runtime

Installed versions from npm ls --depth=0. React and React DOM 19.2.9, Vite 7.3.8, TypeScript 5.9.3, Three 0.182.0, Fiber 9.8.2, Drei 10.7.9, React Three Rapier 2.2.0, Zustand 5.1.0, Tailwind and its Vite plugin 4.3.5, Framer Motion 15.0.3 and Lucide React 1.94.0. Playwright Core 1.66.0 drives installed Edge. Prettier 3.10.3 and React/DOM/Three type packages support development. Web Audio, Canvas 2D, WebGL and localStorage are browser APIs.

| Path | Responsibility |
|---|---|
| package.json, package-lock.json | npm scripts, declared ranges and resolved dependency graph |
| vite.config.ts, tsconfig.json | Relative static base, Tailwind plugin, strict ES2022 bundler resolution, React JSX, no emit. Build typechecks src then bundles |
| index.html → src/main.tsx | #root, createRoot, App, Runtime, window events, per-frame orchestration and camera |
| src/state.ts | Profile defaults, useGame, non-reactive g, p, keys, arrows and tapUntil, edit/menu/talk/toast |
| src/ui.tsx, src/style.css | UI and Talk, shortcuts, title and pause navigation, settings, overlays, timers, responsive styles and motion |
| src/Atlas.tsx | Atlas full and mini SVG, zoom/pan, fixed locations, position, discovered labels, g.way |
| src/layout.ts | Terrain height, safe bounds, district rules, river and crossing data, houses, people, secrets, bikes, port |
| src/world.ts | build, action registry, solids, seeded placement, roads, water, buildings, world animation and discovery |
| src/art.ts | Shared primitive shapes, material cache, part/joint helpers, Solid tuples and batch |
| src/landscape.ts, src/landmarks.ts | landMesh, landscaping, ridges, landmarks, shoreline detail and structures |
| src/masonry.ts, src/square.ts, src/gardens.ts | elevation, plazaFloor, square and jet updater, gardens and footShadow |
| src/rooms.ts | enter/leave, outside, roomActions and furnish, including hosts |
| src/actors.ts | stitch, human, pet, cast and actor update closure |
| src/travel.ts | cycle, transport, toggle/update/prompt and vehicle-local state |
| src/sky.ts, src/sound.ts | atmosphere updater, weathers, procedural effects, audio unlock, tone, fx, sound |
| src/photo.ts | photo, fly and capture, private free-camera vectors and restoration |
| src/saves.ts | read, save, start and reset |
| tests.mjs, playtest.mjs | Node layout tests and interactive browser assertions |
| production.mjs, inspect.mjs, tour.mjs, art-review.mjs | Preview check, onboarding, staged views and configurable screenshot cameras |
| art-review.html, root PNGs and ZIPs | Review and delivery artifacts. No dependency on these at play time |
| Root Markdown files | Original design, world plan, implementation plan, architecture, progress, art direction, credits and README |
| dist/, node_modules/, .gitignore | Generated index/assets, installed dependencies and ignored outputs. Edit source in future work |
| docs/campaign/ | This audit only |

## Component and data flow

App mounts Canvas and DOM UI as siblings. Canvas uses a perspective camera (50°, near 0.05, far 800), PCF shadows and preserveDrawingBuffer for screenshots. Suspense contains Drei Sparkles and Physics → Runtime. UI can display loading until Runtime marks ready. Runtime uses useRapier and attaches a Three group to React via a ref. Most scene objects are created imperatively. There is no ECS, router, server process required for gameplay, external model library, central asset loader or postprocessing composer.

Runtime's effect resets solids and actions, creates outdoor and interior groups, calls build, transport and atmosphere, builds fixed Rapier cuboids from [x,y,z,width,height,depth], then binds cast to the local free predicate. It registers window keyboard, blur, pointer and wheel listeners. Cleanup removes listeners and colliders and clears the group. Clearing an Object3D alone does not release GPU allocations.

### One application-owned useFrame

1. Apply preset DPR on change. Invoke tick.current(camera, dt). Clamp simulation seconds to 0.08. Recover invalid positions, increment g.t.
2. Update lighting and sound, detecting room transitions and rebuilding furniture if needed. Sound sees the previous velocity. animate runs even when outdoors is hidden. Cull batches relative to p.
3. Resolve pressed keys and buffered taps. Menus and sitting zero input. Smooth velocity, apply travel override, rotate, then use up to eight 10 ms substeps for ground travel. Actors update afterward. Discovery therefore samples before movement and the nearest prompt samples after it.
4. Select closest eligible action or NPC, replace prompt for vehicles, then choose Welcome, Character, photo.fly or follow camera. Fiber renders. Stats sample elapsed frame time and renderer counters roughly once per second. Libraries may run internal callbacks.
5. Separately UI polls at 190 ms and Talk advances at 32 ms. The 15 s save interval and pagehide listener live in UI. Audio scheduling uses AudioContext.currentTime.

### State ownership

useGame holds s, menu, speaker, line, hide, ready. edit shallow-merges Profile. menu clears input and reveals UI. talk sets speaker/line and opens Talk. state and set alias store accessors. UI and Talk subscribe broadly. Automatic time mutates s.hour directly. React does not receive a store notification for each tick. UI polling hides that distinction.

p is the authoritative mutable Vector3. g contains facing/orbit, vertical speed, seat, ride, room, prompt and callback, temporary pose and toast deadlines, photo controls, waypoint and stats. Horizontal velocity belongs to Runtime. Actor timers, route logic, bicycle speed, active bike, balloon position, room return orientation and weather deadline are private to other closures/modules. Updating the store alone cannot rewind these systems.

Input flows from Runtime.down through ui.shortcuts then gameplay commands. Keyup removes physical codes. Blur and menu transitions clear key state. pressed resolves arrow aliases, and on-foot taps get 70 ms of simulation time. Drag orbits the canvas, wheel zooms and C cycles distance. E invokes the last frame's g.use or stands up. F/B/L handle travel, P triggers affection, Space starts a jump or raises the balloon. UI controls also write g and invoke menu/save helpers directly.

## Assets and cost controls

Shapes and materials are shared. stitch merges rigid parts per joint. batch copies matrices and instance colors into InstancedMesh groups by geometry and spatial cell and removes source children. The base cell is 80 units and world trim uses 38. Buildings, street props, skies and characters use generated geometry. Signs and paving use canvas textures. Contact shading uses a DataTexture. Water and foliage use onBeforeCompile and the sky uses ShaderMaterial. No rig clips, baked terrain files, remote audio or authored cutscene assets were found. See [risk register](TECHNICAL_RISKS.md) for lifecycle consequences.

