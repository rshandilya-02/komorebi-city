import type { EventName, Events } from "./events.ts";
import { has, main, gifts, type Quest, type Id } from "./ids.ts";
import { matches, type Condition, type Progress } from "./model.ts";

export type GoalEvent = Extract<
  EventName,
  | "NPC_MET"
  | "NPC_INTERACTED"
  | "DIALOGUE_COMPLETED"
  | "LOCATION_VISITED"
  | "LANDMARK_DISCOVERED"
  | "PLAYER_ENTERED_BUILDING"
  | "PLAYER_INTERACTED"
  | "PET_INTERACTED"
  | "CLUE_COLLECTED"
  | "PUZZLE_SOLVED"
  | "MEMORY_RECOVERED"
  | "ABILITY_UNLOCKED"
  | "SUPERNATURAL_EVENT_TRIGGERED"
  | "CINEMATIC_COMPLETED"
  | "CINEMATIC_SKIPPED"
  | "QUEST_COMPLETED"
>;
export type Goal = {
  id: string;
  text: string;
  count?: number;
  unique?: boolean;
  optional?: boolean;
  after?: string[];
  destination?: readonly [number, number];
} & {
  [K in Exclude<GoalEvent, "CINEMATIC_SKIPPED">]: {
    event: K;
    targets?: readonly Events[K][];
  };
}[Exclude<GoalEvent, "CINEMATIC_SKIPPED">];
export type Definition = {
  id: Quest;
  title: string;
  description: string;
  requires?: Condition;
  goals: readonly Goal[];
  reward?: Id<"flags">;
};
export type Book = {
  tracked: Quest | null;
  steps: Partial<
    Record<Quest, Record<string, { count: number; seen: string[] }>>
  >;
};
export function eligible(p: Progress, d: Definition) {
  return (
    p.started &&
    (!has(main, d.id) || p.stage === d.id) &&
    (!d.requires || matches(p, d.requires))
  );
}
export function goals(p: Progress, d: Definition) {
  const counts = p.book.steps[d.id];
  return d.goals.map((g) => {
    const count = counts?.[g.id]?.count ?? 0,
      total = g.count ?? 1;
    const ready =
      !g.after ||
      g.after.every(
        (id) =>
          (counts?.[id]?.count ?? 0) >=
          (d.goals.find((a) => a.id === id)?.count ?? 1),
      );
    return { ...g, count, total, ready, done: count >= total };
  });
}
export function validateDefinition(d: Definition) {
  const seen = new Set<string>();
  if (d.goals.length > 100 || !d.goals.some((g) => !g.optional))
    throw Error("Missing or excessive goals");
  for (const g of d.goals) {
    const n = g.count ?? 1;
    if (
      !/^[a-z][\w.-]{0,63}$/.test(g.id) ||
      Object.hasOwn(Object.prototype, g.id) ||
      seen.has(g.id) ||
      g.after?.some((k) => !seen.has(k)) ||
      !Number.isInteger(n) ||
      n < 1 ||
      n > 1000 ||
      (g.targets &&
        (!g.targets.length ||
          ((g.unique || Object.hasOwn(durable, g.event)) &&
            new Set(g.targets).size < n)))
    )
      throw Error("Invalid or unreachable goal " + g.id);
    seen.add(g.id);
  }
}
export function applyGoal(
  p: Progress,
  d: Definition,
  event: GoalEvent,
  value: string,
) {
  let changed = false;
  // Evaluate dependencies before consuming this event. A single input cannot
  // finish one step and also satisfy a newly opened sequential step.
  for (const g of goals(p, d)) {
    if (
      !g.ready ||
      g.done ||
      g.event !== event ||
      (g.targets && !has(g.targets, value))
    )
      continue;
    const steps = (p.book.steps[d.id] ??= {});
    const step = (steps[g.id] ??= { count: 0, seen: [] });
    if (g.unique || Object.hasOwn(durable, event)) {
      if (step.seen.includes(value)) continue;
      step.seen.push(value);
    }
    step.count++;
    changed = true;
  }
  return changed;
}
export function finished(p: Progress, d: Definition) {
  return goals(p, d).every((g) => g.optional || g.done);
}
// Persistent discoveries may predate a quest or happen while a different
// prerequisite is open. Reconcile owned facts without replaying their events.
const durable = {
  NPC_MET: (p: Progress) => p.met,
  DIALOGUE_COMPLETED: (p: Progress) =>
    p.fired.filter((k) => k.startsWith("dialogue.")).map((k) => k.slice(9)),
  LANDMARK_DISCOVERED: (p: Progress) => p.locations,
  CLUE_COLLECTED: (p: Progress) => p.clues,
  PUZZLE_SOLVED: (p: Progress) => p.puzzles,
  MEMORY_RECOVERED: (p: Progress) => p.memories,
  ABILITY_UNLOCKED: (p: Progress) => p.guardians.map((g) => gifts[g]),
  SUPERNATURAL_EVENT_TRIGGERED: (p: Progress) => p.events,
  CINEMATIC_COMPLETED: (p: Progress) => p.cinematics,
  QUEST_COMPLETED: (p: Progress) => p.completed,
};
export function reconcile(p: Progress, d: Definition) {
  for (const g of d.goals) {
    if (!Object.hasOwn(durable, g.event)) continue;
    const owned = durable[g.event as keyof typeof durable](p);
    for (const id of owned) applyGoal(p, d, g.event, id);
  }
}
