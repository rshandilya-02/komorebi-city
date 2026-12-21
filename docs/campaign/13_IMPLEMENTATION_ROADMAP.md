# Engineering roadmap · no implementation yet

E numbers are future work packages, independent of narrative chapters and planning phases. Existing source names below live under src/ and .mjs scripts at repository root. Proposed modules are relative to src/campaign/ with test scripts and fixtures in a proposed tests/campaign/ folder. Add the smallest interfaces needed for each milestone. Every package must preserve npm test, npm run build and ordinary playtest coverage. Isolate browser captures in a fresh directory.

## E01 · Protect existing journeys

- **Dependencies** — none
- **Existing** — saves.ts, state.ts, ui.tsx, tests.mjs
- **Proposed** — legacy.ts, fixtures/v1.json, migration.test.mjs
- **Work** — Freeze decoder, inventory writers, isolate read-only import projection and fixtures before changing storage.
- **Accept when** — Valid journeys retain all values, invalid and future versions distinguished, original key byte-identical.
- **Check** — Compare all fields, unknown discoveries, corrupt JSON, invalid coordinates, blocked storage and startup write spy.
- **Risk** — Live defaults silently invalidate saves.

## E02 · Persist revisions

- **Dependencies** — E01
- **Existing** — saves.ts, ui.tsx
- **Proposed** — repository.ts, checkpoint.ts
- **Work** — Add IndexedDB transactional head, previous revision, branch backup, centralized writers and recovery UI.
- **Accept when** — Import verified once, failure leaves good head reachable.
- **Check** — Reload during autosave, two tabs, quota, title edits, reset and pagehide.
- **Risk** — Interrupted writes or older clients.

## E03 · Facts and identities

- **Dependencies** — E01
- **Existing** — layout.ts, actors.ts, rooms.ts, state.ts
- **Proposed** — ids.ts, rules.ts, events.ts, validate.ts
- **Work** — Map names and room IDs, define pure reducers and validate dependencies.
- **Accept when** — Repeat events cannot duplicate grants. Disabled campaign inert.
- **Check** — Shuffle tuple bindings in fixtures, reject missing IDs, cyclic prerequisites and orphan effects.
- **Risk** — NPC appearances depend on original order.

## E04 · Own control and space

- **Dependencies** — E02 E03
- **Existing** — main.tsx, photo.ts, travel.ts, world.ts, rooms.ts
- **Proposed** — mode.ts, spaces.ts, actions.ts
- **Work** — Arbitrate modes, scope prompts and recovery, test a temporary local floor and safe return.
- **Accept when** — No stale interaction or pose writes during handoff.
- **Check** — Blur, held arrows, zoom, unsafe landing, wrong floor, room swaps and failed load.
- **Risk** — Indoor X convention and recovery.

## E05 · Freeze and restore

- **Dependencies** — E04
- **Existing** — sky.ts, sound.ts, main.tsx, square.ts, actors.ts, world.ts
- **Proposed** — sequence.ts, clocks.ts
- **Work** — Independent clocks, audio ramp, camera tracks, pose ownership, skip and cleanup.
- **Accept when** — Water, birds and residents hold while companion moves. Settings recover.
- **Check** — Inspect still frames, scheduled sound tails, pause, skip and photo conflicts.
- **Risk** — Absolute-time jumps.

## E06 · Playable prologue

- **Dependencies** — E05
- **Existing** — ui.tsx, actors.ts, rooms.ts, Atlas.tsx
- **Proposed** — dialogue.ts, journal.ts, content/arrival.ts
- **Work** — Build MQ01–02, train, key, appointments, pet route and date reset.
- **Accept when** — From new and imported saves reach Home title or remain free.
- **Check** — Both seats, alternate keepsakes, pet obstruction, disabled auto time, skip before P01.
- **Risk** — Early forced story or invisible actors.

## E07 · Shrine slice

- **Dependencies** — E06
- **Existing** — landmarks.ts, art.ts, actors.ts, world.ts
- **Proposed** — boards.ts, abilities.ts, content/shrine.ts
- **Work** — MQ03–04, mirrors, maze, Luma trust, Vision and one permanent SQ08 response.
- **Accept when** — One full story arc survives reload from every boundary.
- **Check** — Mirror permutations, prompt revalidation, all pet variants, duplicate grant, returns and baseline performance.
- **Risk** — Bloom cost and tutorial confusion.

## E08 · Water and wind

- **Dependencies** — E07
- **Existing** — travel.ts, sky.ts, landscape.ts, world.ts
- **Proposed** — surfaces.ts, content/lake.ts, content/wind.ts
- **Work** — Ship MQ05–06 first, then MQ07–08 with glide landing and model.
- **Accept when** — Flood evidence and follower proof obtainable independently of manual piloting.
- **Check** — Water occupancy, wrong chimes, guided flight, blocked landing, aerial culling.
- **Risk** — Flight clearance and overdraw.

## E09 · Selective time

- **Dependencies** — E08
- **Existing** — main.tsx, actors.ts, sound.ts
- **Proposed** — objectHistory.ts, content/tower.ts
- **Work** — MQ09–10, short buffers, step mode, correction bays and retreat.
- **Accept when** — Only designated objects rewind. Both escape modes converge.
- **Check** — Empty history, late input, pauses, interruption per bay, low frame rate.
- **Risk** — Physics and timeline divergence.

## E10 · Dreams and identity

- **Dependencies** — E09
- **Existing** — rooms.ts, ui.tsx, actors.ts
- **Proposed** — content/dreams.ts, content/lab.ts
- **Work** — MQ11–12, invited sets, disclosure rules, photo and lab.
- **Accept when** — Four dreams in any order then Mae. No identity before lab.
- **Check** — All 24 orders in reducer, both name responses, privacy, pet changes and exit.
- **Risk** — Leaking names through UI.

## E11 · Shadow evidence

- **Dependencies** — E10
- **Existing** — art.ts, world.ts, actors.ts
- **Proposed** — patches.ts, content/shadow.ts
- **Work** — MQ13–14, logical shadow links, ledger and visor.
- **Accept when** — Low preset supports entire route.
- **Check** — Lamp permutations, hidden actor prompts, 327 plates, offer both seats.
- **Risk** — Shadow maps disabled on Low.

## E12 · Rail and seams

- **Dependencies** — E11
- **Existing** — rooms.ts, travel.ts, sound.ts
- **Proposed** — content/rail.ts, stitch.ts
- **Work** — MQ15–16, sequential carriage loading and certificate.
- **Accept when** — Six stamps and emergence reveal with one active tableau.
- **Check** — Reload each door, seat variants, repeated swaps, early seal rejection.
- **Risk** — Duplicate geometry and premature disclosure.

## E13 · Neighbors

- **Dependencies** — E12
- **Existing** — Atlas.tsx, photo.ts, sound.ts, ui.tsx
- **Proposed** — content/neighbors.ts, proofs.ts
- **Work** — Complete remaining SQ definitions, integrate SQ08, permanent patches and callback previews. Gate SQ07 conclusion.
- **Accept when** — Nine distinct responses and pending promise survive resume.
- **Check** — Test every quest early and late, soundtrack mute, revisit, no download dependency.
- **Risk** — Optional content blocking main path.

## E14 · Heart and Keeper

- **Dependencies** — E12
- **Existing** — main.tsx, square.ts, art.ts
- **Proposed** — content/heart.ts, content/keeper.ts
- **Work** — MQ17 and P36, chamber outputs, refuge and return lift.
- **Accept when** — All verbs used, safe exit and re-entry after every board.
- **Check** — Break seals early, reload each stage, replay lock, skip and assist.
- **Risk** — Stacked collision and high effects cost.

## E15 · Outcomes and tomorrow

- **Dependencies** — E13 E14
- **Existing** — saves.ts, ui.tsx, actors.ts, sky.ts
- **Proposed** — endings.ts, routines.ts
- **Work** — Finish MQ18, branches, eligibility, post-day routines and SQ07.
- **Accept when** — Four results reachable, D preserved across later outcomes.
- **Check** — Enumerate 512 proof subsets, missing story facts, repeat callbacks, missed appointment and quota.
- **Risk** — Branch overwrite or hidden lockout.

## E16 · Optional personal ghosts

- **Dependencies** — E04 E11
- **Existing** — main.tsx, actors.ts, travel.ts
- **Proposed** — clips.ts, ghost.ts
- **Work** — Consent, sampling, bounded persistence and visual playback.
- **Accept when** — Recorded samples agree and gameplay state unchanged.
- **Check** — Erase, full buffer, phase switch, dismount, menu, missing data and frame variation.
- **Risk** — Privacy, storage pressure and route drift.

## E17 · Release qualification

- **Dependencies** — E15 plus E16 if shipped
- **Existing** — tests.mjs, playtest.mjs, production.mjs, tour.mjs
- **Proposed** — campaign.test.mjs, routes.mjs
- **Work** — Exercise free and story routes, profile scenes, tune hints and duration.
- **Accept when** — No save regression, spoilers, softlocks or sustained resource growth in agreed test matrix.
- **Check** — Fresh and legacy completion, all outcomes, repeated visits, offline assets, reduced motion, keyboard and silent play.
- **Risk** — Short snapshots hide long-session stalls.

## Scope and exit decisions

E01–05 are the foundation. E06–07 are the first creative production gate. Playtest whether the pet earns trust, whether players suspect a loop without guessing identities and whether the first verb is understandable without text. Revise before scaling content. E08–12 and E14 are high-complexity custom spatial work. E13 and E15 need substantial writing and branch QA. Defer E16 if resource or schedule pressure threatens core stability.

Planning estimate for an experienced small team reusing procedural assets, text-first dialogue and modular rooms is 8–12 person-weeks for E01–05, 6–10 for E06–07, 24–40 for E08–12 and E14, 12–20 for E13 and E15, 2–4 for optional ghosts and 8–14 for qualification and polish. Total 60–100 person-weeks including ghosts, excluding full voice production and localization. This is an early scope estimate, not measured velocity. Re-estimate after E07 using puzzle authoring, animation, device and playtest data.

Profile identical production routes on representative mid-range hardware. Establish a baseline before adding content. Compare three warmed 60-second runs per route using median and p95 frame times, draws, triangles, resource counts and heap trends. Aim for a viable 30 FPS preset with 33.3 ms frame budget, reducing optional particles, shadows and remote detail first. Verify no loss of gameplay cues on Low. Repeat room cycles and a full-length session. Audit snapshots do not guarantee performance.
