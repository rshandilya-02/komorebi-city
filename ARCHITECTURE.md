# Runtime plan
Vite builds a relative static bundle. React and Tailwind style the interface with Lucide and Motion. Zustand owns menu and preference data. Fiber hosts Three, Drei helpers and Rapier. Keep high frequency state in mutable vectors, publish HUD snapshots at low frequency. Web Audio unlocks on gesture. Version and validate local storage.
## Simulation
Use metric Y-up space. Clamp frame deltas and substep motion. Sample common elevation for grounding and slopes, query fixed colliders for solid footprints and camera rays. Separate airborne clearance and landing validation. Reuse world data for the SVG map, doors and spawns.
## Budget
Batch procedural primitives by material and geometry, cull distant detail, cap pixel ratio and shadow coverage. Measure actual draws and frame times. Risks include WASM startup, software GPU cost, tunneling, water seams, corrupt storage and interrupted key releases. Test with cold reload, diagonal movement, edge cases and low settings.
## Source guide
- main.tsx owns the Fiber frame callback, keyboard, pointer, collision, lighting setup and camera. Static Rapier colliders are cuboids. A small ball query moves independently along each horizontal axis in substeps of at most 10 ms. Height and jump velocity are integrated separately. Camera rays shorten the orbit near solid geometry.
- layout.ts supplies settlement coordinates, routes, names, dialogue, daylight-independent elevations and walkable bounds. world.ts creates the environment, proximity actions, seated positions and discovery zones. Atlas.tsx reads the corresponding spatial data.
- art.ts caches primitive geometry and materials. The batch step copies world transforms and colors into InstancedMesh buffers grouped by geometry and 80 m cells. Individual moving assemblies stay outside those buffers.
- rooms.ts builds the active interior only, centred at x = 600. The outside vector tracks the return point for exits, map and saves. Terrain is hidden in rooms.
- actors.ts animates joints, pets and NPCs. travel.ts owns vehicles, per-ride control rules, obstacle clearance and return flight. photo.ts temporarily takes over the camera and restores the orbit, hour and weather.
- state.ts keeps mutable simulation data separate from Zustand UI snapshots. ui.tsx renders menus, samples the HUD at approximately 5 Hz and schedules saves. saves.ts validates version 1 and catches storage errors.
- sky.ts updates a procedural gradient dome, directional lighting, fog and instanced particles. sound.ts uses oscillators and a filtered looping noise buffer. A pointer or keyboard gesture starts the context.
- All geometry and sound are created in the browser. There is no model or API fetch path. Static deployment requires the Vite output with its assets directory.
## Testing boundaries
playtest.mjs and tour.mjs use Vite module URLs for test positioning. They do not ship in dist. production.mjs starts a temporary Vite preview on port 4186 and interacts only via rendered controls. It also flags browser errors and off-origin HTTP requests.
