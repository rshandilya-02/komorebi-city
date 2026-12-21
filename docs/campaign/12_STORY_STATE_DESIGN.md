# Client-side story contract · proposal only

Use the module boundaries in [the architecture study](CAMPAIGN_ARCHITECTURE.md). The current game has no campaign slice. Do not extend the v1 Profile defaults with required narrative fields. The numbered documents supersede earlier hypothetical content.

## Suggested revision 2

| Field | Durable shape and invariant |
|---|---|
| header | schema 2, content revision, slot, run, branch, increasing revision, expected parent revision, timestamp. Separate profile preferences from branch history |
| exploration | Validated legacy s plus independent mapping for the eight discoveries, unknown legacy labels retained. Safe outdoor x,z,yaw,face fallback. Never infer campaign proof from found |
| story | Participation undecided, free, active, suspended, outcome or tomorrow. Completed MQ set must be a prefix of MQ01–MQ18. One active main ID and completed step IDs. Derive chapter by quest pair. No active main after ending |
| knowledge | Explicit reveal IDs resetSeen, subject001, flood, follower, call328, operator, extraction, prior327, emergence, renewal. Store only after the respective scene or board in 09. Keep operator and chosen character identity separate |
| side | SQ01–SQ10 keyed accepted steps, completion, resolution order and payload. Derive proof set and category counts. Preserve SQ01 permutation, letter reply, sketch pose, ride choice and permanent answers |
| choices | Stable question → option ID for seat, keepsake, evidence sharing, sender, bell order, model response, rotation route, crossing assistance, four dream disclosures, family address, invitation, keepsake from carriage, carried name, first responder and ending. Include optional stem and height mark |
| actors | Stable npc.*, echo.*, companion and guest IDs. Store dialogue variants seen, consent, remembered events, relationship facts and scripted availability. Seven bond IDs grant exactly their matching verbs. No duplicate unlock counters |
| puzzles | P01–P36 solved set, durable stage IDs, impression set, seals and carriage stamps. Derive chamber outputs from completed boards plus carried name. No physical partial pose in save |
| world | Base phase, sparse permanent changes, receiver states, story clock stage, post-day count, route set, safe checkpoint and suspended story return. Use separate presentation hour and weather |
| safety | Space, phase, floor, anchor, facing, outdoor fallback, checkpoint revision, pending scene ID and completed durable beat. No closures, meshes, live physics, camera tween or keys |
| outcomes | Immutable branch outcome A–D, pre-choice parent, reached outcomes index, latest tomorrow branch pointer. Keep outcome data separate from reusable preferences |
| echoes | Optional clip IDs and metadata only. Blobs external to campaign records. No branch requires a clip |

## Transition table

| Event | Guard | Result |
|---|---|---|
| StoryOptedIn | User confirms on title or platform, valid backup | Begin MQ01 or resume existing bookmark |
| QuestAccepted, ObjectInspected, DialogueChoice | Active definition, matching space, current actor and allowed option | Advance one matching step. Store choice, queue next invitation |
| PuzzleInput, PuzzleReset | Active board, permitted target, mode owner | Update local simulation. Reset current attempt without changing facts |
| GuardianBonded | Authored trust step passed | Grant bond before practice target. Restore after reload into practice |
| PuzzleSolved | Last board predicate verified | Commit once. Advance chamber, stamp or evidence. Request scene where needed |
| SceneFinished, SceneSkipped | Matching scene token and all mandatory choices | Same durable effects and reveal IDs. No skipped interactive segment |
| QuestCompleted | Required steps, puzzles, choices and reveals committed | Advance prefix or record one side resolution. Apply permanent answer |
| SpaceRequested, SpaceReady | Prerequisites, valid return and staged collision | Atomically swap or retain previous space on failure |
| ComparisonRequested | Key, certificate, seven bonds and P36 | Recompute from current side outcomes. First successful test grants renewal |
| EndingConfirmed | Fresh eligibility, user confirmation and recoverable branch | Commit MQ18 and immutable result together. D creates playable tomorrow child |
| StorySuspended, StoryResumed | Stable boundary | Save bookmark, restore ordinary play or project saved story. Keep ordinary preferences and finds |
| DayRested | Tomorrow branch and explicit end-day | Advance date and routine set. Preserve promise access |

Within Runtime validate command after movement, drain a bounded typed queue once per tick, reduce pure facts, validate patches, stage visuals plus collision and only then publish. Give every durable transition a run/branch/source/step key. Repeatable actions use a new attempt token. Ignore stale asynchronous callbacks. Save after publication and at existing stable intervals. If a destination fails, release pending resources and return to the last stable frame. One input owner covers menu suspension, recovery, sequences, boards, photo, travel and normal motion. Do not queue story triggers from inactive modes.

## Checkpoints and compatibility

1. Freeze src/saves.ts v1 validation against its original field list. Inventory direct UI writes, start, pagehide, settings, title, reset, manual and 15-second saves. Before any writer runs, test the newest supported IndexedDB branch revision, its last known good predecessor, then legacy komorebi.v1 for migration. Unknown newer versions are read-only with a recovery prompt. Never replace them by falling through to a fresh journey.
2. Import a validated legacy copy into an undecided run. Preserve the old key untouched. Verify readback before selecting the new head. Compare expected revisions inside transactions across tabs. On quota failure offer to discard optional clips, retain good head and visibly flag unsaved progress. Free play remains possible in memory. Do not depend on pagehide to finish asynchronous writes.
3. Checkpoint before and after travel, bond, reveal, quest conclusion and ending. Record per-bay refuge for P12, per-dream exit, carriage door, dungeon chamber and Keeper stage. Interrupted scenes restart from their stable beat. Restore latched board outputs before enabling actions. Mid-glide, Rewind, photo and vehicle state fall back to approved landings. Never apply outdoor coordinate recovery to a valid local instance.
4. Validate definition references and content migration on load. Remap named IDs via explicit aliases. Offer recovery for missing prerequisites. Test malformed values, duplicate effects, stale writers, deleted clips, canceled handoffs, replay after skip and every ending branch. If a protected outcome cannot be stored, explain recovery limits and keep the desk available to retry.

## Player ghosts · optional and local

Offer recording consent and erase controls. Start only after agreement. Never capture keys, text, images, audio, OS identifiers or unapproved behaviors. Record final transforms after controller resolution, not input events. Distinguish this from Rewind's transient ten-second object history and from the authored masked figure. Earliest anonymous playback after MQ04. Confirm self-recognition only after MQ14. No clip is evidence of a different reconstruction.

- Keep a 180-second in-memory ring at 10 Hz, up to 1,800 samples. Each proposed 24-byte sample holds relative milliseconds, XYZ, yaw, pose, travel mode and flags. At most 43,200 raw bytes per full clip. Include explicit timestamped mount, bell, dismount, sit and stand events, up to 64 per clip. Store space, phase, route revision, seat ID and appearance reference. Budget 64 KiB encoded per clip including metadata. Reject oversized clips.
- Promote meaningful continuous trips at a rest or landmark. Retain at most 12 clips and 768 KiB encoded per run, with a 3 MiB total encoded cap across runs. Evict oldest unpinned first, skip capture if all protected. Database overhead is additional. Deletion clears references gracefully. No cloud or analytics dependency.
- Segment on teleport, space/phase change, long pause or discontinuity. Use linear XYZ and shortest-arc yaw interpolation at render time. Blend recorded poses, replay discrete actions once at timestamp crossings, suspend on menus and fade on incompatible surfaces. No collision, item grants, interactions, discovery, input, creature targeting or ghost recording. Draw one ghost near the player and suppress during directed scenes.
- Example test. Ride from the square toward Lighthouse, ring bell, dismount, then rest at an actual recorded bench if reached within the buffer. There is no audited lighthouse bench. Validate the route against stored samples, crossing timing within one recording interval and exact seated pose at the sampled endpoint. If the route spans buffers, show a coherent excerpt only. If no eligible clip exists, omit the ghost. Never fabricate an alleged player action.
