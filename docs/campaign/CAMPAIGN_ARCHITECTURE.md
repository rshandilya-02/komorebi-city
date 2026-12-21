# Proposed campaign architecture

**Design only. No campaign code exists in this audit.** Preserve the static client, visual vocabulary, existing exploration loop and optional play. Free exploration should remain selectable before the first story event and after any ending. Do not gate travel, change the normal clock or make a guardian hostile by default.

## Smallest useful boundaries

Use one serializable campaign slice beside Profile in src/state.ts, a pure rules module, a scoped sequence runner, a world adapter and versioned storage. Keep definitions separate from player-specific state. Names below map the requested responsibilities to proposed modules under src/campaign/. They do not imply singleton instances.

| Concept | Proposed home | Contract and existing seam |
|---|---|---|
| StoryManager | rules.ts | Reduce validated events into chapter transitions, flags, durable choices and ending IDs. No Three or React references |
| QuestManager | rules.ts + selectors | Derive eligible quests and current objectives from definitions and facts. Persist accepted state and non-derivable counters. Expose journal selectors to UI |
| DialogueManager | dialogue.ts + existing Talk | Select a node by actor ID, phase and guards. Return text, permitted responses and next IDs. Keep typewriter/reveal separate from confirming a choice |
| GameEventBus | events.ts | One bounded, typed FIFO per game session, drained at a known tick boundary. No global pub/sub network |
| WorldEventManager | triggers.ts | Resolve proximity crossings, clock thresholds and puzzle inputs. Emit semantic events only on changes |
| WorldStateManager | world.ts adapter | Project variant patches into existing build, rooms, solids, visible actors and Atlas. Provide apply and release |
| AbilityManager | rules.ts + input adapter | Validate unlock and context, issue bounded effects through existing controller. Reject during menus, travel or locked scenes |
| GuardianManager | actors adapter + rules | Spawn nearby named guardians, select behavior and persist bonds. Reuse pose/route interfaces. An encounter can resolve through observation, puzzles or retreat |
| PuzzleManager | puzzle definitions + rules | Record per-ID inputs and solved state. Validate prerequisites, reset transient attempts and make rewards idempotent |
| MemoryManager | selectors + recordings repository | Separate narrative memories from positional playback. Reuse journal presentation. Do not put frame data in Zustand |
| CheckpointManager | extend src/saves.ts | Capture a safe space/anchor and committed campaign revision. Restore only after validation and world projection |
| CinematicManager | sequence.ts | Acquire input, actor, environment and camera ownership. Support skip, interruption, completion and disposal |
| TimelineManager | sequence.ts track evaluator | Evaluate camera, pose, sound and effect tracks against one scene clock. If story timelines diverge, represent them as durable branch facts in rules.ts |

## Data and tick contract

Definitions should be local typed records for chapters, actors, spaces, trigger volumes, dialogue nodes, quests, abilities, guardians, puzzles, scenes, memories and endings. Use immutable namespaced IDs and a content revision. Anchor references include space, phase, point and optional facing. Store text separately from identity. Validate duplicate IDs, dangling references, unavailable fallback dialogue, unreachable endings, invalid prerequisites and missing escape anchors before bundling. Avoid evaluating author-provided code.

A definition can express all/any conditions over facts and a short allowlist of effects such as grant clue, set flag, modify bond, queue scene or select phase. Effects that move actors, change audio or touch storage go through adapters. Conditions are read-only. Choice outcomes persist by choice and option IDs. Reconstruct objective labels from definitions. Do not serialize instances, closures or generated mesh indices.

1. Sample permitted controls and a single resolved mode. Validate requested interactions against current space, reach, phase and actor availability.
2. Advance ordinary motion or directed motion. Evaluate zone entry against the resulting position. A trigger carries space, radius, exit radius, mode mask, once policy and previous membership. Seed membership on load. Avoid activation on flyovers, previews, title screens and unintended teleports.
3. Drain a bounded queue in deterministic order. Example events include ObjectInspected, DialogueChoice, PuzzleSolved and SceneFinished. Deduplicate by source and event ID. Produce one candidate next state plus effect requests. Queue derived events for the next boundary and guard cycles.
4. Validate the destination and stage any variant. Apply visual, physics and interaction changes together before releasing control. Roll back a failed transition. Publish the durable result in one store update. Save only stable revisions. Run transient presentation from committed facts.
5. Resolve camera and HUD after ownership decisions. Use selectors for quest changes. Keep transforms, per-frame interpolation and timers in runtime refs.

## Sequences and variants

Use explicit precedence for recovery, menu suspension, active sequence, photo, transport and ordinary movement. Block incompatible transitions. A cutscene should acquire a token, capture the underlying view and actor state, and evaluate named tracks against elapsed scene time. Interpolate positions and orientation, validate camera clipping and keep skip available. A cue fires once when its timestamp is crossed. On skip apply the same durable outcome once without replaying each transient sound. On interruption restore the last safe checkpoint. Never save a half-applied scene. Respect reduced motion and permit silent subtitles.

Keep the baseline valley loaded. Reserve separate named groups and interaction handles for mutable props before batch consumes their identities. A phase patch contains enable/disable sets, collider changes, alternate paths, dialogue availability and environmental overrides. Disable or replace static instances through retained handles or a separate mutable layer. Mirror changes in Rapier, the balloon clearance list and map. Revalidate the player and companion before swapping. Store phase, not a copy of the scene. Use room-scoped instances for underground spaces. The current X > 500 convention and single height function cannot handle overlapping floors without a space-aware adapter.

## Compatible persistence proposal

See [actual v1](GAME_AUDIT.md). Freeze the v1 decoder before changing defaults. First read the newest valid campaign revision, then a previous known-good revision, then a validated legacy save. Never silently replace an unknown newer schema. Offer recovery if nothing validates. Keep komorebi.v1 untouched on migration. Avoid two live writers. Legacy clients cannot read new story data. Backward compatibility here means new builds import old journeys.

| Suggested persisted group | Contents |
|---|---|
| Header | schema version, content revision, slot/run ID, save revision and timestamp |
| Exploration | Validated legacy profile, preferences, discovered names with explicit name-to-ID mapping, unknown legacy names preserved, outdoor fallback |
| Progression | chapter, story facts, accepted/completed quests, active objective IDs or counters, unlocked abilities, clue inventory, solved puzzles |
| Social and memory | guardian bonds, per-NPC relationships, memory flags, revealed memories, dialogue choices and one-shot event IDs |
| World | phase, sparse persistent prop and actor changes, space-qualified checkpoint, return pose, in-game hour and weather |
| Endings | current outcome, choice history and reached endings. Separate per-run outcomes from optional cross-run unlocks |
| Playback | recording IDs, schema, space and phase, duration, sample interval and blob references only |

Use IndexedDB transactions for the new save and recordings if both are introduced. Read v1 once, validate, normalize missing story fields to empty and campaign participation to undecided, stage a new revision, read it back and only then prefer it. Do not depend on completing async work during pagehide. Commit incrementally at meaningful transitions plus debounced stable autosaves. On quota failure keep the last good revision, discard optional recordings first with notice, and clearly surface unsaved progress. Reset and New Journey must distinguish run data, shared preferences and any ending archive. Handle stale writes from a second tab with revision checks.

For an echo replay, sample local transforms at a proposed 10 Hz into a bounded ring buffer. Include time deltas, facing, animation and discontinuities. Four float32 values for XYZ and yaw cost 9,600 bytes/minute before timestamps, action flags and indexing. Segment on teleport, room change and phase switch. Interpolate a visual ghost without simulating historical inputs. Only explicit puzzle-approved events can influence gameplay. Bound retention and support deletion. If IndexedDB fails, allow ordinary play and disclose any disabled replay functionality.

## Delivery gates for a future implementation

1. Preserve a reference save and screenshots. Add fixture tests for migration, unsupported versions, corrupt data, quota failures and restore in changed geometry. Stabilize actor, doorway and discovery IDs.
2. Introduce the typed reducer, scoped interactions and explicit input ownership. Prove that campaign-disabled play still passes playtest.mjs and ordinary exploration cannot alter story facts.
3. Prove one optional sequence with a clue, conditional conversation, companion cue, puzzle and safe save. Example only: Jun hints at a book, Emi confirms it, the cabin diary changes one line, a pond signal reveals a memory. Returning, skipping or reloading cannot repeat rewards.
4. Add controllable environment clocks and a single local altered-world patch. Validate collision, photo mode, journal, room return and settings restoration. Measure the change in the same camera setup.
5. Add guardians, abilities and replay only as required by approved content. Test approach, retreat, route failure and resumption without combat.
6. Validate branching endings, return to exploration, accessibility and save upgrade/rollback. Expand content after this slice meets the target device budget.
