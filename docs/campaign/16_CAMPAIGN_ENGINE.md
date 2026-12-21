# Phase 3 · campaign engine

This is the implemented contract. The numbered narrative books remain the content plan. Normal play starts with an inactive story. No campaign scenes, story rewards, quest UI or endings ship in this phase.

## Ownership and state

- src/campaign/ids.ts defines the canonical chapter sequence, MQ01–18, SQ01–10, P01–36, S01–12, gifts, facts, namespaced NPCs, location aliases and decision options. A main quest ID doubles as the current stage. Each pair maps to one chapter. Each quest has two generic objective boundaries, entry then resolve. Extend definitions before authoring intermediate steps. boardLimits, sceneStages, revealStages and sideRequires enforce earliest availability independent of future scene-specific predicates.
- src/campaign/model.ts defines Progress and Snapshot. Snapshot holds progress, savedAt in Unix milliseconds and an optional checkpoint with its own progress and position. Progress is schema 2 for komorebi. A new inactive passenger is reconstruction 328 at September 17, 900 narrative minutes. Arrays contain unique IDs. Store quest states, objective facts, relationships from 0 to 100, decisions, world facts, evidence and fired triggers. Track the pet through relationships.pet and Yuna through npc.yuna, interactions and flags. summary derives chapter, next active main objective, learned verbs, secrets, completed side quests, date, completion, post-game and D prerequisites. created contains unique completed optional responses. No final decision action exists yet.
- src/campaign/controller.ts exports campaign and createCampaign(). Each instance owns a small vanilla Zustand store beside the existing useGame profile. Published snapshots are frozen. A mutation clones progress, validates the candidate and publishes before notification. No campaign subscription in the renderer. Call snapshot(), getCampaignState(), summary(), getCurrentChapter(), getCurrentStoryStage() and subscribe(listener). Treat returned objects as read-only.
- src/campaign/events.ts is a typed synchronous FIFO. src/campaign/game.ts connects the existing dialogue store, world transitions, keyboard/HUD affection and discoveries. src/main.tsx uses the existing Runtime tick after movement for room, ride, district and visual hour changes. src/world.ts uses the existing five-metre discovery check. src/actors.ts reports pet mode edges. No second collision pass or frame hook.
- src/campaign/modes.ts owns temporary restrictions. src/campaign/storage.ts validates journey envelopes. src/saves.ts binds the repository to the current game and exposes the actual save and player placement operations. src/ui.tsx routes title edits through saveProfile.

## Controller examples

Examples use paths relative to src/. Use a detached instance in tests. Register gameplay definitions on the exported singleton once per owning lifecycle.

```ts
import { createCampaign } from "./campaign/controller"
import { matches, type Condition } from "./campaign/model"

const story = createCampaign()
story.startCampaign()                  // offers MQ01
story.startQuest("MQ01")
story.completeObjective("MQ01.entry")
// Only after the real content has satisfied its resolution predicate
story.completeObjective("MQ01.resolve")
story.advanceStoryStage("MQ02")         // completes MQ01 and offers MQ02

const reveal: Condition = { all: [
  { has: "completed", id: "MQ04" },
  { ability: "echoVision" },
  { has: "locations", id: "forest.shrine" },
  { not: { has: "clues", id: "shrineSecret" } },
  { any: [{ has: "met", id: "npc.ena" }, { relationship: "pet", min: 30 }] }
] }
const visible = matches(story.getCampaignState(), reveal)
```

Conditions are pure. A has condition supports any group in ids, including active, completed, objectives, flags, met, locations, guardians, memories, puzzles and cinematics. Use not around a flag to require it disabled. Other shapes include { chapter: "chapter1" }, { stage: "MQ03" } and { choice: "seat", option: "window" }.

```ts
import { campaign } from "./campaign/controller"

export function attachExample() {
  const off = campaign.bus.on("NPC_INTERACTED", npc => {
    if (npc === "npc.ena") campaign.recordNPCMeeting(npc)
  })
  const once = campaign.bus.once("CAMPAIGN_LOADED", id => console.debug(id))
  const unregister = campaign.register({
    id: "shrine.afterVisit",
    event: "LANDMARK_DISCOVERED",
    priority: 5,
    enabled: true,
    repeat: false,
    filter: id => id === "forest.shrine",
    when: { all: [
      { stage: "MQ04" },
      { not: { has: "cinematics", id: "S03" } }
    ] },
    actions: [{ unlock: "forest.shrine" }, { scene: "S03" }]
  })
  return () => { off(); once(); unregister() }
}
// In an isolated event test, not as a substitute for a real interaction
// campaign.bus.emit("NPC_INTERACTED", "npc.ena")
```

Event listeners deduplicate by function identity within a topic. Remove subscriptions during effect cleanup. Nested emissions drain after the current event. A 256-event cap throws and clears a cycle. Triggers are indexed by topic and sorted by descending priority. IDs must be unique and avoid the reserved time. prefix. One-shot triggers record fired before dispatch to prevent re-entry. A match consumes the trigger even if an action is already satisfied or rejected. Validate prerequisites in when and filter. Actions run in order, without transactional rollback. Supported keys are flag with optional enabled, advance, discover, scene, offer, unlock and world. Scene requests have no player yet.

### Public operations

- startCampaign, resetCampaign, loadCampaign(snapshot), getCampaignState, summary, snapshot, subscribe. loadCampaign accepts validated data, clears time overrides and emits only CAMPAIGN_LOADED. save() and reload() in src/saves.ts are the browser operations. saved(at) acknowledges a successful write.
- offerQuest and suspendQuest manage available side invitations. startQuest, completeObjective, completeQuest, advanceStoryStage and completeChapter enforce the current main prefix and entry/resolve order. MQ18 completion is reserved. Story-specific content requirements belong in definitions before invoking these actions.
- setStoryFlag(flag, enabled), hasStoryFlag, recordChoice({key,option}), recordNPCMeeting, setRelationship, discoverLocation, collectClue, recoverMemory, createNewMemory, markPuzzleSolved, markCinematicCompleted(id,skip), hasCompletedCinematic. mark(group,id) records additional validated facts such as doors and documents without emitting a semantic notification.
- encounterGuardian, bondGuardian and unlockAbility. Require encounter and minimum stage for a bond. Ability derives from that bond. Repeated calls cannot generate a second reward. These methods grant facts only.
- advanceTime(minute), resetTime(timeline,minute), overrideTime(minute), minute(), clearOverrides(). Forward crossings of 1427 require active MQ02 and appointment. The time.stillWater ledger survives a clock reset. No event occurs on load, presentation changes or override. Release an override with its returned function. Reset increments iteration, separate from reconstruction.
- createCheckpoint and restoreCheckpoint have low-level, testable forms. Use the safe wrappers in src/saves.ts for gameplay. cleanup() disposes a detached controller's subscriptions and overrides.

## Event payload reference

The Events type is authoritative. Producers below include reserved topics for future systems. Emitting a notification alone does not grant the corresponding state.

| Topics | Payload |
|---|---|
| PLAYER_ENTERED_ZONE, PLAYER_LEFT_ZONE | District or room display string, change only |
| PLAYER_INTERACTED | Selected prompt label |
| PLAYER_ENTERED_BUILDING, PLAYER_EXITED_BUILDING | Registry door ID, e.g. shop.cafe |
| PLAYER_MOUNTED_VEHICLE, PLAYER_DISMOUNTED_VEHICLE | Bike or Balloon |
| NPC_MET, NPC_INTERACTED | NPC ID. Meeting is a campaign fact. Interaction occurs on each conversation |
| DIALOGUE_STARTED, DIALOGUE_COMPLETED | Speaker string, including reading prompts |
| DIALOGUE_CHOICE_SELECTED | {speaker: NPC, option: string}, reserved |
| PET_INTERACTED, PET_BEHAVIOR_CHANGED | Buddy name or behavior string respectively |
| PET_DISCOVERED_LOCATION, LANDMARK_DISCOVERED, SECRET_DISCOVERED | Location ID. Pet discovery is reserved |
| QUEST_AVAILABLE, QUEST_STARTED, QUEST_COMPLETED | Quest ID |
| QUEST_OBJECTIVE_UPDATED | Objective ID such as MQ01.entry |
| CAMPAIGN_STARTED, CAMPAIGN_LOADED, CAMPAIGN_RESET | Campaign ID |
| CHAPTER_STARTED, CHAPTER_COMPLETED, STORY_STAGE_CHANGED | Chapter ID for first two, main quest ID for stage |
| STORY_FLAG_CHANGED, STORY_CHOICE_MADE | {flag,enabled} or {key,option} |
| TIME_CHANGED, NARRATIVE_TIME_REACHED | Visual integer hour or stillWater narrative threshold |
| WORLD_STATE_CHANGED, SUPERNATURAL_EVENT_TRIGGERED | Change ID or event ID. World patch adapter pending |
| CLUE_COLLECTED, MEMORY_RECOVERED, NEW_MEMORY_CREATED, PUZZLE_SOLVED | Clue, memory, qualifying side quest or puzzle ID respectively |
| GUARDIAN_ENCOUNTERED, GUARDIAN_BONDED, ABILITY_UNLOCKED | Guardian or ability ID |
| CINEMATIC_REQUESTED, CINEMATIC_STARTED, CINEMATIC_COMPLETED, CINEMATIC_SKIPPED | S01–S12. Playback will own started |
| CHECKPOINT_CREATED, CAMPAIGN_SAVED | Checkpoint ID or Unix milliseconds |

## Restrictions and simulation

```ts
import { restrict } from "./campaign/modes"
import { campaign } from "./campaign/controller"

const release = restrict({ activity: "INVESTIGATION", block: ["move","interact","vehicle","camera"] })
const restoreHour = campaign.overrideTime(1120)
try {
  // Synchronous inspection. Await any asynchronous owner inside its own try block.
} finally {
  restoreHour()
  release()
}
```

modes() composes EXPLORATION with ride, optional world, activity and menu. Layers add restrictions. Release only your own token. Clear keys on entry and exit. Vehicle state remains mounted through pause. The existing follow camera yields when blocked. This is a permission boundary, without a new camera track or global environmental freeze. Photo and menu ownership remain separate. Runtime cleanup releases temporary layers. Scene components must call their release functions on unmount.

## Save and recovery

Keep compact snapshots in localStorage. No new dependency, service, recording blob or IndexedDB database. read() caches the validated journey for the title. Normal lookup uses komorebi.v2, then komorebi.v2.previous, then a read-only komorebi.v1 import. The legacy field list is independent of Profile defaults. Import maps the valid profile and outdoor pose to a fresh inactive campaign and recomputes district. Preserve discovered names verbatim, including unknown labels. Ordinary discoveries retain their Profile representation. A legacy find never grants a campaign reward.

Continue or title edit validates serialized output, backs up a valid v2 head, writes and checks readback. Unknown newer head versions block writes. A changed head rejects stale writes. This is best-effort protection without multi-tab transactions. Missing v1 campaign data receives full defaults. Incomplete or invalid v2 progress falls back as a unit to avoid merging contradictory story records. Storage denial or quota failure returns false and the game can continue in memory. Recovery requires accessible storage and a valid copy. The title reset uses an erased marker to prevent the old journey from returning. Campaign-only reset retains current profile and exploration progress.

Manual save, return-to-title, pagehide and 15-second autosave remain. Changes to progress and checkpoints additionally debounce for 120 ms. A timestamp acknowledgement does not schedule another save. Welcome, Photo and temporary restricted modes suppress ordinary saves. After leaving a restricted segment save at a stable boundary. Indoor saves use the outdoor return. Airborne saves use port. Do not persist menus, velocities, vehicle transforms, input locks, transient poses, activation callbacks or environmental overrides.

createCheckpoint("home") from src/saves.ts accepts a free, grounded outdoor position during regular play. restoreCheckpoint() rechecks safe bounds and Runtime collision before applying, abandons any room or ride, clears motion and restores position, face and orbit yaw. Pitch resets to the normal default. It restores exactly the checkpoint's campaign progress including story time, world facts and one-shot ledger. Facts acquired after it are rolled back and can be earned again. Profile, ordinary journal and settings survive. A single checkpoint stores progress without another checkpoint. No indoor or alternate-floor restoration yet.

## Development proof

Run npm run dev. Use F8, then Open isolated test slot. This reloads with ?campaignTest=1, using komorebi.test.v2 and its own backup. The normal inspector is read-only. Start a fresh test journey or Continue. F8 toggles the panel and its independent 250 ms refresh. Hide it if it covers a control. The newest 60 events include timestamps and short payloads.

1. Select Start test campaign. For a repeat run use Reset test campaign first. Inspect state shows the complete snapshot. Set test flag and Clear test flag exercise a reversible fact. Leave those alone during the route.
2. Approach Mio near (3,7) and press E. Close dialogue with Escape. Look for npc.mio and testFlag.
3. Enter Café at (−2,−13.65) with E. Expect shop.cafe, test.discovery and one test.return event. Exit with E.
4. Press P or use the pet button. Expect testComplete. Create checkpoint outside and Save test progress.
5. Clear the test flag then Restore checkpoint. Save, refresh and Continue. Enter again and pet again. No second test.return should fire. Reload test progress reads the isolated slot. Clear log only clears displayed events.
6. Leave test slot returns to the regular title. No test action writes the regular slot. The normal session may perform its usual pagehide save when leaving it.

Debug.tsx and scenario.ts are reached only from the Vite development branch. No global console API. Production F8 does nothing. The small typed registry contains test identifiers for compile-time checking. No test scene or reward is registered in normal play.

## Extension and verification

Add IDs and exact prerequisite/choice rules first. Extend structural validation and migrations alongside each durable field. Add a condition test, duplicate delivery test and a reload fixture. Use real gameplay edges, a filtered registration with cleanup, and explicit ownership for temporary controls. Avoid per-frame event generation and reactive transform writes. Guard all spoilers with the gates in 09. Keep debug proofs separate from canon.

Run npm test, node_modules/.bin/tsc --noEmit and npm run build. With a fresh dev server at 127.0.0.1:5173 run node playtest.mjs and node campaign.playtest.mjs. For production run node campaign.playtest.mjs http://127.0.0.1:4173/ against npm run preview. Browser scripts use Playwright Core, installed Edge and disposable storage. Dev scripts reposition the player for reachability but use actual keys and HUD actions. These are smoke checks, not benchmarks.

Open work includes authored objective definitions beyond the two boundaries, content-specific reveal validation, actor routing, space-aware floors, phase projection, cinematic playback, independent environmental clock channels, full branch archives and long-session profiling. No power, puzzle, guardian, ending or prologue content has been implemented.
