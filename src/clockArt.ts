import * as T from "three";
import { part, joint, batch } from "./art";
import { plate, halo, releaseWater } from "./waterArt";
import { human } from "./actors";
import { defaults, g, p, state } from "./state";
import { floors, marks, order, works } from "./campaign/clock";
import type { Frame } from "./campaign/timeline";
const brass = "#edb456",
  bronze = "#ae6536",
  ivory = "#fff0bc",
  night = "#212544",
  wood = "#774033",
  blue = "#5cffff",
  red = "#fa7343";
function wheel(
  root: T.Group,
  x: number,
  y: number,
  z: number,
  r: number,
  color = brass,
) {
  const a = joint(root, x, y, z),
    fixed = new T.Group();
  part(fixed, "post", color, 0, 0, 0, 1.8, 0.16, 1.8, 0, 1.57);
  part(fixed, "post", night, 0, 0, 0.04, 1.47, 0.13, 1.47, 0, 1.57);
  for (let i = 0; i < 12; i++) {
    const u = (i * Math.PI) / 6;
    part(
      fixed,
      "box",
      color,
      0.94 * Math.sin(u),
      0.94 * Math.cos(u),
      0,
      0.23,
      0.27,
      0.17,
      -u,
    );
    if (i < 3) part(fixed, "box", color, 0, 0, 0.12, 0.12, 1.58, 0.08, 2 * u);
  }
  part(fixed, "post", bronze, 0, 0, 0.16, 0.5, 0.2, 0.5, 0, 1.57);
  part(fixed, "orb", ivory, 0, 0, 0.27, 0.22);
  batch(fixed);
  a.add(fixed);
  a.scale.setScalar(r);
  return a;
}
function dial(root: T.Group, x: number, y: number, z: number, r: number) {
  const a = joint(root, x, y, z);
  a.scale.setScalar(r);
  part(a, "post", brass, 0, 0, 0, 2.14, 0.19, 2.14, 0, 1.57);
  part(a, "post", night, 0, 0, 0.08, 2, 0.14, 2, 0, 1.57);
  for (let i = 0; i < 12; i++) {
    const u = (i * Math.PI) / 6;
    part(
      a,
      "box",
      ivory,
      0.84 * Math.sin(u),
      0.84 * Math.cos(u),
      0.17,
      0.045,
      i % 3 ? 0.14 : 0.27,
      0.04,
      -u,
    );
  }
  const h = joint(a, 0, 0, 0.22),
    m = joint(a, 0, 0, 0.26);
  part(m, "box", ivory, 0, 0.36, 0, 0.048, 0.81, 0.04);
  part(h, "box", brass, 0, 0.235, 0, 0.08, 0.55, 0.05);
  part(a, "orb", blue, 0, 0, 0.32, 0.14);
  return (minutes: number) => {
    h.rotation.z = (-minutes * Math.PI) / 360;
    m.rotation.z = (-minutes * Math.PI) / 30;
  };
}
function owl(o: T.Group) {
  const root = joint(o),
    body = joint(root, 0, 1.12, 0),
    head = joint(body, 0, 0.76, 0.1);
  part(body, "round", bronze, 0, 0, 0, 1.52, 2.17, 1.28);
  for (let i = 0; i < 5; i++)
    for (let j = -2; j <= 2; j++)
      part(
        body,
        "knit",
        (j + i) % 2 ? ivory : brass,
        j * 0.21,
        0.4 - i * 0.25,
        0.6 - j * j * 0.039 - i * 0.013,
        0.25,
        0.56,
        0.16,
        j * 0.13,
      );
  part(head, "round", brass, 0, 0, 0, 1.79, 1.53, 1.4);
  const wings = [-1, 1].map((s) => {
    part(head, "round", ivory, s * 0.364, 0.015, 0.45, 0.96, 1.05, 0.57);
    part(head, "cone", bronze, s * 0.62, 0.58, 0, 0.49, 0.84, 0.43, -s * 0.45);
    part(head, "round", night, s * 0.37, 0.06, 0.71, 0.59, 0.61, 0.21);
    part(head, "round", blue, s * 0.37, 0.07, 0.8, 0.37, 0.42, 0.13);
    part(head, "round", night, s * 0.37, 0.08, 0.853, 0.18, 0.26, 0.08);
    part(head, "orb", ivory, s * 0.37 + 0.06, 0.16, 0.9, 0.088);
    const rim = halo(head, s * 0.37, 0.06, 0.81, 0.326, s < 0 ? blue : brass);
    rim.rotation.x = 0;
    for (let i = -1; i <= 1; i++)
      part(
        root,
        "knit",
        brass,
        s * 0.39 + i * 0.115,
        0.15,
        0.29,
        0.13,
        0.23,
        0.6,
        0,
        1.4,
      );
    const wing = joint(body, s * 0.54, 0.46, 0);
    for (let i = 0; i < 9; i++)
      part(
        wing,
        "knit",
        i === 7 ? blue : i % 2 ? brass : ivory,
        s * (0.55 + i * 0.16),
        -0.42 + i * 0.021,
        -0.13 * i,
        0.36,
        1.55 - i * 0.052,
        0.21,
        s * (0.37 + i * 0.087),
      );
    return wing;
  });
  part(head, "cone", bronze, 0, -0.27, 0.77, 0.31, 0.49, 0.31, Math.PI);
  const jewel = wheel(body, 0, 0.31, 0.76, 0.32);
  return (t: number, u: number) => {
    const flight = T.MathUtils.smoothstep(u, 7, 14);
    root.visible = u > 2;
    root.position.set(
      Math.sin(flight * Math.PI) * 1.42,
      4.3 * (1 - flight) + Math.sin(flight * Math.PI) * 1.2,
      -9 + 9 * flight,
    );
    head.rotation.y = Math.sin(t * 0.87) * 0.36;
    body.position.y = 1.14 + 0.049 * Math.sin(t * 2.3);
    jewel.rotation.z = t * 0.47;
    wings.forEach((w, i) => {
      w.rotation.z =
        (i ? 1 : -1) *
        (-1.04 +
          T.MathUtils.smoothstep(u, 2, 6) *
            (1 - T.MathUtils.smoothstep(u, 12, 15)) *
            (1.21 + 0.27 * Math.sin(t * 4)));
    });
  };
}
export function chamber(o: T.Group, n: number) {
  const root = joint(o),
    wall = new T.Group(),
    hall = n === 6,
    high = n === 5,
    cross = n === 3 || high;
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => part(wall, "box", c, x, y, z, w, h, d);
  const width = hall ? 6 : 8;
  for (let z = -12; z <= 10; z++) {
    if ((cross && Math.abs(z) < 4) || (n === 4 && z <= -4 && z >= -7)) continue;
    box(
      hall ? "#405264" : z % 2 ? wood : "#854e36",
      0,
      -0.16,
      z,
      width * 2,
      0.32,
      0.98,
    );
    for (const x of [-2, 2]) box(brass, x, 0.015, z, 0.055, 0.02, 1);
  }
  for (const s of [-1, 1]) {
    box(hall ? "#254359" : night, width * s, 5, -1, 0.3, 15, 24);
    for (let z = -11; z < 11; z += 4) {
      box(wood, s * (width - 0.27), 3.7, z, 0.51, 9, 0.58);
      box(brass, s * (width - 0.27), 1, z, 0.62, 0.32, 0.66);
      part(wall, "post", ivory, s * (width - 0.7), 2.6, z, 0.54, 1.06);
      part(wall, "roof", bronze, s * (width - 0.7), 3.31, z, 0.85, 0.48);
    }
  }
  box(night, 0, 4, -12.3, width * 2, 14, 0.45);
  box(night, 0, -4.8, -1, 18, 0.2, 26);
  box(night, 0, 10.38, -1, 16, 0.22, 25);
  for (let i = -7; i <= 7; i++) {
    box(bronze, i * 1.1, 4, -12, 0.075, 10, 0.28);
    if (high)
      for (let j = 0; j < 4; j++)
        part(wall, "dot", ivory, i, 8 + Math.sin(i * 7 + j), -11.6, 0.09);
  }
  const light = new T.PointLight(hall ? "#65efff" : "#ffbf72", 60, 18);
  light.position.set(0, 5, -2);
  root.add(light);
  if (!hall && !high) {
    for (let i = 0; i < 5; i++)
      box(wood, 0, 0.12 + i * 0.23, -8 - i * 0.67, 4, 0.24, 0.68);
    plate(root, 0, 2.45, -10, "Upstairs", 2.6);
  }
  if (!hall) plate(root, -5, 1.4, 9, "Exit · south", 2.2);
  if (hall) {
    box(wood, 0, 1.85, -10.8, 3.6, 4, 0.38);
    plate(root, 0, 3, -10.47, "Memory Archive", 3.6);
    for (const s of [-1, 1]) {
      box("#66869b", s * 3.9, 3, -11.6, 3.35, 4, 0.23);
      for (let j = 0; j < 5; j++)
        box(ivory, s * 3.9, 3 + j * 0.24, -11.4, 0.03, 0.86, 0.04).rotation.z =
          Math.sin(j);
      box(wood, s * 3.9, 0.6, -7, 3.3, 1.2, 1.7);
      box(night, s * 4, 1.7, -7, 1.54, 0.92, 0.84);
      for (let i = 0; i < 6; i++)
        box(brass, s * 4 + i * 0.16 - 0.4, 1.73, -6.55, 0.085, 0.55, 0.08);
      part(wall, "dot", blue, s * 2.9, 1.72, -7, 0.67, 1.34, 0.64);
      box(ivory, s * 5.6, 2, 0, 0.06, 3, 4);
      for (let j = 0; j < 12; j++)
        box(
          wood,
          s * 5.55,
          2 + Math.sin(j),
          Math.cos(j) * 1.5,
          0.05,
          0.6,
          0.1,
        ).rotation.x = j;
    }
  }
  const music = hall ? wheel(root, -4, 1.73, -6.39, 0.42) : undefined;
  const face = hall
    ? undefined
    : dial(root, 0, high ? 5 : 5.8, -11.55, high ? 3.8 : 2.46);
  const gears = hall
    ? []
    : [-1, 1].flatMap((s) =>
        [0, 1, 2].map((i) =>
          wheel(
            root,
            s * (i === 1 ? 4.7 : 6),
            i * 2.85 + 1.5,
            -10.8,
            1.63,
            i === 1 ? bronze : brass,
          ),
        ),
      );
  const trio = [-4, 0, 4].map((x, i) => {
    const a = joint(root, x, 0, n === 4 ? -2 : n === 5 ? -6 : 3);
    let w: T.Group | undefined, hand: ReturnType<typeof dial> | undefined;
    if (n === 2) {
      w = wheel(a, 0, 1.5, 0, 1.27);
      plate(a, 0, 3.1, 0, marks[order[i]], 1.78);
    }
    if (n === 4) {
      part(a, "box", wood, 0, 1.7, 0, 2.94, 3.4, 0.35);
      for (const k of [-1, 1])
        part(a, "post", brass, k * 1.4, 1.7, 0, 0.19, 3.6);
    }
    if (high) {
      hand = dial(a, 0, 1.52, 0, 1.11);
      part(a, "post", wood, 0, 0.45, 0, 0.4, 0.9);
    }
    const symbol = plate(a, 0, n === 4 ? 1.7 : 2.96, 0.42, marks[i], 1.85);
    const lever = high ? wheel(root, x, 1.28, 5, 0.84) : undefined;
    const trail = halo(root, x, 0.07, 5, 1);
    return { a, w, hand, symbol, lever, trail };
  });
  if (n === 2) {
    for (const s of [-1, 1]) {
      box(night, s * 5, 0, -3, 5, 0.09, 8);
      box(brass, s * 2.54, 0.64, -3, 0.13, 0.09, 7.9);
      for (let j = 0; j < 4; j++)
        box(bronze, s * 2.54, 0.31, -6 + j * 2, 0.11, 0.62, 0.11);
    }
  }
  if (n === 1) {
    part(wall, "post", brass, 0, 4, 0, 1.51, 9);
    for (let i = 0; i < 5; i++)
      part(wall, "post", bronze, 0, 0.45 + i * 1.56, 0, 2.1, 0.36);
    plate(root, 0, 2.1, 1, "Moon · Star · Sun", 4);
    for (const s of [-1, 1]) {
      dial(root, s * 4, 3, -5, 1.6)(707);
      box(wood, s * 4, 1, -5, 3, 2, 0.5);
    }
  }
  if (n === 2) {
    plate(root, 5, 1, 7, "Reset", 2);
  }
  if (n === 4) {
    plate(root, 0, 2, -8, "Missing Moment", 3);
    box(brass, 0, 0.56, -3, 1.2, 1, 0.6);
  }
  const planks = [-2, 0, 2].map((z) => {
    const a = joint(root, 0, -0.22, z);
    part(a, "box", bronze, 0, 0, 0, 3.8, 0.42, 2.05);
    part(a, "box", brass, 0, 0.23, 0.8, 3.84, 0.05, 0.08);
    return a;
  });
  const weights = [-1, 1].map((s) => {
    const a = joint(root, s * 4, 0, -3);
    part(a, "post", brass, 0, 5, 0, 0.1, 10);
    part(a, "post", bronze, 0, 0, 0, 1.2, 1.8);
    part(a, "post", brass, 0, 0.7, 0, 1.27, 0.24);
    part(a, "box", wood, 0, -1, 0, 3, 0.19, 3);
    return a;
  });
  const pend = joint(root, 0, 8, 0);
  part(pend, "post", brass, 0, -3.2, 0, 0.14, 6.4);
  part(pend, "post", brass, 0, -6.43, 0, 1.66, 0.46, 1.66, 0, 1.57);

  const pointer = high
    ? undefined
    : n === 4
      ? halo(root, 0, 0.045, -2.98, 0.8)
      : undefined;
  const signal = halo(root, 0, 0.05, 4.7, 1.28);
  const bird = high ? owl(root) : undefined;
  const reflection = high ? halo(root, 0, 0.087, -8, 1.85) : undefined;
  const channel = part(root, "box", blue, 2, 0.04, -9, 4, 0.05, 0.32);
  const original = halo(root, 0, 2.3, -9.9, 0.92);
  original.rotation.x = 0;
  if (high) {
    for (let j = 0; j < 8; j++)
      part(
        wall,
        "dot",
        brass,
        4.1 * Math.sin(j * 0.785),
        5 + 4.1 * Math.cos(j * 0.785),
        -11,
        0.64,
        1.05,
        0.35,
        j * 0.785,
      );
    for (let j = 0; j < 16; j++) {
      const x = -7 + j * 0.94,
        y = 0.8 + Math.sin(j * 16) * 0.54;
      box("#434174", x, y * 0.5, -11.14, 0.91, y, 0.7);
      part(wall, "gable", bronze, x, y, -11.14, 0.9, 0.4, 0.8);
      box(ivory, x, y * 0.6, -10.77, 0.19, 0.24, 0.04);
    }
  }
  const glow = halo(root, 0, 0, 0, 1.41);

  const feather = part(root, "knit", blue, 0, 2, 3, 0.27, 1.33, 0.14, 0.72);
  const span = part(root, "box", brass, 0, -0.2, -5.5, 3, 0.4, 4.1);
  const loose = wheel(root, -4, 1.3, -9, 0.95),
    tooth = wheel(root, 0, 2, -10, 0.86);
  const marker = halo(root, -4, 0.08, -9, 1.35);
  if (high) {
    for (const x of [0, 4])
      part(wall, "post", x ? blue : brass, x, 0.44, -9, 1.52, 0.89);
    plate(root, -4, 2.98, -9, "Practice", 2);
    plate(root, 4, 2, -9, "Coolant", 2);
  }
  const dust = Array.from(
    { length: state().s.quality === "Low" ? 12 : 36 },
    (_, i) =>
      part(
        root,
        "orb",
        i % 2 ? blue : brass,
        Math.sin(i * 7) * 5,
        1,
        ((i * 17) % 19) - 10,
        0.065,
      ),
  );
  batch(wall);
  root.add(wall);
  root.position.x = 900;
  return {
    dispose() {
      releaseWater(root);
    },
    update(
      t: number,
      f: Frame | undefined,
      b: ReturnType<typeof works>,
      echo: boolean,
      pass: boolean,
      bridge: number,
      repair: number,
      lesson: number,
      met: boolean,
      finished: boolean,
      cool: boolean,
      regulated: boolean,
      reversing: number,
      musicTime: number,
    ) {
      if (music) music.rotation.z = musicTime;
      const intro = f?.scene === "S05c",
        freeze = intro ? 0 : t;
      if (reflection)
        reflection.scale.set(
          1.7 + 0.19 * Math.sin(t),
          1.4 + 0.18 * Math.cos(t),
          1,
        );
      channel.visible = high && cool;
      original.visible = high && echo && !intro;
      glow.visible = high && reversing !== 0;
      glow.position.set(reversing === 1 ? -4 : 0, 1.13, -9);
      glow.scale.setScalar(1.25 + 0.5 * Math.sin(6 * t));
      weights.forEach((a, i) => {
        a.visible = n === 2;
        a.position.y = 2.7 + Math.sin(t * 1.2 + i * Math.PI) * 1.4;
      });
      face?.(
        f?.scene === "S06a"
          ? 706 + Math.min(2, Math.floor(f.time / 2.6))
          : finished
            ? 708
            : 707,
      );
      gears.forEach(
        (a, i) => (a.rotation.z = (i % 2 ? 1 : -1) * freeze * 0.36),
      );
      trio.forEach(({ w, hand, symbol, lever, trail }, i) => {
        if (w) {
          w.rotation.z = b.gears[i] * 2.094 + (b.linked ? (i % 2 ? -t : t) : 0);
          w.position.x = b.gears[i] === order[i] ? (1 - i) * 1.34 : 0;
        }
        symbol.visible =
          (n === 4 && echo) || (high && echo && !intro && p.z > -6);
        if (high) {
          trio[i].a.visible = !f && p.z > -6.5;
          if (lever) lever.visible = !f && p.z > 3;
        }
        if (lever) lever.rotation.z = i === 2 ? freeze * 1.2 : 0;
        trail.visible = high && echo && i === 2;
        hand?.(freeze * b.rates[i] * 6);
      });
      if (pointer) pointer.material.color.set(bridge > -0.24 ? blue : red);
      pend.visible = n === 3 || n === 1;
      pend.rotation.z = n === 3 && pass ? 1.1 : Math.sin(t * 1.3) * 1.1;
      planks.forEach((a, i) => {
        a.visible = cross;
        a.position.y = pass ? -0.22 : -1.75 + Math.sin(t * 3 + i) * 1.48;
        a.position.x = n === 3 && !pass ? Math.sin(t + i) * 1.4 : 0;
      });
      signal.visible = cross;
      signal.material.color.set(pass ? blue : red);
      feather.visible = high && !met;
      span.visible = n === 4;
      span.position.y = bridge - 0.2;
      loose.visible = tooth.visible = marker.visible = high;
      loose.position.y = 1.46 + lesson * 0.44;
      loose.rotation.z = lesson * 3;
      tooth.position.y = 2.3 + repair;
      tooth.rotation.z = repair * 3 + (regulated ? t * 0.6 : 0);
      marker.scale.setScalar(1.13 + 0.16 * Math.sin(t * 4));
      bird?.(t, intro ? f.time : met ? 16 : 0);
      dust.forEach(
        (m, i) =>
          (m.position.y = 1 + ((freeze * ((i % 3) + 1) * 0.31 + i) % 6)),
      );
    },
  };
}
export function breach(group: T.Group) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const root = joint(group),
    city = joint(root),
    keeper = human(root, { ...defaults, hair: "#d6cdbd", coat: "#864a32" });
  keeper.root.position.set(2, 0, -10);
  for (const x of [-0.15, 0.15]) {
    const lens = halo(keeper.head, x, 0, 0.36, 0.137, brass);
    lens.rotation.x = 0;
  }
  part(
    keeper.root,
    "post",
    brass,
    0.16,
    0.91,
    0.22,
    0.16,
    0.044,
    0.16,
    0,
    1.57,
  );
  const facades = [
    [-13, -16],
    [-2, -18],
    [10, -17],
    [21, -16],
  ].map(([x, z], i) => {
    const a = joint(city, x, 0, z + 4.32);
    const mat = new T.MeshBasicMaterial({
      color: i % 2 ? "#8efbff" : "#ffe7ad",
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const panels: T.Mesh[] = [];
    for (let j = -3; j <= 3; j++) {
      panels.push(part(a, "box", ivory, j * 1.28, 3.21, 0, 0.08, 6.42, 0.14));
      panels.push(part(a, "box", ivory, j * 1.28, 4.65, 0, 0.77, 1.35, 0.13));
    }
    panels.push(part(a, "gable", ivory, 0, 6.4, 0, 8.6, 2.6, 0.33));
    panels.forEach((m) => (m.material = mat));
    return mat;
  });
  const bulbs = [-1, 1].flatMap((s) =>
    [7, 16, 24].map((x) =>
      part(city, "orb", blue, s * (x - 1.8), 3.48, -7, 0.96),
    ),
  );
  const water = part(city, "box", blue, 40, -0.3, 0, 3, 0.12, 6);
  const shards = Array.from({ length: 24 }, (_, i) =>
    part(
      city,
      i % 3 ? "box" : "gable",
      i % 2 ? wood : ivory,
      Math.sin(i) * 16,
      5,
      Math.cos(i * 5) * 18,
      1.5,
      0.7,
      1.1,
    ),
  );
  const drops = Array.from({ length: 30 }, (_, i) =>
    part(
      city,
      "knit",
      blue,
      Math.sin(i * 17) * 2,
      2,
      Math.cos(i * 17) * 2,
      0.12,
      0.84,
      0.12,
    ),
  );
  const shadow = part(city, "box", "#262243", 5, 0.095, -7, 3, 0.042, 30);
  const figure = joint(city, 10, 8, -13);
  part(figure, "knit", night, 0, 0.86, 0, 0.77, 1.7, 0.48);
  part(figure, "round", ivory, 0, 1.72, 0, 0.52, 0.64, 0.41);
  const arm = part(figure, "knit", night, 0.47, 1.22, 0, 0.27, 1.1, 0.25, -1.2);
  const boards = Array.from({ length: 14 }, (_, i) =>
    part(city, "box", wood, 42 + i, 0.18, 0, 0.97, 0.19, 5),
  );
  const route = Array.from({ length: 17 }, (_, i) =>
    halo(city, i * 3.5 + 4, 0.15, Math.min(0, -13 + i * 4), 0.64),
  );
  const gate = joint(root, 62, 0, 0);
  part(gate, "box", night, 0, 1, 0, 3, 2.1, 2.4);
  plate(gate, 0, 2.52, 0, "Shelter", 2.7);
  const watch = wheel(root, -2, 0.9, -9, 0.43);
  const plateClock = plate(root, 5, 2, -18, "11 : 47", 2);
  return {
    root,
    dispose: () => releaseWater(root),
    update(
      t: number,
      f: Frame | undefined,
      active: boolean,
      done: boolean,
      y: number,
      drained: boolean,
      watchTime: number,
    ) {
      watch.rotation.z = watchTime;
      keeper.head.rotation.y = Math.sin(t) * 0.23;
      keeper.head.rotation.z = 0.09 * Math.cos(t * 0.8);
      plateClock.visible = !active && !done;
      city.visible = active;
      gate.visible = active || done;
      if (!active) return;

      const u = reduced ? 0 : t;
      water.position.y = drained ? -0.4 : 0.26 + Math.sin(u) * 0.1;
      facades.forEach(
        (m, i) =>
          (m.opacity = 0.08 + 0.34 * (0.5 + 0.5 * Math.sin(u * 1.35 + i * 2))),
      );
      bulbs.forEach((m, i) =>
        m.scale.setScalar(0.71 + 0.29 * Math.sin(i * 3 + u * (1 + 0.16 * i))),
      );
      shadow.rotation.y = Math.sin(u * 0.52) * 0.92;
      shards.forEach((a, i) => {
        a.position.y = 6 + Math.sin(u * 0.6 + i) * 3;
        a.rotation.z = u * 0.18 + i;
      });
      drops.forEach((a, i) => (a.position.y = (u * 2 + i * 0.7) % 9));
      figure.visible =
        f?.scene === "S06"
          ? f.time > 11 && f.time < 16
          : Math.sin(t * 0.76) > 0.3;
      if (f?.scene === "S06") figure.position.set(10, 8, -13);
      else figure.position.set(Math.min(59, p.x + 8), 1, -2);
      arm.rotation.z = -1.3 + Math.sin(t * 2) * 0.24;
      boards.forEach((a, i) => {
        a.position.y = 0.18 + y;
        a.rotation.z = y * 0.31;
      });
      route.forEach((a, i) => {
        a.position.z = Math.min(0, -13 + i * 4) + Math.sin(u + i * 0.8) * 0.69;
        a.material.opacity = 0.61 + 0.33 * Math.sin(u * 2 - i);
      });
    },
  };
}
