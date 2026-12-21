export type Point = { x: number; y: number; z: number };
export type Kind = "npc" | "door" | "object" | "clue" | "pet" | "vehicle";
export type Target = {
  id: string;
  kind: Kind;
  label: string;
  space: string;
  point: Point;
  run: () => void;
  priority?: number;
  range?: number;
  enabled?: () => boolean;
};
const bias: Record<Kind, number> = {
  npc: 0.35,
  door: 0.2,
  object: 0,
  clue: 0.25,
  pet: 0,
  vehicle: 0,
};
export function selectTarget(
  targets: readonly Target[],
  origin: Point,
  face: number,
  space: string,
  clear: (point: Point) => boolean,
) {
  let best: Target | undefined,
    rank = -Infinity;
  const sx = Math.sin(face),
    sz = Math.cos(face);
  for (const t of targets) {
    if (t.space !== space) continue;
    const { x, y, z } = t.point,
      dx = x - origin.x,
      dz = z - origin.z,
      dy = y - origin.y;
    const d2 = dx * dx + dz * dz;
    if (
      d2 + dy * dy >= (t.range ?? 2.6) ** 2 ||
      Math.abs(dy) > 1.8 ||
      (t.enabled && !t.enabled())
    )
      continue;
    const distance = Math.sqrt(d2);
    // Close interactions and dedicated controls remain usable from any angle.
    const facing = distance < 0.15 ? 1 : (dx * sx + dz * sz) / distance;
    if (
      distance > 1.65 &&
      facing < -0.55 &&
      t.kind !== "vehicle" &&
      t.kind !== "pet"
    )
      continue;
    const score =
      (t.priority ?? 0) * 10 + bias[t.kind] - distance + 0.62 * facing;
    if (
      score < rank ||
      (score === rank && best && best.id <= t.id) ||
      !clear(t.point)
    )
      continue;
    best = t;
    rank = score;
  }
  return best;
}
