import { Vector3 } from "three";
import { g, p, state } from "../state.ts";
import { height } from "../layout.ts";
type Check = (x: number, z: number) => boolean;
type Step = { x: number; z: number; prev?: Step };
export const forestGuide: { target?: { x: number; z: number } } = {};
let pauseAt = 0,
  forestPath: Step[] = [],
  retry = 0;
export function guideForest(pos: Vector3, dt: number, free: Check) {
  const dest = forestGuide.target;
  if (!dest || pos.distanceTo(p) > 10 || g.room || g.ride || state().menu) {
    forestPath = [];
    retry = 0;
    pauseAt = 0;
    return;
  }
  const turn = Math.atan2(p.x - pos.x, p.z - pos.z);
  if (pos.distanceTo(p) > 5 || g.t < pauseAt)
    return { moving: false, face: turn };
  if (!forestPath.length && g.t >= retry) {
    const d = Math.hypot(dest.x - pos.x, dest.z - pos.z);
    if (d < 0.9) return { moving: false, face: turn };
    const k = Math.min(1, 12 / d);
    forestPath = route(
      pos,
      { x: pos.x + (dest.x - pos.x) * k, z: pos.z + (dest.z - pos.z) * k },
      free,
    );
    retry = g.t + 1;
    if (!forestPath.length)
      forestPath = route(
        pos,
        { x: pos.x + Math.sign(dest.x - pos.x) * 5, z: pos.z - 5 },
        free,
      );
  }
  const a = forestPath[0];
  if (!a) return;
  const face = Math.atan2(a.x - pos.x, a.z - pos.z),
    d = Math.hypot(a.x - pos.x, a.z - pos.z),
    k = Math.min(1, (dt * 4) / Math.max(0.001, d));
  const x = pos.x + (a.x - pos.x) * k,
    z = pos.z + (a.z - pos.z) * k;
  if (!free(x, z)) {
    forestPath = [];
    return;
  }
  pos.set(x, height(x, z), z);
  if (k === 1) {
    forestPath.shift();
    if (!forestPath.length) pauseAt = g.t + 0.93;
  }
  return { moving: true, face };
}
export const guide = {
  dawn: false,
  active: false,
  time: 0,
  frozen: false,
  girl: false,
  shade: 1,
  way: [4, -6],
  clock: "",
};
let path: Step[] = [],
  room = "",
  wait = 0;
export function resetRoute() {
  path = [];
  room = "transition";
  wait = 0;
}
export function route(start: Step, target: Step, free: Check) {
  const queue = [start],
    seen = new Set<string>();
  // Prefer the frontier closest to the square. Check each half-step against Rapier.
  const distance = (v: Step) => (target.x - v.x) ** 2 + (target.z - v.z) ** 2;
  for (let i = 0; queue.length && i < 2400; i++) {
    let best = 0;
    for (let j = 1; j < queue.length; j++)
      if (distance(queue[j]) < distance(queue[best])) best = j;
    const a = queue.splice(best, 1)[0];
    if (Math.hypot(a.x - target.x, a.z - target.z) < 0.65) {
      const out: Step[] = [];
      for (let n: Step | undefined = a; n?.prev; n = n.prev) out.push(n);
      return out.reverse();
    }
    for (const [dx, dz] of [
      [1, 0],
      [0, 1],
      [0, -1],
      [-1, 0],
    ]) {
      const x = a.x + dx * 0.5,
        z = a.z + dz * 0.5,
        k = x.toFixed(2) + "," + z.toFixed(2);
      if (seen.has(k)) continue;
      seen.add(k);
      if (free(x, z) && free(x - dx * 0.25, z - dz * 0.25))
        queue.push({ x, z, prev: a });
    }
  }
  return [];
}
export function lead(pos: Vector3, dt: number, free: Check) {
  const indoor = !!g.room,
    t = guide.time;
  if (room !== g.room) {
    pos.copy(p);
    if (free(p.x + 1, p.z)) pos.x++;
    path = [];
    room = g.room;
    wait = 0;
  }
  let face = Math.atan2(p.x - pos.x, p.z - pos.z),
    moving = false;
  if (indoor && t < 4)
    return { face: Math.atan2(603 - pos.x, -4 - pos.z), moving };
  if (state().menu && !guide.girl) return { face, moving };
  const near = indoor && t < 6;
  const target = near
    ? { x: p.x + 0.65, z: p.z }
    : indoor
      ? { x: 600, z: 4 }
      : guide.girl
        ? { x: 4.6, z: -6.5 }
        : { x: 4, z: -6 };
  if (near) path = [];
  if (
    (guide.girl ||
      pos.distanceTo(p) < 6.4 ||
      Math.hypot(target.x - p.x, target.z - p.z) <
        Math.hypot(target.x - pos.x, target.z - pos.z)) &&
    Math.hypot(target.x - pos.x, target.z - pos.z) > 0.48
  ) {
    if (!path.length && g.t >= wait) {
      path = route({ x: pos.x, z: pos.z }, target, free);
      wait = g.t + 0.6;
    }
    const a = path[0];
    if (a) {
      const d = Math.hypot(a.x - pos.x, a.z - pos.z),
        u = Math.min(1, (dt * (guide.girl ? 2.6 : 3.35)) / Math.max(0.001, d));
      face = Math.atan2(a.x - pos.x, a.z - pos.z);
      const x = pos.x + (a.x - pos.x) * u,
        z = pos.z + (a.z - pos.z) * u;
      if (free(x, z)) {
        pos.set(x, height(x, z), z);
        moving = true;
        if (u === 1) path.shift();
      } else path = [];
    }
  }
  if (guide.girl) face = Math.atan2(4.9 - pos.x, -7 - pos.z);
  return { face, moving };
}
