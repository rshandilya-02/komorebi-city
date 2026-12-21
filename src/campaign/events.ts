import type {
  Id,
  SharedMoment,
  Quest,
  Chapter,
  Stage,
  NPC,
  Guardian,
  Ability,
  Objective,
  checkpoints,
  choices,
  appointments,
} from "./ids.ts";
type Same<K extends string, V> = { [P in K]: V };
export type Events = Same<"PLAYER_ENTERED_ZONE" | "PLAYER_LEFT_ZONE", string> &
  Same<"PLAYER_ENTERED_BUILDING" | "PLAYER_EXITED_BUILDING", Id<"doors">> &
  Same<
    "PLAYER_MOUNTED_VEHICLE" | "PLAYER_DISMOUNTED_VEHICLE",
    "Bike" | "Balloon"
  > &
  Same<"NPC_MET" | "NPC_INTERACTED", NPC> &
  Same<
    "DIALOGUE_STARTED" | "DIALOGUE_COMPLETED" | "DIALOGUE_CANCELLED",
    string
  > &
  Same<"PET_DISCOVERED_LOCATION" | "LANDMARK_DISCOVERED", Id<"locations">> &
  Same<"QUEST_AVAILABLE" | "QUEST_STARTED" | "QUEST_COMPLETED", Quest> &
  Same<"CHAPTER_STARTED" | "CHAPTER_COMPLETED", Chapter> &
  Same<"GUARDIAN_ENCOUNTERED" | "GUARDIAN_BONDED", Guardian> &
  Same<
    | "CINEMATIC_REQUESTED"
    | "CINEMATIC_STARTED"
    | "CINEMATIC_COMPLETED"
    | "CINEMATIC_SKIPPED",
    Id<"cinematics">
  > & {
    NIGHT_PREVIEW:
      "start" | "freeze" | "guide" | "whale" | "girl" | "reset" | "stop";
    FOREST_PREVIEW:
      "shrine" | "luma" | "memory" | "vision" | "light" | "chapter";
    CINEMATIC_CUE: { scene: Id<"cinematics">; name: string };
    PLAYER_INTERACTED: string;
    LOCATION_VISITED: Id<"locations">;
    QUEST_PROGRESS: Quest;
    DIALOGUE_CHOICE_SELECTED: { speaker: NPC; option: string };
    PET_INTERACTED: string;
    PET_BEHAVIOR_CHANGED: string;
    QUEST_OBJECTIVE_UPDATED: Objective;
    CAMPAIGN_STARTED: string;
    STORY_STAGE_CHANGED: Stage;
    STORY_FLAG_CHANGED: { flag: Id<"flags">; enabled: boolean };
    STORY_CHOICE_MADE: {
      [K in keyof typeof choices]: {
        key: K;
        option: (typeof choices)[K][number];
      };
    }[keyof typeof choices];
    TIME_CHANGED: number;
    NARRATIVE_TIME_REACHED: (typeof appointments)[number];
    SECRET_DISCOVERED: Id<"locations">;
    WORLD_STATE_CHANGED: Id<"changes">;
    SUPERNATURAL_EVENT_TRIGGERED: Id<"events">;
    CLUE_COLLECTED: Id<"clues">;
    MEMORY_RECOVERED: Id<"memories">;
    NEW_MEMORY_CREATED: Id<"created"> | SharedMoment;
    PUZZLE_SOLVED: Id<"puzzles">;
    ABILITY_UNLOCKED: Ability;
    CHECKPOINT_CREATED: (typeof checkpoints)[number];
    CAMPAIGN_SAVED: number;
    CAMPAIGN_LOADED: string;
    CAMPAIGN_RESET: string;
  };
export type EventName = keyof Events;
type Listener = (payload: never) => void;
export function eventBus() {
  const groups = new Map<EventName, Map<Listener, boolean>>();
  const queue: Array<() => void> = [];
  let busy = false,
    inspect: ((name: EventName, data: unknown) => void) | undefined;
  function on<K extends EventName>(
    name: K,
    fn: (payload: Events[K]) => void,
    once = false,
  ) {
    let group = groups.get(name);
    if (!group) {
      group = new Map();
      groups.set(name, group);
    }
    if (!group.has(fn)) group.set(fn, once);
    return () => {
      group.delete(fn);
    };
  }
  function emit<K extends EventName>(name: K, data: Events[K]) {
    if (queue.length >= 256)
      throw Error("Campaign event cycle or queue overflow");
    queue.push(() => {
      inspect?.(name, data);
      const group = groups.get(name);
      if (group)
        for (const [fn, once] of [...group]) {
          if (!group.has(fn)) continue;
          if (once) group.delete(fn);
          fn(data as never);
        }
    });
    if (busy) return;
    busy = true;
    try {
      for (let i = 0; i < queue.length; i++) {
        queue[i]();
      }
    } finally {
      queue.length = 0;
      busy = false;
    }
  }
  return {
    on,
    emit,
    once: <K extends EventName>(name: K, fn: (data: Events[K]) => void) =>
      on(name, fn, true),
    clear() {
      for (const g of groups.values()) g.clear();
      inspect = undefined;
    },
    inspect(fn: typeof inspect) {
      inspect = fn;
      return () => {
        if (inspect === fn) inspect = undefined;
      };
    },
  };
}
