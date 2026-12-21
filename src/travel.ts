import * as T from "three";
import { joint, part, wood, cream, ink, solids } from "./art";
import { bikes, port, height, clamp, safe } from "./layout";
import { g, p, toast, pressed, state } from "./state";
function cycle(root: T.Group) {
  const frame = joint(root);
  const wheels = [-0.58, 0.58].map((z) => {
    const a = joint(frame, 0, 0.34, z);
    const tire = new T.Mesh(
      new T.TorusGeometry(0.32, 0.035, 6, 24),
      new T.MeshStandardMaterial({ color: ink }),
    );
    tire.rotation.y = 1.571;
    a.add(tire);
    for (let i = 0; i < 6; i++)
      part(a, "box", cream, 0, 0, 0, 0.018, 0.61, 0.016, 0, i * 0.524);
    part(
      frame,
      "post",
      "#e45938",
      0,
      0.63,
      z * 0.85,
      0.068,
      0.76,
      0.068,
      0,
      -0.28,
    );
    part(frame, "post", "#e45938", 0, 0.52, z * 0.5, 0.065, 0.81, 0.065, 0, z);
    return a;
  });
  part(frame, "box", ink, 0, 0.93, -0.22, 0.32, 0.12, 0.36);
  part(frame, "box", ink, 0, 1.13, 0.47, 0.71, 0.05, 0.07);
  part(frame, "box", "#cb9144", 0, 0.93, 0.72, 0.49, 0.34, 0.51);
  const light = new T.PointLight("#ffe4a1", 0, 6);
  light.position.set(0, 1, 0.99);
  frame.add(light);
  return { frame, wheels, light };
}
export function transport(root: T.Group) {
  const cycles = bikes.map(([x, z]) => {
    const b = cycle(root);
    b.frame.position.set(x, height(x, z), z);
    return b;
  });
  const air = joint(root),
    [x, z] = port,
    base = new T.Vector3(x, height(x, z) + 0.2, z);
  air.position.copy(base);
  for (const i of [-1, 1])
    for (const k of [-1, 1])
      part(air, "post", wood, i * 0.94, 2, k * 0.94, 0.056, 4.4);
  for (let j = 0; j < 7; j++)
    part(
      air,
      "box",
      j % 2 ? wood : "#c48649",
      0,
      j * 0.127,
      0,
      2.03,
      0.133,
      2.03,
    );
  for (let i = 0; i < 16; i++) {
    const a = joint(air);
    a.rotation.y = (i * Math.PI) / 8;
    part(
      a,
      "round",
      [cream, "#dc5336", "#ffbc44", "#368c85"][i % 4],
      0,
      8,
      2.05,
      1.81,
      9,
      3.96,
    );
  }
  part(air, "post", ink, 0, 3, 0, 1, 0.41);
  const flame = part(air, "cone", "#ffad33", 0, 3.71, 0, 0.65, 1.5);
  let active = cycles[0],
    speed = 0;
  function toggle(index = -1) {
    if (g.room || g.sit || state().menu) return;
    if (g.ride === "Balloon") {
      if (p.y - height(p.x, p.z) > 0.42 || !safe(p.x, p.z)) {
        toast("Descend first · L to return");
        return;
      }
      air.position.copy(p);
      g.ride = "";
      g.land = false;
      g.pitch = 0.17;
    } else if (g.ride) {
      g.ride = "";
      speed = 0;
    } else if (index === -1 && p.distanceTo(air.position) < 3.5) {
      g.ride = "Balloon";
      p.copy(air.position);
      g.pitch = 0.43;
      g.vy = 0;
      toast("Space rise · Shift descend · L return");
    } else {
      const b = cycles[index];
      if (b) {
        active = b;
        g.ride = "Bike";
        g.face = g.yaw + Math.PI;
        toast("W pedal · S brake · B bell");
      } else toast("Move closer to a bicycle or balloon");
    }
  }
  function update(dt: number, vel: T.Vector3, night: number, wind?: number[]) {
    flame.scale.y = 1.42 + Math.sin(g.t * 11) * 0.35;
    const key = (k: string) => Number(pressed(k)),
      run = key("ShiftLeft");
    if (!g.ride) {
      active.light.intensity = 0;
      speed = 0;
      return;
    }
    if (g.ride === "Bike") {
      const turn = key("KeyA") - key("KeyD");
      speed +=
        (key("KeyW") * (run ? 15 : 9) - key("KeyS") * 4 - speed) *
        (1 - Math.exp(-dt * (key("KeyS") ? 5 : 2)));
      g.face += turn * dt * 1.8;
      g.yaw += turn * dt * 1.8;
      vel.set(Math.sin(g.face) * speed, 0, Math.cos(g.face) * speed);
      active.frame.position.copy(p);
      active.frame.rotation.set(0, g.face, -turn * 0.12, "YXZ");
      active.light.intensity = night * 8;
      active.wheels.forEach((w) => (w.rotation.x += speed * dt * 3));
    } else {
      let X = clamp(p.x + dt * vel.x * 4, -212, 212),
        Z = clamp(p.z + dt * vel.z * 4, -206, 187);
      let Y = p.y + dt * (key("Space") - run) * 11;
      if (wind && !g.land) {
        X = clamp(X + dt * wind[0], -212, 212);
        Y += dt * wind[1];
        Z = clamp(Z + dt * wind[2], -206, 187);
      }
      if (g.land) {
        const d = Math.hypot(p.x - x, p.z - z);
        const f = Math.min(1, (dt * 32) / Math.max(0.01, d));
        X = p.x + (x - p.x) * f;
        Z = p.z + (z - p.z) * f;
        Y += dt * (d < 1 ? -17 : 18);
        if (d < 0.1 && Y <= base.y) {
          Y = base.y;
          g.land = false;
          toast("Landed · F to step out");
        }
      }
      let low = height(X, Z) + 0.18;
      if (!safe(X, Z)) low += 3;
      for (const [a, b, c, w, h, d] of solids)
        if (Math.abs(a - X) < w / 2 + 1.8 && Math.abs(c - Z) < d / 2 + 1.8)
          low = Math.max(low, b + h / 2 + 4);
      p.set(X, clamp(Y, low, 135), Z);
      air.position.copy(p);
      air.rotation.z = 0.025 * Math.sin(g.t);
      g.vy = 0;
    }
  }
  return {
    recall() {
      air.position.copy(base);
      g.land = false;
    },
    toggle,
    update,
    vehicles: [
      ...cycles.map((bike, i) => ({
        id: "bike.0" + (i + 1),
        kind: "vehicle" as const,
        label: "F · Ride bicycle",
        point: bike.frame.position,
        space: "",
        range: 2.8,
        run: () => toggle(i),
      })),
      {
        id: "hill.launch",
        kind: "vehicle" as const,
        label: "F · Board balloon",
        point: air.position,
        space: "",
        range: 3.5,
        run: () => toggle(),
      },
    ],
  };
}
