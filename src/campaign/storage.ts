import { district } from "../layout.ts";
import type { Profile } from "../state.ts";
import {
  fresh,
  validPosition,
  validSnapshot,
  type Position,
  type Snapshot,
} from "./model.ts";
export type Journey = Position & {
  s: Profile;
  district: string;
  version: 2;
  archive?: boolean;
  bedroom?: boolean;
  campaign: Snapshot;
};
type StoragePort = Pick<Storage, "getItem" | "setItem">;
// Freeze v1 independently of future Profile defaults.
function validProfile(s: Profile) {
  if (!s || typeof s !== "object") return false;
  for (const k of [
    "name",
    "style",
    "gender",
    "hair",
    "skin",
    "coat",
    "bag",
    "pet",
    "buddy",
    "weather",
    "quality",
  ] as const)
    if (typeof s[k] !== "string") return false;
  for (const k of ["auto", "random", "invert", "mini", "stats"] as const)
    if (typeof s[k] !== "boolean") return false;
  for (const k of [
    "speed",
    "sensitivity",
    "zoom",
    "hour",
    "music",
    "ambient",
    "effects",
    "master",
  ] as const)
    if (!Number.isFinite(s[k])) return false;
  return (
    Array.isArray(s.found) &&
    s.found.every((v) => typeof v === "string") &&
    s.speed >= 0.25 &&
    s.speed <= 8 &&
    s.sensitivity >= 0.3 &&
    s.sensitivity <= 2 &&
    ["Low", "Medium", "High"].includes(s.quality) &&
    s.hour >= 0 &&
    s.hour < 24 &&
    s.zoom >= 2 &&
    s.zoom <= 15 &&
    [s.music, s.ambient, s.effects, s.master].every((v) => v >= 0 && v <= 1)
  );
}
function parse(raw: string | null) {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
export function decode(
  raw: string | null,
  legacy = false,
): Journey | undefined {
  try {
    const v = parse(raw);
    if (
      !v ||
      v.version !== (legacy ? 1 : 2) ||
      !validPosition(v) ||
      !validProfile(v.s)
    )
      return;
    const { x, z, yaw, face, s } = v;
    const campaign = legacy ? fresh() : v.campaign;
    // Phase 3 snapshots predate objective counters, including the checkpoint copy.
    for (const p of [campaign?.progress, campaign?.checkpoint?.progress]) {
      if (p?.schema === 2 && p.book === undefined)
        p.book = { tracked: null, steps: {} };
    }
    if (!validSnapshot(campaign)) return;
    return {
      x,
      z,
      yaw,
      face,
      s,
      ...(v.archive === true && campaign.progress.clues.includes("archiveDoor")
        ? { archive: true }
        : {}),
      ...(v.bedroom === true && campaign.progress.flags.includes("resetSeen")
        ? { bedroom: true }
        : {}),
      district: district(x, z),
      version: 2,
      campaign,
    };
  } catch {
    return;
  }
}
export function repository(
  storage: () => StoragePort,
  slot = "komorebi.v2",
  legacy = true,
) {
  const backup = slot + ".previous";
  let head: string | null | undefined,
    blocked = false;
  function read() {
    try {
      const db = storage();
      head = db.getItem(slot);
      const raw = parse(head);
      blocked = raw?.version > 2 || raw?.campaign?.progress?.schema > 2;
      if (blocked || (raw?.version === 2 && raw?.erased === true)) return;
      const current = decode(head) ?? decode(db.getItem(backup));
      if (current) return current;
      if (legacy) {
        const old = db.getItem("komorebi.v1");
        if (parse(old)?.version > 1) {
          blocked = true;
          return;
        }
        return decode(old, true);
      }
    } catch {
      blocked = true;
    }
  }
  function write(value: Journey | null) {
    try {
      const db = storage();
      if (head === undefined) read();
      if (blocked || head !== db.getItem(slot)) return false;
      const data = JSON.stringify(value ?? { version: 2, erased: true });
      if (value && !decode(data)) return false;
      if (head && decode(head)) db.setItem(backup, head);
      db.setItem(slot, data);
      if (db.getItem(slot) !== data) return false;
      head = data;
      return true;
    } catch {
      return false;
    }
  }
  return { read, write };
}
