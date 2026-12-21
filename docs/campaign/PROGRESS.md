# Campaign progress · KOMOREBI

## Phase 29 · The Heart of Resonance

- MQ17–18 follow the fountain stitch. E descends or reopens the decision. `installHeart`, `nextRoom` and `heartScene` use P29–36 and three durable Keeper seals. Reload outside, then re-enter to resume the last safe stage. Local attempts reset. The south lift returns to town.
- J lists six short activities. `finishVisit` credits unique side proofs. D requires five spanning Create, Witness and Tend plus the main-story evidence. `recordEnding` archives outcomes before playback. A–C reopen the decision, D persists September 18 and unlocks Suzu’s pier meeting.
- F8 presets are test-slot only. `heart.playtest.mjs` uses scripted positioning, real interaction keys, a blocked crossing, reloads and ending skips. The side activities are short adaptations of the design. Travel within each wind or shadow route uses fixed landing points.

## Phases 26–28 · The Other You and The Last Passenger

- `installPassenger` continues the archive handoff through MQ13–16. Find three marked traces around East Station, shelter Sora, compare the ledger and invite the observer. Talk to Ben for service midnight. Ride six impressions, meet Eira, reconstruct the manifest and inspect the central fountain.
- E interacts, Q shows traces, X traverses paired shades, R redirects water, G moves wind, Z rewinds and Y enters memories. At authored seams U previews, E confirms and X cancels or undoes a ticket join from the safe side. Check the journal for four shared outings. `createNewMemory` records each outing once, separately from the nine side-quest proofs.
- `resumeRoom`, `variant`, `traversable` and `stitch` keep room selection and collision deterministic. The south gate returns to the station. Reload outside and re-enter through the marked platform to resume the last completed stage. Temporary puzzle attempts reset. Only one miniature reality is mounted at once.
- F8 shortcuts use the isolated test slot. `node passenger.playtest.mjs` uses scripted positioning, real interaction keys and a keyboard crossing. Automated tests cover both cinematic paths and all three replies.

## Exploration radio

- Live FM searches [Radio Browser](https://api.radio-browser.info/) on demand. The radio no longer loads external playlist players.
- `src/score.ts` selects original Web Audio themes for time, travel, dungeons and the Keeper. Campaign events trigger short musical cues. Master and Music control both, and the radio takes priority during playback.

- The top-right radio offers five original Web Audio scores. Edit `src/stations.ts` to change presets or configure authorized direct HTTPS streams. A listener can also tune a public stream. Live playback uses browser media support and falls back to a local score on error or timeout.
- Master and music scale the radio independently of ambience. Dialogue, cinematics and story events lower playback. `komorebi.radio.v1` stores preferences separately from journeys. Reload requires Play. `radio.playtest.mjs` uses intercepted audio and failure fixtures.

## Phases 24–25 · The Things We Choose to Forget

- `installDream` extends the shelter handoff with MQ11 (power, S06c, P13, Nemu and five invitations), MQ12 (P18–19, S07, observer and surface return) and the MQ13 objective only. `memories` and `sequence` define evidence and ordering. Rei’s wave is separate from the dock bell.
- E interacts, Q reveals, R redirects water, Z rewinds, G unfolds the corridor and Y enters the cup or invited dreams. Return south to wake. Reload restores the archive with permanent repairs, guardian progress and completed memories. In-progress arrangements reset. Only the current room is mounted.
- F8 offers isolated starts and previews. `node dream.playtest.mjs` uses scripted positioning and real key inputs. The five worlds share a three-fragment puzzle structure. The recording uses captions and a personalized procedural projection.

## Phases 22–23 · The Sixty Seconds That Never End

- `installClock` owns MQ09 (Ren, P10, S05c, Kiro and Rewind), MQ10 (P11, S06a/S06, P12 and S06b) and the MQ11 Memory Archive objective only. `Moment` evaluates registered local motion with a ten-second rewind limit.
- E interacts, Q reveals historical markings, R cools or drains, G moves regulators and Z rewinds marked objects. T still opens Environment. The south exit returns to the square. Re-enter to resume the latest completed floor. Temporary inputs and timing windows reset on reload.
- S06b enables the archive door. F8 offers isolated chapter shortcuts. `node clock.playtest.mjs` uses scripted positioning at interactions and keyboard movement for the timed crossings and river route.

## Phases 20–21 · Where the Wind Remembers

- `installWind` owns MQ07 (Mae, P07 and Cloudhill), MQ08 (P08, S05, Zephi, flight and S05b/P09) and the MQ09 clock tower objective. `sample` supplies deterministic volume forces to the balloon and glider.
- E operates mechanisms and starts the northbound balloon at Cloudhill. Steer with WASD, use Q for historical paths, R for water, G for marked wind devices and hold W + Space at the arch. L returns to Cloudhill. F remains ordinary vehicle boarding.
- Continue returns island journeys to Cloudhill. E resumes from a completed stage. Partial inputs reset. Use the isolated F8 shortcuts or run `node wind.playtest.mjs` against Vite for a mix of scripted positioning and keyboard traversal.

## Phases 18–19 · The Town Beneath the Lake

For a traversal check, run `node waterwalk.playtest.mjs` against local Vite. It starts at the isolated district entrance, uses keyboard movement for the full round trip and checks pet proximity, archive access and document cancellation.

- `installLake` registers MQ05 (Rei, logbook, P05, S04a), MQ06 (reservoir, P06, Mizu, archive and return) and only the MQ07 observatory objective. S04 introduces Mizu, S04b compares the newspaper photograph and S04c closes the chapter by the river.
- E operates fixed mechanisms. Q reveals inscriptions and the original channel. R works only at marked water targets, including the archive, river and fountain. The south arch always leads out. Return to Rei after reading the paper.
- `passage` gates both companions on completed stages. The submerged room loads on descent. Continue returns to the shore with completed stages intact and transient settings reset. Use F8 in the isolated slot for chapter shortcuts. `npm test` covers both chapter paths. Run `node lake.playtest.mjs` against local Vite for the mixed keyboard and scripted route.

## Phases 15–17 · The Girl Who Doesn't Exist

- `installForest` extends MQ03 through the feather and three witnesses, pet guidance, P02–P04, S03, Luma's trials, Echo Vision and S03b. The recording resolves the former MQ04 shrine entry and checkpoints at MQ05. Lake content stops at the objective.
- `shrine` owns nearby interactions, paths and tagged echoes. E interacts, Q toggles vision after bonding, K skips films. Walk during the middle of the recording. Station, fountain and home discoveries persist separately.
- Completed stages persist. Unfinished rotations, path attempts and active vision reset on reload. F8 offers isolated chapter shortcuts. Run `forest.test.mjs` with the test suite and `forest.playtest.mjs` against local Vite for the chapter route.

## Phases 11–14 · The Night That Stood Still

- Rest at Home after MQ01 and PQ01. Closing the evening message starts MQ02. The narrative appointment advances to 1427 independently of display settings. Use E at the door, follow your pet to the east fountain lamp, then answer Yuna. S02 and S02b support Esc and K.
- Continue during the night returns to the stable pre-night save outside Home. Rest again to retry. No partial night, route or camera is serialized. Dawn commits the home checkpoint, loop minute 420, resetSeen and MQ03. The optional blueFeather clue persists. Only the first Chapter 1 objective is present.
- See campaign/night.ts for progression, campaign/guide.ts for pet movement, night.ts for scene ownership and whale.ts for procedural geometry. Isolated F8 includes stage previews. Use night.playtest.mjs and recovery.playtest.mjs with the development server.

## Phases 8–10 · arrival and first day

- S01 → S01a → Ben at (179,89). Both playback paths open the same conversation. `installDay` registers MQ01 and PQ01. `keyOwned(progress)` uses the once-only houseKey handoff. Home is at (−24,−15). Revisit Ben after cancellation.
- PQ01 reuses met villagers and discoveries. Clock tower, Old Cherry and Star terrace record clockPause, petLight and ridgeLight. Inspect Home's photo twice across three meetings and check the calendar. Rest sets `firstNightReady` at MQ02 in the prologue. Visual time never starts the night.
- Isolated F8 provides arrival replay, quest setup, individual previews and readiness. day.test.mjs and day.playtest.mjs cover recovery and progression. Browser routes use scripted positioning. No night sequence yet.

## Phase 7 · A Beautiful Place to Get Lost

- New Journey starts MQ01 at East Station (179, 88) and requests S01. Skip and completion save the same arrival through the campaign controller. Continue loads directly. Free exploration retains the fountain start. F8 → isolated slot → Replay train uses trainPreview without story effects.
- See opening.ts for the timeline and train.ts for the temporary carriage, actors and scenery. Town rendering pauses during playback. Announcement captions and a chime accompany local English speech where available. No station dialogue or later quests added.
- Run train.playtest.mjs against the development server on port 5173 to check both paths, reload and isolated replay.

## Phase 6 · cinematic playback

- Register a typed `Cinematic` with `cinema.register(definition)` in src/campaign/cinema.tsx. Keep its disposer. Use `cinema.play(id)` or CINEMATIC_REQUESTED during free outdoor exploration. Playback rejects conflicting modes and completed story IDs. Cancel on interruption with `cinema.cancel()`.
- Timeline seconds start at zero. Easing belongs to the destination key. Fade runs from black (−1) through clear (0) to white (1). Actor positions, visual hour, lighting, audio and freeze channels are temporary. Timed lines use the dialogue resolver without choices. Reserve CINEMATIC_CUE for presentation. Attach required rewards to CINEMATIC_COMPLETED quest goals, which also handle skips. No timeline state is saved.
- In development use F8 → Open isolated test slot → start or continue → Play fountain scene. Esc pauses or resumes, K skips, F8 allows replay. The preview grants no progress. No story sequences registered.

## Phase 5 · branching dialogue

- Register a typed Conversation with `dialogue.register(definition)` from src/campaign/game.ts and call its disposer on teardown. See dialogue.ts for priority, once, when, otherwise, canClose, per-node speakers and responses. Original Talk text remains the fallback. Automatic fallback cycles and missing references are rejected.
- Use `dialogue.current()`, `advance(page,index?)` and `cancel()`. Confirmed effects commit once through `campaign.commitReply`. Persisted decisions and fired IDs survive cancellation. Author re-entry conditions for interrupted choices. DIALOGUE_COMPLETED carries the conversation ID for quest goals. DIALOGUE_CANCELLED grants no completion. Live UI, camera offsets and input restrictions are transient.
- F8 isolated journey → Start dialogue quest → Mio near (3,7). E or Enter reveals or continues, numbers or clicks select, Escape cancels where allowed. DQ02 and its branches in mio.ts are development-only. Reset the test campaign to try the other choice. No chapters or cinematic playback.
- TypeScript, 31 automated tests, production build and Edge dialogue, quest, exploration and migration checks passed. Verified mid-conversation and completed reloads with disposable browser storage. Vite still warns about bundle size.

## Historical Phase 4 · quests, interactions and journal

- Runtime uses `selectTarget` for scoped, facing-aware interactions. E rechecks its displayed target. F and P select vehicles and pets separately. PLAYER_INTERACTED now carries an action ID. Outdoor occlusion uses Rapier. Future partitioned interiors need their own sight checks.
- Use `campaign.defineQuest` with cleanup, `offerQuest`, `startQuest`, `trackQuest` and `goals(progress, definition)`. Progress.book stores counts, unique targets and tracking in v2 saves and checkpoints. Older snapshots default to an empty book. Rewards currently grant flags.
- F8 → Open isolated test slot → start or continue a journey → Start welcome quest. Speak to a villager, approach the fountain, meet three different villagers total, pet with P and visit Old cherry (−86,118). J toggles the journal. No campaign chapters added.
- Resumed verification passed TypeScript, 27 tests, production build and Edge checks for quest, gameplay, Phase 3, migration, production presets and F8 exclusion. Browser routes used scripted positioning. Vite still warns about bundle size.

## Historical Phase 3 · campaign engineering foundation

Read [engine guide](16_CAMPAIGN_ENGINE.md) and [permanent rules](15_CAMPAIGN_RULES.md). This supersedes the Phase 2 starting instruction below. The campaign foundation is implemented. Content remains unauthored in code. Existing exploration is the only ordinary player-facing experience.

- Implemented typed campaign facts and IDs, guarded mutations, event FIFO, conditions, indexed triggers, time and input ownership, local v2 save validation and previous-head fallback, outdoor checkpoint rollback and safe runtime hooks. The Phase 3 brief expands E01–04 and parts of E05. It does not deliver every proposed roadmap feature.
- Keep komorebi.v1 read-only. The storage choice for these small snapshots is localStorage. No transactional multi-branch store, clip database or full revision history. Changed-head detection cannot make concurrent tabs atomic.
- In development use F8 → Open isolated test slot → New Journey → Set out → Start test campaign. Talk to Mio, enter and leave Café, pet with P, checkpoint, save and Continue after refresh. Test facts stay in komorebi.test.v2.
- Automated verification used Node's test runner (20 passed including 4 existing), standalone TypeScript checking and npm run build. Vite reported a large JS chunk and ignored dependency directives. No performance benchmark for the new version.
- Headless Edge checks used isolated storage, synthetic legacy data, scripted positioning and actual keyboard/UI actions. Existing movement, doors, vehicles, photo, discovery and save checks passed. The F8 flow passed including refresh, one-shot suppression, checkpoint restore and reset isolation. Production launched, migrated the fixture and did not expose F8 even with the test query. A bundle scan found no panel labels, test-slot key or scenario trigger registration IDs.
- Untested areas include extended sessions, real user saves outside fixtures, forced hot reload during an interaction, hardware coverage and simultaneous browser tabs. Chapter-specific objectives, cinematic playback, freeze, world patches, gameplay abilities, guardians and endings remain future work.

**Recommended next package** — Finish E04 space and interaction ownership. Add phase/floor-aware action IDs, eligibility and execution revalidation, safe local surfaces and cancellation fixtures. Then prove E05 camera and independent time channels on a neutral test scene before authoring the prologue.

## Historical Phase 2 · narrative design only

Read [permanent rules](15_CAMPAIGN_RULES.md) first. The fifteen numbered documents define The Town That Dreamed of Tomorrow. No campaign code, gameplay changes, assets or migrations have been implemented. The verification below belongs to the earlier audit. No application build or playtest was required for these documentation edits.

**Scope** — Prologue, seven numbered chapters and finale. MQ01–18, SQ01–10, P01–36, seven Echo bonds and four outcomes. Estimated critical path 360–515 minutes. Target 6–10 hours including typical optional play, subject to playtesting. The numbered design supersedes the audit's example diary slice. See [main ledger](04_MAIN_QUESTS.md), [reveal locks](09_DIALOGUE_AND_FORESHADOWING.md) and [outcome criteria](11_ENDINGS.md).

**Next authorized engineering session** — Start [E01](13_IMPLEMENTATION_ROADMAP.md) in isolation. Inspect src/saves.ts, src/state.ts and src/ui.tsx against the current checkout. Capture synthetic legacy fixtures, freeze the old decoder, test every field and failure category, and prove no read mutates komorebi.v1. Defer storage cutover to E02. Keep story opt-in and client-only. First creative validation gate is the train through Luma at E07.

**Design checks completed** — Reviewed prerequisites, ability order, reveal gates, receiver anchors and checkpoint rules. Checked 59 local Markdown links across 22 files, table widths, sequential IDs, all 36 puzzle cards and their main quest coverage. Chapter totals are 360–515 minutes. Enumerated all 512 subsets of the nine eligible side stories against the written category rules. 235 qualify before common story gates. These are document checks only. Visual legibility, player interpretation, performance and pacing remain untested. Preserve chosen identity, distinguish the two Soras and maintain an exit to ordinary travel.

## Phase 1 historical audit

**Status** · Audit complete against b23fed2. No campaign implementation started. Only documentation is proposed for source control. The design in [Campaign architecture](CAMPAIGN_ARCHITECTURE.md) is prospective.

## Verification

Node 24.12, npm 11.6.2. npm ls --depth=0 confirmed installed versions. Tests and the production build ran in a separate ordinary project copy to protect dist. Earlier temporary locations encountered Vite permissions, TypeScript execution under node_modules and preview startup problems. The successful run supersedes those attempts.

- npm test passed 4/4 covering river crossings, doors/districts/secret bounds, terrain edges and meadow behavior.
- npm run build passed TypeScript and Vite 7.3.8. Vite transformed 3,021 modules in a build reported at 20.52 s. JS 3,609.65 kB, gzip 1,241.57 kB, CSS 13.89 kB. Large chunk warning.
- production.mjs ran in headless Edge via Playwright at 1240 × 760. No page or console errors or external requests observed.
- playtest.mjs exercised eight directional taps, fountain collision (stopped near Z 2.706), jump, conversation, café and door coverage across eight interiors, bike, balloon including blocked unsafe dismount and return, map pin, discovery, time, photo download event, reload and invalid save. No reported errors. Scripted repositioning reduces route coverage. A download event does not establish image fidelity.
- inspect.mjs and tour.mjs completed after retrying a development reload. Reviewed title, daytime square, nighttime square, café and aerial views. The rerun overwrote 13 ignored project-root captures without preserving their prior versions (day, night, street, forest, river, rain, air, door, inside, start, person, game and walk PNGs). No tracked game code or dist output changed. Direct future captures to a fresh directory.

## Observed renderer samples

Production Fountain Square at XYZ (0,0,10). Each sample reported 767 solids and 12 textures.

| Quality | FPS | ms/frame | Draws | Triangles | Visible base batches |
|---|---:|---:|---:|---:|---:|
| Low | 60 | 16.7 | 222 | 403122 | 69 |
| Medium | 30.4 | 32.8 | 261 | 455462 | 165 |
| High | 28.0 | 35.7 | 276 | 496426 | 202 |

Separate 800 × 500 development tour samples showed 44.5 FPS at night, 48.6 in forest, 35.8 in rain, 27.6 in flight (365 draws, 430508 triangles, 202 visible base batches) and 32.4 in café (56 draws, 22308 triangles). Excluded cold startup. These are short samples under concurrent workload. They cannot isolate hardware, shader, scripting or GPU costs. Do not compare across resolutions as a controlled experiment. No soak, heap trend, device matrix or percentile timing was established.

## Historical technical handoff · superseded by Phase 2 above

Komorebi is a client-only React Three Fiber valley with procedural Three.js assets, Rapier queries, Zustand preferences and mutable runtime state. Keep free exploration available and the current art direction intact. Eight interiors, 19 people including two hosts, eight discoveries and a pet are available. Existing lines are local conversation cues. No narrative progression exists. Use [the registry](WORLD_LANDMARKS.md) for map positions. Its IDs are suggestions. Never teleport to a building pivot.

First protect komorebi.v1 with fixtures, independent validation and rollback. Then introduce stable IDs, typed story facts and events, scoped interactions and one owner for player, camera and time during sequences. Prove an optional Jun → Emi → cabin diary → Lantern pond memory before expanding. Require safe skip, reload, retreat and ordinary play. Keep altered props, collision and interactions synchronized. Profile a small local change before adding guardians, abilities, recordings or endings. See [delivery gates](CAMPAIGN_ARCHITECTURE.md) and [risks](TECHNICAL_RISKS.md). No plot or implementation has been approved by this audit.
