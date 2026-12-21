import * as T from "three";
import { part, joint, batch } from "./art";
import { halo, plate, releaseWater } from "./waterArt";
import { human } from "./actors";
import { defaults, state, p, g } from "./state";
import type { Progress } from "./campaign/model";
import { rooms } from "./campaign/heart";
const gold = "#ffd18b",
  ink = "#22203f",
  mint = "#78fff2",
  rose = "#ff9fa0",
  milk = "#fff1ce";
const labels = [
  ["Kai", "Rei", "Mio"],
  ["Drain", "Tablet", "Lock"],
  ["Reed", "Wind", "Vane"],
  ["Brake", "Time", ""],
  ["Bowl", "Dream", "Chair"],
  ["Lamp", "", "Wall"],
  ["Ear", "Seam", "Voice"],
  ["I", "II", "III"],
  ["Water", "Wind", ""],
  ["", "", "Mask"],
  ["Invite", "Heart", "Join"],
];
const verses = [
  "Bread, then song, then medicine",
  "Empty it · load it · lift it",
  "Face the reed before you sing",
  "Wind back time · catch the brake",
  "A seat, not a secret",
  "Darken the lamp to join the wall",
  "Listen before speaking",
  "Only truth has a reflection",
  "Lift · fly · turn back time",
  "Step into fear · dream them free",
  "Listen · invite · stitch",
  "Listen first · confirm here",
];
export function heartArt(
  parent: T.Group,
  n: number,
  s: Progress,
  eligible: boolean,
  scene?: string,
) {
  const root = joint(parent),
    fixed = joint(root),
    span = joint(root),
    veil = joint(root),
    mask = joint(root),
    core = joint(root),
    garden = joint(root),
    islands = joint(root),
    world = joint(root),
    village = joint(root);
  const slow = matchMedia("(prefers-reduced-motion: reduce)").matches,
    low = state().s.quality === "Low";
  const accent = [
    mint,
    "#51c1ff",
    milk,
    gold,
    rose,
    "#af9af9",
    mint,
    rose,
    "#55cfff",
    "#bf7bff",
    gold,
    mint,
  ][n];
  const stone =
    [
      "#557b82",
      "#29678b",
      "#93bace",
      "#8b5351",
      "#729e77",
      "#39395c",
      "#754e77",
    ][n] ?? "#503860";
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    o = fixed,
  ) => part(o, "box", color, x, y, z, w, h, d);
  const ring = (
    o: T.Group,
    x: number,
    y: number,
    z: number,
    r: number,
    c = gold,
  ) => {
    const m = halo(o, x, y, z, r, c);
    m.rotation.x = 0;
    return m;
  };
  const light = new T.PointLight(accent, 42, 23);
  light.position.set(1, 5, 2);
  root.add(light);
  root.add(new T.HemisphereLight("#ffeddc", "#bea0ef", 1.25));
  const endB = scene === "endB",
    endC = scene === "endC";
  const panels: T.Sprite[] = [];
  const back = joint(root);
  const title = plate(back, 0, 4.5, -5, rooms[n], 4.9);
  if (n !== 11) plate(back, 0, 3.68, -5, verses[n], 4.1);
  let lift: T.Sprite | undefined;
  for (const [x, z, text] of [
    [-4, 7, "Hint"],
    [4, 7, "Retry"],
    [0, 10.6, "Town"],
  ] as const) {
    if (n === 11 && x === 4) continue;
    halo(back, x, 0.06, z, 0.7, gold);
    const sign = plate(back, x, 0.86, z, text, 1.3);
    if (!x) lift = sign;
  }
  box(0, -0.42, 6, 13, 0.84, 12, stone);
  box(0, -0.42, -9.5, 13, 0.84, 7, stone);
  if (n === 11) box(0, -0.42, -3, 13, 0.84, 6, stone);
  for (let j = 0; j < 13; j++) {
    const x = j - 6;
    for (const z of [6, -9.5])
      box(x, 0.008, z, 0.022, 0.02, z > 0 ? 12 : 7, ink);
    box(0, 0.01, j + 0.04, 13, 0.022, 0.03, ink);
  }
  for (const side of [-1, 1]) {
    box(side * 6.84, 3.5, 0, 0.6, 17, 28, ink);
    for (let j = 0; j < 7; j++) {
      const z = 12 - j * 4,
        x = side * 6.16;
      part(fixed, "post", stone, x, 4, z, 0.64, 10);
      for (const y of [0.4, 6.8, 8])
        part(fixed, "post", gold, x, y, z, 0.88, 0.21);
      box(x, 7.9, z - 2, 0.88, 0.55, 4, stone);
      box(x - side * 0.24, 3.4, z, 0.15, 5, 0.15, accent);
      if (n === 0 || n === 1) {
        for (let k = 0; k < 5; k++) {
          box(x, 0.52 + k * 1.1, z - 2, 0.9, 0.14, 3.3, gold);
          for (let b = 0; b < 10; b++)
            box(
              x,
              0.95 + k * 1.1,
              z - 0.55 - b * 0.32,
              0.73,
              0.65 + 0.18 * Math.sin(k + b),
              0.24,
              [ink, rose, stone, milk][(b + k) % 4],
            );
        }
      }
      if (n === 2) {
        for (let k = 0; k < 7; k++)
          part(
            fixed,
            "post",
            k % 2 ? milk : gold,
            x,
            2,
            z - k * 0.47,
            0.29,
            7 + Math.sin(k) * 2,
          );
        part(fixed, "orb", milk, x, -1, z, 4, 1.6, 4);
      }
      if (n === 3) {
        for (let k = 0; k < 16; k++) {
          const a = (k * Math.PI) / 8;
          box(
            x,
            3 + Math.sin(a) * 1.4,
            z - 2 + Math.cos(a) * 1.4,
            0.58,
            0.55,
            0.45,
            gold,
          ).rotation.x = -a;
        }
        part(fixed, "post", ink, x, 3, z - 2, 2.7, 0.6).rotation.z =
          Math.PI / 2;
      }
      if (n === 4) {
        part(fixed, "post", "#774555", x, 1.6, z, 0.45, 4);
        for (let k = 0; k < 7; k++)
          part(
            fixed,
            "orb",
            k % 2 ? rose : milk,
            x + Math.cos(k),
            3 + Math.sin(k),
            z + Math.sin(k * 3),
            2,
            1.6,
            1.9,
          );
      }
      if (n === 5 || n === 9)
        box(x - side * 0.8, 0.025, z, 2, 0.04, 2.4, ink).rotation.y = 0.55;
    }
  }
  box(0, 4, -13, 14, 19, 0.5, ink);
  box(0, 4, 13, 14, 19, 0.5, ink);
  for (let i = 0; i < 7; i++) {
    box(i - 3, 5, -12.6, 0.27, 7 - Math.abs(3 - i), 0.16, accent);
    if (n !== 11) {
      box(0, -0.22, -0.44 - i * 0.86, 2.7, 0.42, 0.84, stone, span);
      box(0, 0.002, -0.44 - i * 0.86, 2.68, 0.03, 0.08, accent, span);
    }
  }
  const water = box(0, -2, -3, 13, 0.14, 6, "#338ab4", root);
  water.visible = n === 1 || n === 8;
  if (n === 2 || n === 8 || n === 9 || n === 5) {
    const x = n === 5 ? 4 : 0;
    part(islands, "post", stone, x, -0.42, -3, 2.5, 0.84);
    halo(root, x, 0.07, -3, 1.22, accent);
    if (n === 2 || n === 8)
      for (let i = 0; i < 6; i++)
        halo(root, 0, i * 0.45, -3, 1 + i * 0.2, mint);
    if (n === 8 || n === 9)
      plate(back, 0, 0.9, -3, n === 8 ? "Z · Rewind" : "Y · Dream", 1.7);
  }
  if (n === 4) {
    box(0, 0.74, -3, 4, 0.18, 2.2, "#824b44", garden);
    for (let j = 0; j < Math.min(7, s.memories.length); j++)
      part(
        garden,
        "orb",
        j % 2 ? rose : milk,
        (j % 4) - 1.5,
        0.89,
        -3 + Math.floor(j / 4),
        0.56,
        0.21,
        0.56,
      );
    box(2.45, 0.42, -3, 0.75, 0.8, 0.8, gold, garden);
  }
  const mechanism = joint(root),
    answer = joint(root),
    lights = joint(root);
  if (n === 1 || n === 8) {
    for (let i = 0; i < 6; i++) {
      box(-1.54, 0.03, -i, 0.12, 0.09, 0.93, mint, mechanism);
      box(1.54, 0.03, -i, 0.12, 0.09, 0.93, mint, mechanism);
    }
    if (n === 1) {
      box(0, 0.48, -1, 1, 0.92, 0.23, milk, answer);
      for (let i = 0; i < 3; i++)
        box(0, 0.3 + 0.18 * i, -0.87, 0.66, 0.055, 0.04, ink, answer);
    }
  }
  if (n === 2) {
    part(fixed, "post", gold, 3, 1.4, 2, 0.085, 2.8);
    box(0, 0, 0, 1.8, 0.16, 0.07, gold, mechanism);
    box(0.68, 0, 0, 0.55, 0.55, 0.08, mint, mechanism).rotation.z = 0.78;
    mechanism.position.set(3, 2.78, 2);
    for (let i = 0; i < 4; i++)
      part(answer, "post", gold, -3.28 + 0.2 * i, 1, 2, 0.15, 1.8 + i * 0.25);
    for (let i = 0; i < 7; i++) {
      const a = (i * 2 * Math.PI) / 7;
      part(
        lights,
        "dot",
        mint,
        Math.cos(a) * 1.5,
        Math.sin(a) * 0.95 + 1.3,
        -3 + i * 0.4,
        0.07,
        0.07,
        1.6,
      );
    }
  }
  if (n === 3) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      box(
        Math.sin(a) * 2,
        3.8 + Math.cos(a) * 2,
        -8,
        0.16,
        0.47,
        0.15,
        gold,
      ).rotation.z = -a;
    }
    box(0, 0.85, 0, 0.11, 1.78, 0.12, milk, mechanism);
    box(0.53, 0, 0, 1.18, 0.17, 0.17, rose, mechanism);
    mechanism.position.set(0, 3.8, -8);
  }
  if (n === 5 || n === 9) {
    for (let i = 0; i < 13; i++) {
      const u = i / 12;
      box(
        n === 9 ? 3 - 3 * u : 3 + Math.sin(u * Math.PI) * 1.4,
        0.06,
        2 - 5 * u,
        0.9,
        0.08,
        0.4,
        ink,
        answer,
      );
      box(
        n === 9 ? 3 - 3 * u : 3 + Math.sin(u * Math.PI) * 1.4,
        0.12,
        2 - 5 * u,
        0.12,
        0.045,
        0.26,
        accent,
        answer,
      );
    }
    if (n === 5) part(mechanism, "cone", ink, -3, 1.12, 2, 0.94, 0.83);
  }
  if (n === 7) {
    for (const x of [-3, 0, 3]) {
      for (const sign of [-1, 1])
        box(x + sign, 1.3, -0.25, 0.19, 2.6, 0.3, stone);
      for (let i = 0; i < 11; i++) {
        const a = (Math.PI * i) / 10;
        box(
          x + Math.cos(a),
          2.6 + Math.sin(a),
          -0.25,
          0.32,
          0.28,
          0.29,
          gold,
        ).rotation.z = a;
      }
    }
  }
  if (n === 6 || n === 10) {
    for (const sign of [-1, 1])
      for (let i = 0; i < 6; i++) {
        const a = i * 0.47;
        box(
          sign * (1 + Math.sin(a)),
          1 + Math.cos(a),
          -2,
          0.31,
          0.61,
          0.23,
          sign === 1 ? gold : mint,
          sign === 1 ? answer : mechanism,
        ).rotation.z = sign * a;
      }
    for (const [i, q] of s.created.entries()) {
      const a = (i * 2 * Math.PI) / s.created.length;
      part(
        lights,
        "dot",
        q === "SQ06" ? mint : gold,
        Math.sin(a) * 1.5,
        Math.cos(a) * 1.5,
        0,
        0.28,
      );
    }
    lights.position.set(0, 3, -4);
  }
  const gate = halo(back, 0, 0.06, -9, 1.32, accent);
  if (n < 11) {
    for (let i = 0; i < 3; i++) {
      const x = i * 3 - 3,
        label = labels[n][i];
      if (!label) continue;
      part(fixed, "post", ink, x, 0.3, 2, 0.91, 0.6);
      part(fixed, "post", gold, x, 0.62, 2, 0.94, 0.08);
      part(fixed, "dot", accent, x, 0.91, 2, 0.42, 0.53, 0.42);
      halo(back, x, 0.055, 2, 0.89, accent);
      panels.push(plate(back, x, 1.58, 2, label, 1.5));
    }
    if (n === 0 || n === 7)
      for (let i = 0; i < 5; i++)
        box(n === 7 ? -3 : 0, 0.04, 1 - i * 0.28, 1.4, 0.05, 0.14, mint, veil);
  } else {
    for (let i = 0; i < (eligible ? 4 : 3); i++) {
      const x = [-4, -1.45, 1.45, 4][i];
      part(fixed, "post", ink, x, 0.48, -3, 1, 0.96);
      ring(back, x, 1.32, -3, 0.44, [gold, rose, milk, mint][i]);
      panels.push(
        plate(
          back,
          x,
          2,
          -3,
          ["Repair", "Shut down", "Transfer", "Tomorrow"][i],
          2,
        ),
      );
    }
    halo(back, 0, 0.05, 2, 1.34, mint);
  }
  const boss = n >= 7 && n <= 10;
  const wave = halo(back, 0, 0.08, -7, 1, rose);
  if (boss) {
    for (let j = 0; j < 13; j++) {
      const a = j * 0.48;
      box(
        Math.cos(a) * 2.3,
        6 + Math.sin(a) * 2,
        -9,
        0.68,
        1.3,
        0.84,
        j % 3 ? ink : stone,
        mask,
      ).rotation.z = a;
    }
    part(mask, "orb", ink, 0, 5.9, -9, 4.8, 4.45, 3.8);
    for (let i = 0; i < 7; i++) {
      const y = i * 0.63;
      box(
        0,
        y,
        -9,
        3 + i * 0.47,
        0.54,
        2,
        i % 2 ? stone : ink,
        mask,
      ).rotation.z = 0.07 * Math.sin(i);
    }
    for (const sign of [-1, 1]) {
      for (let i = 0; i < 6; i++)
        box(
          sign * (3.4 + i * 0.29),
          4 - i * 0.46,
          -8 + i * 0.57,
          1.1,
          0.71,
          1.05,
          i % 2 ? stone : ink,
          mask,
        ).rotation.z = sign * 0.32;
      for (let i = 0; i < 3; i++)
        part(
          mask,
          "dot",
          accent,
          sign * (0.68 + i * 0.23),
          6 + i * 0.13,
          -7.13,
          0.49,
          0.23,
          0.26,
          sign * 0.26,
        );
    }
  }
  const orbit = joint(root, 0, boss ? 3.3 : 3, -8);
  if (n >= 6) {
    for (let j = 0; j < 7; j++) {
      const a = (j * 2 * Math.PI) / 7;
      const shard = joint(orbit, Math.sin(a) * 3.1, Math.cos(a) * 3.1, 0);
      part(
        shard,
        "dot",
        [mint, rose, milk, gold, "#876afa", "#fb9569", "#73b9fa"][j],
        0,
        0,
        0,
        0.66,
        1.2,
        0.62,
        a,
      );
      ring(shard, 0, 0, 0, 0.8);
    }
    for (let j = 0; j < 4; j++)
      ring(
        core,
        0,
        3,
        -8 + j * 0.15,
        1.2 + j * 0.57,
        j % 2 ? accent : gold,
      ).rotation.y = 0.19 * j;
    part(core, "orb", mint, 0, 3, -8, 2.35);
  }
  if (n === 11) {
    const yuna = human(endB ? village : endC ? world : root, {
      ...defaults,
      style: "Bob",
      gender: "Girl",
      hair: "#181935",
      coat: "#aedfff",
    });
    yuna.root.position.set(endB ? -1 : -0.4, 0, endB ? 0 : endC ? 0 : -5);
    yuna.pack.visible = false;
    if (!endB && !endC) {
      const observer = human(root, { ...state().s, coat: ink });
      observer.root.position.set(2, 0, -5);
      part(observer.head, "round", milk, 0, 0, 0.33, 0.7, 0.66, 0.25);
    }
  }
  if (endB || endC) {
    const terrain = joint(world);
    box(0, -0.33, -8, 100, 0.5, 80, endB ? "#4286a9" : "#bf92bb", terrain);
    for (let i = 0; i < 14; i++) {
      const x = i * 4 - 26;
      part(
        terrain,
        "cone",
        i % 2 ? "#905779" : "#725884",
        x,
        1,
        -22 - Math.cos(i) * 5,
        18,
        10 + 7 * Math.cos(i),
        15,
      );
      if (endB) {
        for (const side of [-1, 1])
          box(
            x + side * 0.77,
            1.36,
            -6.46 - (i % 3),
            0.62,
            0.83,
            0.1,
            gold,
            village,
          );
        box(x, 0.7, -6.46 - (i % 3), 0.69, 1.4, 0.12, ink, village);
        box(x, 1, -8 - (i % 3), 3, 2.5, 3, milk, village);
        part(village, "roof", rose, x, 2.5, -8 - (i % 3), 3.8, 1.7, 3.8);
      }
    }
    for (let j = 0; j < 65; j++)
      box(
        12 * Math.sin(83 * j),
        -0.05,
        -4 - (j % 18),
        1 + Math.sin(j),
        0.025,
        0.075,
        j % 3 ? mint : gold,
        terrain,
      );
    for (let j = 0; j < 13; j++)
      box(
        0,
        -0.1,
        4 - j * 0.57,
        8,
        0.2,
        0.54,
        j % 2 ? "#a26459" : "#874e49",
        endB ? village : terrain,
      );
    part(terrain, "orb", gold, 2, 7, -18, 5);
    if (endC) {
      part(terrain, "orb", milk, -3, 6, -16, 2);
      for (let i = 0; i < 7; i++)
        part(terrain, "dot", mint, i - 3, 2 + Math.cos(i), -2, 0.35);
    } else
      for (let i = 0; i < 5; i++) {
        const friend = human(village, {
          ...defaults,
          coat: [rose, mint, ink, milk, gold][i],
        });
        friend.pack.visible = false;
        friend.root.position.set((i - 2) * 1.35, 0, -1.8);
        friend.root.rotation.y = Math.PI;
      }
    batch(terrain);
  }
  for (let i = 0; i < (low ? 24 : 96); i++)
    part(
      fixed,
      "dot",
      i % 2 ? gold : accent,
      Math.sin(i * 12) * 6,
      1 + (i % 11) * 0.73,
      Math.cos(i * 4) * 11,
      0.053,
    );
  for (const o of [fixed, span, veil, garden, mask, islands]) batch(o);
  root.position.x = 1200;
  return {
    dispose: () => releaseWater(root),
    update(
      clock: number,
      step: number,
      open: boolean,
      echo: boolean,
      drop: number,
      pulse: boolean,
      at: number,
      choice: number,
    ) {
      const t = slow ? 0 : scene ? at : clock;
      const beyond = endB || (endC && at >= 8);
      world.visible = beyond;
      fixed.visible = !beyond;
      back.visible = !beyond && !scene;
      village.visible = endB && at < 14;
      village.position.y = -Math.max(0, at - 9) * 1.25;
      title.visible = !scene && n !== 11;
      if (lift) lift.visible = p.z > 8.5 || Math.cos(g.yaw) < 0;
      gate.visible = open && n < 11;
      if (n === 1 || n === 8) {
        mechanism.position.y = water.position.y;
        answer.visible = step >= 1;
        answer.position.z = step === 1 ? 0 : step === 2 ? -0.8 : -5;
      }
      if (n === 2) {
        mechanism.rotation.y = step ? Math.PI : 0;
        answer.visible = step >= 2;
        lights.position.z = -2 + Math.sin(t * 2);
      }
      if (n === 3) mechanism.rotation.z = -drop * Math.PI * 2;
      if (n === 5 || n === 9) {
        mechanism.visible = step > 0;
        answer.visible = n === 9 || step > 0;
      }
      if (n === 6 || n === 10) {
        mechanism.visible = answer.visible = step > 0 && !open;
        mechanism.position.x = step > 1 ? 0.8 : 0;
        answer.position.x = step > 1 ? -0.8 : 0;
        lights.visible = n === 10 && step > 1;
        lights.rotation.z = t * 0.42;
      }
      wave.visible = boss && !scene;
      wave.scale.setScalar(slow ? 9 : 1 + (clock % 8) * 1.45);
      wave.material.opacity = pulse ? 1 : 0.24;
      light.color.set(pulse ? rose : accent);
      mask.position.y = 0.29 * Math.sin(t);
      mask.rotation.y = 0.075 * Math.sin(t * 0.64);
      orbit.rotation.z = t * 0.18;
      orbit.visible = !beyond;
      core.visible = !beyond && (!boss || (n === 10 && step > 1));
      core.rotation.y = 0.14 * Math.sin(t);
      garden.visible = n === 4 && step > 0;
      garden.position.x = open ? 3.65 : 0;
      garden.position.y = step === 1 ? -0.45 : 0;
      water.position.y = step === 1 ? -3 : -0.55;
      veil.visible = echo && !scene;
      span.visible =
        open ||
        (n === 0 && echo) ||
        n === 3 ||
        n === 1 ||
        n === 8 ||
        (n === 6 && step > 0);
      span.position.y = open
        ? 0
        : n === 3 || n === 8
          ? -drop * 4
          : n === 1
            ? -2.1
            : -0.18;
      if (n === 0) panels.forEach((m) => (m.visible = echo || open));
      if (n === 11)
        panels.forEach((m, i) => (m.position.y = choice === i ? 2.55 : 2));
    },
  };
}
