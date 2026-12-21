import { createStore } from "zustand/vanilla";
import {
  applyGoal,
  eligible,
  finished,
  reconcile,
  validateDefinition,
  type Definition,
  type GoalEvent,
} from "./quests.ts";
import {
  main,
  side,
  ids,
  sceneStages,
  has,
  gifts,
  guardians,
  chapterOf,
  choices,
  type Stage,
  sharedMoments,
  type SharedMoment,
  type Id,
  type NPC,
  type Quest,
  type Ability,
  type Guardian,
  type Chapter,
  type checkpoints,
  timelines,
} from "./ids.ts";
import { eventBus, type Events, type EventName } from "./events.ts";
import {
  fresh,
  validSnapshot,
  validPosition,
  summary,
  matches,
  type Condition,
  type Progress,
  type Position,
  type Snapshot,
} from "./model.ts";

type Action =
  | { flag: Id<"flags">; enabled?: boolean }
  | { advance: Stage }
  | { discover: Id<"locations"> }
  | { scene: Id<"cinematics"> }
  | { offer: Quest }
  | { unlock: Id<"unlocked"> }
  | { world: Id<"events"> };
export type Trigger<K extends EventName> = {
  id: string;
  event: K;
  enabled?: boolean;
  priority?: number;
  repeat?: boolean;
  when?: Condition;
  filter?: (data: Events[K]) => boolean;
  actions: Action[];
};
type Simple =
  | "met"
  | "encounters"
  | "locations"
  | "clues"
  | "memories"
  | "puzzles"
  | "cinematics"
  | "changes"
  | "interactions"
  | "tutorials"
  | "doors"
  | "documents"
  | "activated"
  | "mechanisms"
  | "unlocked"
  | "events";
// Consumers may retain a snapshot. Only commits can change the published facts.
function seal(value: unknown) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) seal(child);
  }
}
export function createCampaign() {
  const definitions = new Map<Quest, Definition>();
  const store = createStore<Snapshot>(() => fresh()),
    bus = eventBus();
  seal(store.getState());
  store.subscribe(seal);
  const get = () => store.getState().progress;
  function commit(apply: (p: Progress) => void) {
    const old = store.getState(),
      p = structuredClone(old.progress);
    apply(p);
    const next = { ...old, progress: p };
    if (!validSnapshot(next)) return false;
    store.setState(next, true);
    return true;
  }
  function mark<K extends Simple>(key: K, id: Id<K>) {
    if (!get().started || has(get()[key] as string[], id)) return false;
    return commit((p) => {
      (p[key] as string[]).push(id);
    });
  }
  function notify<K extends EventName>(
    result: boolean,
    name: K,
    data: Events[K],
  ) {
    if (result) bus.emit(name, data);
    return result;
  }
  function startCampaign() {
    if (get().started) return false;
    if (
      !commit((p) => {
        p.started = true;
        p.available.push("MQ01");
      })
    )
      return false;
    bus.emit("CAMPAIGN_STARTED", get().id);
    bus.emit("CHAPTER_STARTED", "prologue");
    bus.emit("QUEST_AVAILABLE", "MQ01");
    return true;
  }
  function setStoryFlag(flag: Id<"flags">, enabled = true) {
    if (
      !get().started ||
      !has(ids.flags, flag) ||
      get().flags.includes(flag) === enabled
    )
      return false;
    return notify(
      commit((p) => {
        if (enabled) p.flags.push(flag);
        else p.flags = p.flags.filter((f) => f !== flag);
      }),
      "STORY_FLAG_CHANGED",
      { flag, enabled },
    );
  }
  function recordChoice(data: Events["STORY_CHOICE_MADE"]) {
    if (
      !get().started ||
      Object.hasOwn(get().decisions, data.key) ||
      !Object.hasOwn(choices, data.key)
    )
      return false;
    return notify(
      commit((p) => {
        Object.assign(p.decisions, { [data.key]: data.option });
      }),
      "STORY_CHOICE_MADE",
      data,
    );
  }
  function commitReply(
    id: string,
    effect: {
      decision?: Events["STORY_CHOICE_MADE"];
      flag?: Id<"flags">;
      clue?: Id<"clues">;
    } = {},
  ) {
    const p = get(),
      { decision, flag, clue } = effect;
    if (
      !p.started ||
      !/^reply\.[\w.-]+$/.test(id) ||
      p.fired.includes(id) ||
      (decision &&
        (!Object.hasOwn(choices, decision.key) ||
          Object.hasOwn(p.decisions, decision.key)))
    )
      return false;
    const addFlag = flag && !p.flags.includes(flag),
      addClue = clue && !p.clues.includes(clue);
    if (
      !commit((next) => {
        next.fired.push(id);
        if (decision)
          Object.assign(next.decisions, { [decision.key]: decision.option });
        if (flag && addFlag) next.flags.push(flag);
        if (clue && addClue) next.clues.push(clue);
      })
    )
      return false;
    if (decision) bus.emit("STORY_CHOICE_MADE", decision);
    if (flag && addFlag)
      bus.emit("STORY_FLAG_CHANGED", { flag, enabled: true });
    if (clue && addClue) bus.emit("CLUE_COLLECTED", clue);
    return true;
  }
  function finishDialogue(id: string) {
    const key = "dialogue." + id;
    return (
      get().started &&
      !get().fired.includes(key) &&
      commit((p) => p.fired.push(key))
    );
  }
  function offerQuest(q: Quest) {
    const d = definitions.get(q);
    if (
      !get().started ||
      (!has(side, q) &&
        !((q === "PQ01" || q === "DQ01" || q === "DQ02") && d)) ||
      get().available.includes(q) ||
      (d && !eligible(get(), d))
    )
      return false;
    return notify(
      commit((p) => {
        p.unavailable = p.unavailable.filter((v) => v !== q);
        p.available.push(q);
      }),
      "QUEST_AVAILABLE",
      q,
    );
  }
  function suspendQuest(q: Quest) {
    if (!has(side, q) || !get().available.includes(q)) return false;
    return commit((p) => {
      p.available = p.available.filter((v) => v !== q);
      p.unavailable.push(q);
    });
  }
  function startQuest(q: Quest) {
    const d = definitions.get(q);
    if (
      !get().available.includes(q) ||
      (d && !eligible(get(), d)) ||
      ((q === "PQ01" || q === "DQ01" || q === "DQ02") && !d)
    )
      return false;
    const started = notify(
      commit((p) => {
        p.available = p.available.filter((v) => v !== q);
        p.active.push(q);
        if (d) {
          p.objectives.push(`${q}.entry`);
          p.book.tracked ??= q;
          reconcile(p, d);
        }
      }),
      "QUEST_STARTED",
      q,
    );
    if (started && d) resolveGoals(d);
    return started;
  }
  function resolveGoals(d: Definition) {
    if (get().active.includes(d.id) && finished(get(), d)) {
      completeObjective(`${d.id}.resolve`);
      completeQuest(d.id);
    }
  }
  function completeObjective(o: Id<"objectives">) {
    if (!has(ids.objectives, o) || get().objectives.includes(o)) return false;
    const q = o.split(".")[0] as Quest;
    const d = definitions.get(q);
    if (d && o.endsWith(".resolve") && !finished(get(), d)) return false;
    if (
      !get().active.includes(q) ||
      (o.endsWith(".resolve") && !get().objectives.includes(`${q}.entry`))
    )
      return false;
    return notify(
      commit((p) => p.objectives.push(o)),
      "QUEST_OBJECTIVE_UPDATED",
      o,
    );
  }
  function completeQuest(q: Quest) {
    const old = get();
    const d = definitions.get(q);
    if (d && !finished(old, d)) return false;
    if (
      !old.active.includes(q) ||
      !old.objectives.includes(`${q}.resolve`) ||
      q === "MQ18" ||
      (q === "SQ07" && old.ending !== "D")
    )
      return false;
    const next = has(main, q) ? main[main.indexOf(q) + 1] : null;
    if (
      !commit((p) => {
        p.active = p.active.filter((v) => v !== q);
        p.completed.push(q);
        if (p.book.tracked === q) p.book.tracked = null;
        if (d?.reward && !p.flags.includes(d.reward)) p.flags.push(d.reward);
        if (next) {
          p.stage = next;
          p.available.push(next);
        }
      })
    )
      return false;
    bus.emit("QUEST_COMPLETED", q);
    if (d?.reward && !old.flags.includes(d.reward))
      bus.emit("STORY_FLAG_CHANGED", { flag: d.reward, enabled: true });
    if (next) {
      const a = chapterOf(old.stage),
        b = chapterOf(next);
      if (a !== b) bus.emit("CHAPTER_COMPLETED", a);
      bus.emit("STORY_STAGE_CHANGED", next);
      if (a !== b) bus.emit("CHAPTER_STARTED", b);
      bus.emit("QUEST_AVAILABLE", next);
    }
    return true;
  }
  function trackQuest(id: Quest | null) {
    if (id !== null && (!get().active.includes(id) || !definitions.has(id)))
      return false;
    return commit((p) => {
      p.book.tracked = id;
    });
  }
  function defineQuest(d: Definition) {
    if (definitions.has(d.id)) throw Error("Duplicate quest " + d.id);
    validateDefinition(d);
    definitions.set(d.id, d);
    const topics = new Set<GoalEvent>(d.goals.map((g) => g.event));
    if (topics.has("CINEMATIC_COMPLETED")) topics.add("CINEMATIC_SKIPPED");
    const dispose = Array.from(topics).map((event: GoalEvent) =>
      bus.on(event, (value) => {
        if (!get().active.includes(d.id)) return;
        const p = { ...get(), book: structuredClone(get().book) };
        if (
          !applyGoal(
            p,
            d,
            event === "CINEMATIC_SKIPPED" ? "CINEMATIC_COMPLETED" : event,
            value,
          )
        )
          return;
        reconcile(p, d);
        if (
          !commit((current) => {
            current.book = p.book;
          })
        )
          return;
        bus.emit("QUEST_PROGRESS", d.id);
        resolveGoals(d);
      }),
    );
    return () => {
      if (definitions.get(d.id) === d) {
        definitions.delete(d.id);
        dispose.forEach((off) => off());
      }
    };
  }
  function advanceStoryStage(stage: Stage) {
    return (
      main[main.indexOf(get().stage) + 1] === stage &&
      completeQuest(get().stage)
    );
  }
  function completeChapter(chapter: Chapter) {
    const q = get().stage;
    return (
      chapterOf(q) === chapter && main.indexOf(q) % 2 === 1 && completeQuest(q)
    );
  }
  function createNewMemory(q: Id<"created"> | SharedMoment) {
    // Shared outings belong in the journal. Only completed side quests qualify as ending proofs.
    if (has(sharedMoments, q))
      return (
        get().clues.includes("backAtEast") &&
        notify(mark("memories", q), "NEW_MEMORY_CREATED", q)
      );
    if (!get().completed.includes(q) || get().created.includes(q)) return false;
    return notify(
      commit((p) => p.created.push(q)),
      "NEW_MEMORY_CREATED",
      q,
    );
  }
  function bondGuardian(g: Guardian) {
    if (
      !get().encounters.includes(g) ||
      get().guardians.includes(g) ||
      !commit((p) => p.guardians.push(g))
    )
      return false;
    bus.emit("GUARDIAN_BONDED", g);
    bus.emit("ABILITY_UNLOCKED", gifts[g]);
    return true;
  }
  function discoverLocation(id: Id<"locations">) {
    return notify(mark("locations", id), "LANDMARK_DISCOVERED", id);
  }
  function createCheckpoint(
    id: (typeof checkpoints)[number],
    position: Position,
  ) {
    if (!get().started || !validPosition(position)) return false;
    const next = {
      ...store.getState(),
      checkpoint: structuredClone({ id, position, progress: get() }),
    };
    if (!validSnapshot(next)) return false;
    store.setState(next, true);
    bus.emit("CHECKPOINT_CREATED", id);
    return true;
  }
  function restoreCheckpoint(place: (v: Position) => boolean) {
    const s = store.getState(),
      c = s.checkpoint;
    if (!c || !validSnapshot(s) || !place({ ...c.position })) return false;
    overrides.clear();
    // The decision lift reopens the consoles without rolling back visits or outcomes.
    const replay =
      c.progress.puzzles.includes("P36") && s.progress.puzzles.includes("P36");
    store.setState({
      progress: structuredClone(replay ? s.progress : c.progress),
    });
    return true;
  }
  function loadCampaign(s: Snapshot) {
    if (!validSnapshot(s)) return false;
    overrides.clear();
    store.setState(structuredClone(s), true);
    bus.emit("CAMPAIGN_LOADED", s.progress.id);
    return true;
  }
  function resetCampaign() {
    overrides.clear();
    store.setState(fresh(), true);
    bus.emit("CAMPAIGN_RESET", get().id);
  }
  function advanceTime(minute: number) {
    const p = get();
    if (
      !p.started ||
      minute <= p.minute ||
      !Number.isInteger(minute) ||
      minute >= 1440
    )
      return false;
    const reached =
      p.minute < 1427 &&
      minute >= 1427 &&
      p.active.includes("MQ02") &&
      p.flags.includes("appointment") &&
      !p.fired.includes("time.stillWater");
    if (
      !commit((s) => {
        s.minute = minute;
        if (reached) s.fired.push("time.stillWater");
      })
    )
      return false;
    if (reached) bus.emit("NARRATIVE_TIME_REACHED", "stillWater");
    return true;
  }
  function resetTime(timeline: (typeof timelines)[number], minute = 480) {
    return (
      get().started &&
      has(timelines, timeline) &&
      (timeline !== "tomorrow" || get().ending === "D") &&
      commit((p) => {
        p.timeline = timeline;
        p.minute = minute;
        p.iteration++;
      })
    );
  }
  const overrides = new Map<symbol, number>();
  function overrideTime(minute: number) {
    if (!Number.isInteger(minute) || minute < 0 || minute >= 1440)
      throw RangeError("Invalid minute");
    const key = Symbol();
    overrides.set(key, minute);
    return () => overrides.delete(key);
  }
  function act(a: Action) {
    if ("flag" in a) return setStoryFlag(a.flag, a.enabled);
    if ("advance" in a) return advanceStoryStage(a.advance);
    if ("discover" in a) return discoverLocation(a.discover);
    if ("offer" in a) return offerQuest(a.offer);
    if ("unlock" in a) return mark("unlocked", a.unlock);
    if ("scene" in a) {
      if (
        main.indexOf(get().stage) >= main.indexOf(sceneStages[a.scene]) &&
        !get().cinematics.includes(a.scene)
      )
        bus.emit("CINEMATIC_REQUESTED", a.scene);
      return true;
    }
    return notify(
      mark("events", a.world),
      "SUPERNATURAL_EVENT_TRIGGERED",
      a.world,
    );
  }
  type Entry = { priority: number; run: (data: never) => void };
  const entries = new Map<EventName, Entry[]>(),
    registered = new Set<string>();
  function register<K extends EventName>(t: Trigger<K>) {
    if (
      registered.has(t.id) ||
      !/^[\w.-]{1,100}$/.test(t.id) ||
      t.id.startsWith("time.")
    )
      throw Error("Invalid or duplicate trigger");
    registered.add(t.id);
    let list = entries.get(t.event);
    if (!list) {
      list = [];
      entries.set(t.event, list);
      bus.on(t.event, (data) => {
        for (const e of [...list!]) e.run(data as never);
      });
    }
    const entry: Entry = {
      priority: t.priority ?? 0,
      run(data) {
        const p = get();
        if (
          !p.started ||
          t.enabled === false ||
          (!t.repeat && p.fired.includes(t.id)) ||
          (t.filter && !t.filter(data)) ||
          (t.when && !matches(p, t.when))
        )
          return;
        if (!t.repeat && !commit((s) => s.fired.push(t.id))) return;
        for (const a of t.actions) act(a);
      },
    };
    list.push(entry);
    list.sort((a, b) => b.priority - a.priority);
    return () => {
      const i = list.indexOf(entry);
      if (i >= 0) {
        list.splice(i, 1);
        registered.delete(t.id);
      }
    };
  }
  return {
    bus,
    register,
    subscribe: store.subscribe,
    defineQuest,
    trackQuest,
    definition: (q: Quest) => definitions.get(q),
    snapshot: store.getState,
    getCampaignState: get,
    startCampaign,
    resetCampaign,
    loadCampaign,
    createCheckpoint,
    restoreCheckpoint,
    saved(at: number) {
      if (Number.isSafeInteger(at) && at > 0) {
        store.setState({ savedAt: at });
        bus.emit("CAMPAIGN_SAVED", at);
      }
    },
    getCurrentChapter: () => chapterOf(get().stage),
    getCurrentStoryStage: () => get().stage,
    summary: () => summary(get()),
    advanceStoryStage,
    completeChapter,
    offerQuest,
    suspendQuest,
    startQuest,
    completeObjective,
    completeQuest,
    recordEnding(id: NonNullable<Progress["ending"]>) {
      const old = get();
      if (
        old.stage !== "MQ18" ||
        !["realSpan", "stillSpan", "freeVoices"].every((k) =>
          old.clues.some((v) => v === k),
        ) ||
        !old.puzzles.includes("P36") ||
        (!old.ending && !old.active.includes("MQ18")) ||
        (id === "D" && !summary(old).eligible)
      )
        return false;
      const clue = ("outcome" + id) as Id<"clues">;
      if (old.clues.includes(clue)) return true;
      const ok = commit((p) => {
        p.clues.push(clue);
        if (!p.ending) {
          p.ending = id;
          p.active = p.active.filter((q) => q !== "MQ18");
          p.completed.push("MQ18");
          p.objectives.push("MQ18.resolve");
          if (p.book.tracked === "MQ18") p.book.tracked = null;
          const steps = (p.book.steps.MQ18 ??= {});
          steps.answer = { count: 1, seen: [clue] };
        }
        if (id === "D") {
          p.ending = id;
          if (!p.flags.includes("renewal")) p.flags.push("renewal");
          p.timeline = "tomorrow";
          p.day = 18;
        }
      });
      if (ok && !old.ending) bus.emit("QUEST_COMPLETED", "MQ18");
      return ok;
    },
    setStoryFlag,
    hasStoryFlag: (f: Id<"flags">) => get().flags.includes(f),
    recordChoice,
    commitReply,
    finishDialogue,
    mark,
    recordNPCMeeting: (n: NPC) => notify(mark("met", n), "NPC_MET", n),
    discoverLocation,
    setRelationship: (who: NPC | "pet", score: number) =>
      get().started &&
      (who === "pet" || get().met.includes(who)) &&
      score !== get().relationships[who] &&
      commit((p) => {
        p.relationships[who] = score;
      }),
    collectClue: (v: Id<"clues">) =>
      notify(mark("clues", v), "CLUE_COLLECTED", v),
    recoverMemory: (v: Id<"memories">) =>
      notify(mark("memories", v), "MEMORY_RECOVERED", v),
    createNewMemory,
    encounterGuardian: (g: Guardian) =>
      notify(mark("encounters", g), "GUARDIAN_ENCOUNTERED", g),
    bondGuardian,
    unlockAbility: (a: Ability) => {
      const g = guardians.find((v) => gifts[v] === a);
      return !!g && bondGuardian(g);
    },
    markPuzzleSolved: (v: Id<"puzzles">) =>
      notify(mark("puzzles", v), "PUZZLE_SOLVED", v),
    markCinematicCompleted: (v: Id<"cinematics">, skip = false) =>
      notify(
        mark("cinematics", v),
        skip ? "CINEMATIC_SKIPPED" : "CINEMATIC_COMPLETED",
        v,
      ),
    hasCompletedCinematic: (v: Id<"cinematics">) =>
      get().cinematics.includes(v),
    advanceTime,
    resetTime,
    overrideTime,
    minute: () => Array.from(overrides.values()).at(-1) ?? get().minute,
    clearOverrides() {
      overrides.clear();
    },
    cleanup() {
      definitions.clear();
      overrides.clear();
      registered.clear();
      entries.clear();
      bus.clear();
    },
  };
}
export type Campaign = ReturnType<typeof createCampaign>;
export const campaign = createCampaign();
