# System capabilities

Current behavior comes from the files named below. Each “Extension” describes future work only.

## Player and camera

src/actors.ts human builds grouped primitives, merges rigid pieces with stitch and articulates the body, head, backpack, arms, legs, knees, ankles and eyes. Its move(t,v,pose) blends gait, landing, bob and blinking. Sit, Bike, Jump, Pet, Read, Fish and Wave are pose strings. No imported skeleton or clip player. cast projects p and g.face every frame. Photo poses take priority over seat, bike, timed action and jump. Some animation uses speed even when blocked.

src/main.tsx Runtime uses camera-relative normalized movement at 5 units/s, Shift 7, exponential velocity smoothing and shortest-angle facing. Jump sets g.vy to 6, gravity subtracts 17 per second. Height clamps landings. X then Z are tested separately for sliding. Outdoors free checks safe plus a Rapier radius 0.34 ball at ground +0.43 irrespective of jump altitude. Indoors X > 500 uses fixed rectangle and furniture exclusions instead. Ground is single-valued. Walkable floors cannot be stacked by adding meshes.

Spawn is (0,0,10), face π. start restores saved X,Z and computes Y. Recovery for nonfinite position, Y below −8 or outdoor |X| or |Z| above 220 resets location, ride, vertical velocity, sitting and room. It does not guarantee all transient variables are clean. No combat respawn.

Orbit follows p +1.28 vertically, adds slope compensation, raycasts against Rapier, shortens distance by 0.25 on hit and enforces ground clearance. Zoom 2–15, room 4, bike 8, balloon 18 + zoom with elevated focus. Deck raises the focus by 21 for ten simulation seconds. Photo snapshots yaw, pitch, hour and weather. fly adjusts FOV even on the way out. Welcome and Character directly own the camera before that branch.

**Extension.** Give a cinematic explicit input and camera ownership in Runtime. A menu suppresses translation but leaves animation running and is not a full lock. Block shortcuts, UI actions, zoom, pet, travel, recovery conflicts and trigger scans as appropriate. Clear keys, tapUntil, vel and g.vy. Defer starting while mounted or swinging unless explicitly supported. After room changes validate a free destination using the correct space and freshly applied solids. Set p, face, yaw, pitch, pet and camera together. Give cast an explicit pose override and skip ordinary locomotion writes. Resolve the timeline camera before fly or follow can reset it. Release on finish, skip, error or reload. Restore camera FOV/projection and permitted user settings. Commit intended narrative changes separately.

## NPCs and pet

See [registry](WORLD_LANDMARKS.md) for every name and coordinate. Outdoor tuples are [x,z,name,lineA,lineB]. The closest conversation uses g.t % 6 > 3. Talk types one line, supports reveal and close, and stores no branch or memory. No personality model. Appearance, props and poses use index. Odd indices except 9 and 11 walk ±2 on X via sin(t × 0.45 + index) between hours 6 and 20, otherwise return to anchor. They turn within three units. Rei faces the water. Outdoor roots hide indoors or beyond 50 units, but the interaction loop still checks all roots. The two indoor hosts use human without a retained move updater and use room actions.

**Extension.** Bind stable NPC IDs to roots, dialogue and quests independently of array order. Resolve availability before both rendering and prompting. Evaluate conditional lines in explicit priority order against facts, memory version, relationship, phase and location. Provide fallback conversation. Choices emit one validated selection. Store what was learned independently of what dialogue currently reveals. A script should acquire the actor, override its normal route, move through validated waypoints, animate, then return to an appropriate home or persisted absence.

The six choices are orange, black or white cat, Shiba Inu, golden retriever or small brown dog. pet uses shared procedural anatomy with palette and ear variation, moving legs, tail, blinking and head motion. cast derives modes every frame. Follow above 1.24 units, Run above 3, retreat below 0.68, Sit after 5 idle seconds, brief Explore turn at 7–12, Sleep after 24. Direct steering uses free. Beyond 9 units or after 1.2 seconds blocked it snaps back near p. No path search. P positions it in front for a two-second reaction. Vehicle positions use the bicycle basket or balloon offset. Pet position and timers are transient.

**Extension.** Add one higher-priority pet directive to cast for hold, lead, investigate, react or perform. Use authored reachable routes with wait points, a leash, timeouts and cancellation. Suspend normal snap-back only while directed. Prevent crossing water or changing rooms independently. Detect an object at the pet’s actual position, then emit a deduplicated discovery. Keep an alternate player action available if the pet cannot reach it.

## Interactions

src/world.ts actions and src/rooms.ts roomActions contain {x,z,label,run}. Runtime chooses the nearest XZ distance strictly below 2.6, tests NPCs afterward and stores g.near and g.use. No line-of-sight, height, objective, visibility or cooldown guard. E stands up first if seated. F is separate. A vehicle prompt can replace the displayed action.

| Existing surface | Trigger and effect |
|---|---|
| Eight named doors | Registry entry anchors. enter stores outside, yaw and facing, moves to (600,0,3). leave restores them |
| Six benches | (±7,9), (±10,−5), (146,−157), (−189,105). Sit and reorient |
| Eight secret zones | Five-unit automatic discovery. Old cherry, Firefly hollow, Glass beach, Star terrace, Lantern pond and Crystal falls also open text. Cloud swing seats and moves the player. Cedar cabin points to the indoor diary |
| Pier and fire | (0,188) attracts ducks for 12 seconds. (15,183) seats facing fire |
| Outdoor residents | 17 dynamic prompts with two lines each |
| All rooms | Local (0,4.5) exit and (−2,0.62) seat. Local X adds 600. Space must include room ID |
| Café and Library | (2.9,−2.8) Sora or Emi single line |
| Home, Cabin, Library | (−3,−3.25) book or diary. Same poem with different headings |
| Home and Cabin | (−3,2) sets hour 8. Home also has (4,2) wardrobe and (0,−3) light |
| Bakery and Flowers | (−2,−1.4) sample roll or smell roses, text response |
| Station and Lighthouse | (0,−3) timetable. (−3,−1) exits to temporary sea view |
| Companion and travel | P or HUD pet control. F within 2.8 of bike or 3.5 of balloon. B bell, L auto-return |
| Map and photography | Pin, clear, zoom, pan, recenter, optional minimap, journal and downloadable PNG. No evidence inventory |

src/travel.ts transport keeps active bike and speed locally. Steering changes yaw and face together. Wheels and lean use speed. Flight clamps X ±212, Z −206..187, Y up to 135. Each frame checks all solids for clearance. Exit requires safe and height within 0.42 of ground. Session vehicle positions do not persist.

**Extension.** Keep prompt selection, but add ID, space, phase, guard, priority, interaction radius and typed effect. Revalidate on activation. Reuse reading UI for inspecting letters. Add durable item/clue sets and explicit puzzle state for mechanisms, sequence order and unlocks. A guarded transition must replace unconditional door activation. Use separate enter/exit volumes with hysteresis for automatic events. Do not put irreversible effects inside the repeated nearest scan.

## Environment control

| Existing producer | Current behavior | Proposed control |
|---|---|---|
| src/sky.ts atmosphere | If no menu and auto, hour advances by dt × speed / 75 modulo 24. Default day is 30 simulation minutes. Automatic weather reselects using Math.random at g.t deadlines spaced 180 s, even during menus | Keep player preferences separate from resolved scene overrides. Freeze clock and suspend random selection independently |
| sky.ts and main.tsx | Night factor ramps 17–19 and 7–5. Moving directional light and separate luminous sphere, hemisphere fill, gradient dome, linear fog, batched stars and clouds | Resolve sky colors, visible disc, fog, intensity and direction after normal evaluation. No separate astronomical simulation |
| sky.ts | Clear, Cloudy, Mist, Rain, Windy, Snow. Up to 420 instanced motes. Weather changes light, fog, particles and motion | Add bounded anomaly presets, distinct from saved weather. A local shader pass can distort selected surfaces. Full-screen effects require new rendering support |
| world.ts, square.ts, landmarks.ts | Wave and breeze uniforms, clock hands, glass emission, jets, falling water, swing, rotating mill, beacon, moving car, flock, fire, distant ridges | Feed separate water, foliage, prop and wildlife clocks. Freeze accumulated time per channel rather than setting a speed multiplier against absolute time |
| main.tsx, travel.ts, actors.ts | Drei Sparkles, burner/sway, NPC routes and pet animation have separate update paths | Explicit pause hooks or controlled replacements where necessary. Stopping g.t alone misses independent timers |
| src/sound.ts | Gesture-unlocked noise buffer, stereo river pan, shore mix, filtered wind/rain, melody, chirps, footsteps and short effects on Web Audio time | Add scene buses with gain ramps, cancel scheduled cues, respect user volume. No full positional mixer today |

For global suspension hold world clocks and input, leave rendering and cinematic time active. Keep a scoped stack of overrides, restore in reverse order and recompute the current underlying state. A variant needs coordinated visual, collider, interaction, route, sound, map and save changes. Hiding the outdoor group does not remove its colliders or prevent animate from executing.
