import {
  ids,
  boardLimits,
  sceneStages,
  revealStages,
  sideRequires,
  main,
  side,
  gifts,
  choices,
  has,
  checkpoints,
  chapterOf,
  timelines,
  endings,
  bondStages,
  guardians,
  type Group,
  type Id,
  type Stage,
  type Chapter,
  type NPC,
  type Ability,
  type Quest,
} from "./ids.ts";
import { safe } from "../layout.ts";
import type { Book } from "./quests.ts";

export type Position = { x: number; z: number; yaw: number; face: number };
export type Progress = { [K in Group]: Id<K>[] } & {
  schema: 2;
  id: string;
  started: boolean;
  stage: Stage;
  reconstruction: number;
  minute: number;
  iteration: number;
  day: number;
  timeline: (typeof timelines)[number];
  ending: (typeof endings)[number] | null;
  relationships: Partial<Record<NPC | "pet", number>>;
  decisions: { [K in keyof typeof choices]?: (typeof choices)[K][number] };
  fired: string[];
  book: Book;
};
export type Snapshot = {
  progress: Progress;
  checkpoint: null | {
    id: (typeof checkpoints)[number];
    position: Position;
    progress: Progress;
  };
  savedAt: number;
};
export function initial(): Progress {
  const lists = Object.fromEntries(
    Object.keys(ids).map((k) => [k, [] as string[]]),
  ) as Pick<Progress, Group>;
  return {
    ...lists,
    schema: 2,
    id: "komorebi",
    started: false,
    stage: "MQ01",
    reconstruction: 328,
    minute: 900,
    iteration: 0,
    day: 17,
    timeline: "ordinary",
    ending: null,
    relationships: {},
    decisions: {},
    fired: [],
    book: { tracked: null, steps: {} },
  };
}
export const fresh = (): Snapshot => ({
  progress: initial(),
  checkpoint: null,
  savedAt: 0,
});
export const memoryClasses = [
  ["SQ01", "SQ08", "SQ10"],
  ["SQ02", "SQ04", "SQ05"],
  ["SQ03", "SQ06", "SQ09"],
];
export const enoughMemories = (p: Progress) =>
  p.created.length >= 5 &&
  memoryClasses.every((group) => p.created.some((q) => group.includes(q)));
export function summary(p: Progress) {
  return {
    chapter: chapterOf(p.stage),
    objective: ids.objectives.find(
      (o) =>
        o.startsWith(p.stage + ".") &&
        !p.objectives.includes(o) &&
        p.active.includes(p.stage),
    ),
    abilities: p.guardians.map((g) => gifts[g]),
    side: p.completed.filter((q) => has(side, q)),
    secrets: p.locations.filter((x) => x.startsWith("memory.")),
    postGame: p.ending === "D",
    complete: p.ending !== null,
    date: "September " + p.day,
    eligible:
      enoughMemories(p) &&
      p.guardians.length === 7 &&
      p.puzzles.includes("P36") &&
      p.clues.includes("certificate") &&
      p.clues.includes("comparisonKey"),
  };
}
type Fact = { [K in Group]: { has: K; id: Id<K> } }[Group];
export type Condition =
  | Fact
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { chapter: Chapter }
  | { stage: Stage }
  | { quest: Quest; goal: string; min: number }
  | { relationship: NPC | "pet"; min: number }
  | { ability: Ability }
  | { choice: keyof typeof choices; option: string };
export function matches(p: Progress, c: Condition): boolean {
  if ("all" in c) return c.all.every((x) => matches(p, x));
  if ("any" in c) return c.any.some((x) => matches(p, x));
  if ("not" in c) return !matches(p, c.not);
  if ("has" in c) return (p[c.has] as string[]).includes(c.id);
  if ("chapter" in c) return chapterOf(p.stage) === c.chapter;
  if ("stage" in c) return p.stage === c.stage;
  if ("goal" in c)
    return (p.book.steps[c.quest]?.[c.goal]?.count ?? 0) >= c.min;
  if ("ability" in c) return p.guardians.some((g) => gifts[g] === c.ability);
  if ("choice" in c) return p.decisions[c.choice] === c.option;
  return (p.relationships[c.relationship] ?? 0) >= c.min;
}
export function validPosition(v: Position) {
  return (
    !!v && [v.x, v.z, v.yaw, v.face].every(Number.isFinite) && safe(v.x, v.z)
  );
}
const record = (v: unknown) =>
  !!v && typeof v === "object" && !Array.isArray(v);
const count = (v: number) => Number.isSafeInteger(v) && v >= 0;
export function validProgress(p: Progress) {
  if (
    !record(p) ||
    "checkpoint" in p ||
    p.schema !== 2 ||
    p.id !== "komorebi" ||
    typeof p.started !== "boolean" ||
    !has(main, p.stage) ||
    !has(timelines, p.timeline) ||
    !count(p.day) ||
    p.day < 17 ||
    !count(p.minute) ||
    p.minute >= 1440 ||
    !count(p.iteration) ||
    !count(p.reconstruction) ||
    p.reconstruction < 328
  )
    return false;
  for (const k of Object.keys(ids) as Group[]) {
    const a = p[k] as string[];
    if (
      !Array.isArray(a) ||
      a.length > ids[k].length ||
      a.length !== new Set(a).size ||
      a.some((v) => !has(ids[k] as readonly string[], v))
    )
      return false;
  }
  if (
    !record(p.decisions) ||
    !record(p.relationships) ||
    !Array.isArray(p.fired) ||
    p.fired.length > 1024 ||
    new Set(p.fired).size !== p.fired.length ||
    p.fired.some((v) => typeof v !== "string" || !/^[\w.-]{1,100}$/.test(v))
  )
    return false;
  for (const [k, v] of Object.entries(p.decisions))
    if (
      !Object.hasOwn(choices, k) ||
      !has(choices[k as keyof typeof choices], v)
    )
      return false;
  for (const [k, v] of Object.entries(p.relationships))
    if ((k !== "pet" && !has(ids.met, k)) || !count(v) || v > 100) return false;
  const all = [...p.active, ...p.completed, ...p.available, ...p.unavailable];
  const book = p.book;
  if (
    !book ||
    !record(book.steps) ||
    (book.tracked !== null && !p.active.includes(book.tracked))
  )
    return false;
  for (const [q, steps] of Object.entries(book.steps)) {
    if (
      !p.active.concat(p.completed).includes(q as Quest) ||
      !steps ||
      !record(steps) ||
      Object.keys(steps).length > 100
    )
      return false;
    for (const [id, v] of Object.entries(steps)) {
      if (
        !/^[a-z][\w.-]{0,63}$/.test(id) ||
        Object.hasOwn(Object.prototype, id) ||
        !v ||
        !count(v.count) ||
        v.count > 1000 ||
        !Array.isArray(v.seen) ||
        (v.seen.length > 0 && v.seen.length !== v.count) ||
        new Set(v.seen).size !== v.seen.length ||
        v.seen.some((s) => typeof s !== "string" || s.length > 150)
      )
        return false;
    }
  }
  const index = main.indexOf(p.stage);
  if (
    p.puzzles.some((id) => ids.puzzles.indexOf(id) >= boardLimits[index]) ||
    p.cinematics.some((id) => main.indexOf(sceneStages[id]) > index) ||
    p.flags.some((id) => main.indexOf(revealStages[id] ?? "MQ01") > index) ||
    all.some((q) => has(side, q) && !p.completed.includes(sideRequires[q])) ||
    (p.completed.includes("SQ07") && p.ending !== "D")
  )
    return false;
  if (
    new Set(all).size !== all.length ||
    all.some((q) => has(main, q) && !p.completed.includes(q) && q !== p.stage)
  )
    return false;
  const done = p.completed.filter((q) => has(main, q));
  if (
    done.some((q, i) => q !== main[i]) ||
    p.stage !== main[Math.min(done.length, main.length - 1)] ||
    (!p.started &&
      (all.length > 0 || p.fired.length > 0 || p.guardians.length > 0)) ||
    (p.started &&
      !p.ending &&
      !p.active.includes(p.stage) &&
      !p.available.includes(p.stage)) ||
    (p.timeline === "tomorrow" && p.ending !== "D")
  )
    return false;
  if (
    p.objectives.some(
      (o) => !p.active.concat(p.completed).includes(o.split(".")[0] as Quest),
    ) ||
    p.completed.some((q) => !p.objectives.includes(`${q}.resolve`)) ||
    p.objectives.some(
      (o) =>
        o.endsWith(".resolve") &&
        !p.objectives.includes(`${o.split(".")[0] as Quest}.entry`),
    )
  )
    return false;
  if (
    p.created.some((q) => !p.completed.includes(q)) ||
    p.guardians.some(
      (g) =>
        !p.encounters.includes(g) ||
        main.indexOf(p.stage) < main.indexOf(bondStages[guardians.indexOf(g)]),
    ) ||
    p.tutorials.some((a) => !p.guardians.some((g) => gifts[g] === a))
  )
    return false;
  return (
    (p.ending === null || has(endings, p.ending)) &&
    (done.length === 18) === (p.ending !== null) &&
    (p.ending !== "D" || summary(p).eligible)
  );
}
export function validSnapshot(s: Snapshot) {
  if (!record(s) || !count(s.savedAt) || !validProgress(s.progress))
    return false;
  const c = s.checkpoint;
  return (
    c === null ||
    (record(c) &&
      !("checkpoint" in c) &&
      has(checkpoints, c.id) &&
      validPosition(c.position) &&
      validProgress(c.progress) &&
      !("checkpoint" in c.progress))
  );
}
