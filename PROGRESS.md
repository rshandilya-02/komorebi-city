# Work log

## Neighborhood art pass

- [x] Inspected matched Edge captures, revised the square and character, then carried the design through the existing valley. See ART_DIRECTION.md and art-review.html.
- [x] Added a second terrain continuity check after the farmland transition produced a step. Both axes pass. Four automated tests, typecheck and production build pass. Replayed the browser checks for collision, jump, dialogue, eight doors, vehicles, discovery, map, photo mode and saves.
- [x] Medium preset at 920 × 574, same camera and hour. Fountain Square changed from 398 draws and 508,606 triangles to 262 draws and 455,542 triangles. Garden Lane changed from 143 draws and 240,588 triangles to 135 draws and 240,546 triangles. These are samples from the renderer counters. Actor poses and visibility vary.
- [ ] Sustained frame rates on target hardware remain unverified. The last multi-view development run included readings as low as 25.7 fps and as high as 56.2 fps while the project was also being built. An earlier run dipped to 17.2 fps in the lane, then a repeat of that view measured 58.3 fps. Check sustained pacing with the production bundle before tuning further.
- [x] Design, architecture, layout and validation plan
- [x] Ten implementation passes with remaining work listed below

## Delivered

- [x] Original local procedural scenery and articulated characters. About 436 by 409 m of continuous land and waterways, 67 buildings, 17 outdoor residents, eight accessible interiors, three river crossings and eight journal entries.
- [x] Third-person walking, running, jump, orbit, terrain grounding and solid queries. Local character editor, six companion appearances and procedural pet behavior.
- [x] Conversations, seating, doors, reading, sleep, lamp, viewpoints, swing and petting. Bicycle and balloon travel with return flight.
- [x] Time and weather controls, projected shadows, wind shader, water motion, synthetic audio, local saves, map and PNG photo mode.
- [x] Low, Medium and High presets, counters, static Vite build and reproducible browser checks.

## Verification

- [x] npm test checks bridge exceptions, bank blocking, door and secret coordinates, district, slope continuity and boundary samples.
- [x] playtest.mjs in Edge exercises walking into the fountain, jumping, talking, all eight door round trips, cycling, ascent, blocked aerial exit, flight, auto return, discovery, pin placement, environment menu, PNG download event, manual save, reload and malformed save handling. The test uses direct repositioning between independent checks.
- [x] inspect.mjs and tour.mjs captured the opening flow, orbit, square by day and night, street, forest, sunset bridge, café, aerial and rain views. Images are development snapshots. The tour places the camera and player programmatically. Browser checks were grouped across milestones.
- [x] production.mjs checks the built title, journey, settings, map, counters, console and network. A 1240 by 760 headless Edge run showed brief readings of 54.2, 56.7 and 60.0 fps for Low, Medium and High. These are individual readings after preset changes. GPU, warm-up and concurrent workload were uncontrolled. A cold development sample included startup and fell as low as 1.1 fps.

## Open work and known limits

- [ ] Do an uninterrupted walking and cycling tour, including bridge rails, slope edges, NPC paths, doors approached from the sides and all furniture. Minor props and most furniture lack collision. The camera may pass through foliage and roofs. The avatar can overlap objects during automatic seating or petting.
- [ ] Refine pet routes and excursions, more varied daily schedules and activities, boarding and landing animations and transition smoothing. Some pets differ mainly in palette. Vehicle positions are session-only. Bicycle parking dots are fixed.
- [ ] Expand the shared interior layout. The lighthouse uses a temporary elevated view. The crystal falls, cave, fields and garden discoveries are small outdoor scenes. Several street and waterfront details, a moving railway, piano, stray interactions, boats, telescope, richer traffic and fully simulated animal activities remain outside this build.
- [ ] Improve audio variety and listen on speakers and headphones. Current music and ambience use simple synthesis and proximity mixing. Detailed instrument samples, indoor crowds and full 3D spatial sound are absent.
- [ ] Profile sustained travel on integrated graphics, including long sessions and narrow screens. Optimize current draw calls and the large physics-inclusive JS bundle. Static cell culling is implemented. Streaming, automatic DPR adaptation, full LOD, ambient occlusion, bloom, depth of field, reflections and weather-specific ground shaders are outstanding.
- [ ] Test individual settings and every interaction in Chrome as well as Edge. Actual integrated-laptop performance and audio quality remain unverified. No deployment was performed.

## Build log
- [x] 1 foundation typecheck and bundle passed
- [x] 2 square typecheck and bundle passed
- [x] 3 valley typecheck and bundle passed
- [x] 4 interactions typecheck and bundle passed
- [x] 5 transport typecheck and bundle passed
- [x] 6 atmosphere typecheck and bundle passed
- [x] 7 exploration typecheck and bundle passed
- [x] 8 interface typecheck and bundle passed
- [x] 9 profiling typecheck and bundle passed
- [x] 10 final review typecheck and bundle passed
- [x] 10 input and map fixes typecheck and bundle passed
- [x] Visual review typecheck and bundle passed
