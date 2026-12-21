import * as T from "three";
import { joint, part, batch } from "./art";
import { plate, halo, releaseWater } from "./waterArt";
import { height } from "./layout";
import { g, p, state } from "./state";
import type { Frame } from "./campaign/timeline";
import type { Id } from "./campaign/ids";
const cream = "#fff1cb",
  gold = "#eeb650",
  blue = "#56dffa",
  rock = "#696584",
  grass = "#92c778",
  dark = "#243557",
  wood = "#98574a";
export function vane(o: T.Group, x: number, z: number, y = 0) {
  part(o, "post", wood, x, y + 0.88, z, 0.15, 1.76);
  const a = joint(o, x, y + 1.7, z);
  part(a, "post", gold, 0, 0, 0, 0.1, 1.7, 0.1, 0, 1.57);
  part(a, "cone", cream, 0, 0, -0.84, 0.48, 0.65, 0.48, 0, -1.57);
  part(a, "box", "#f86d50", 0, 0, 0.69, 0.12, 0.52, 0.51);
  return a;
}
function deer(o: T.Group) {
  const root = joint(o),
    body = joint(root, 0, 1.23, 0);
  part(body, "round", cream, 0, 0, 0, 0.72, 0.84, 1.66);
  part(body, "knit", cream, 0, 0.41, 0.69, 0.53, 1.18, 0.6, 0, 0.36);
  const head = joint(body, 0, 1, 0.92),
    tail = joint(body, 0, 0.16, -0.69);
  part(tail, "knit", cream, 0, 0.03, -0.26, 0.34, 0.7, 0.29, 0, -1.2);
  part(head, "round", cream, 0, 0, 0, 0.61, 0.66, 0.72);
  part(head, "knit", "#f3d5ae", 0, -0.1, 0.31, 0.38, 0.36, 0.55);
  part(head, "round", dark, 0, -0.05, 0.55, 0.23, 0.14, 0.12);
  part(head, "dot", blue, 0, 0.15, 0.32, 0.15, 0.25, 0.08);
  const legs: T.Group[] = [],
    ears: T.Mesh[] = [];
  for (const s of [-1, 1]) {
    const ear = part(
      head,
      "knit",
      cream,
      s * 0.39,
      0.21,
      0,
      0.24,
      0.64,
      0.13,
      -s * 0.96,
    );
    ears.push(ear);
    part(head, "round", dark, s * 0.246, 0.02, 0.2, 0.14, 0.19, 0.14);
    part(head, "orb", cream, s * 0.25, 0.058, 0.264, 0.045);
    for (let i = 0; i < 4; i++) {
      part(
        head,
        "knit",
        i === 0 ? gold : cream,
        s * (0.32 + 0.17 * i),
        0.42 + i * 0.31,
        0,
        0.105,
        0.52,
        0.1,
        -s * 0.5,
      );
      part(
        head,
        "cone",
        i % 2 ? blue : gold,
        s * (0.33 + 0.16 * i),
        0.62 + i * 0.32,
        0.08,
        0.125,
        0.59,
        0.13,
        s * 0.27,
        0.3,
      );
    }
    for (const k of [-1, 1]) {
      const leg = joint(body, s * 0.21, -0.07, k * 0.54);
      legs.push(leg);
      part(leg, "knit", cream, 0, -0.25, 0, 0.24, 0.73, 0.3, 0, 0.19 * k);
      part(
        leg,
        "post",
        cream,
        0,
        -0.81,
        -0.025 * k,
        0.1,
        0.61,
        0.13,
        0,
        -0.12 * k,
      );
      part(leg, "post", dark, 0, -1.09, 0.03, 0.137, 0.15, 0.2);
      part(leg, "post", gold, 0, -0.94, 0, 0.14, 0.11);
    }
    for (let i = 0; i < 7; i++) {
      const wing = part(
        body,
        "knit",
        i % 2 ? blue : "#e1f8ff",
        s * (0.38 + i * 0.058),
        0.14 + i * 0.09,
        0.39 - i * 0.12,
        0.16,
        1.02,
        0.24,
        -s * 0.52,
        -1.35 + i * 0.12,
      );
      wing.material = wing.material.clone();
      wing.material.transparent = true;
      wing.material.opacity = 0.78;
      part(body, "orb", blue, s * 0.316, -0.04, 0.3 - i * 0.11, 0.1);
    }
  }
  return {
    root,
    move(t: number, walk: boolean) {
      body.position.y = 1.23 + 0.031 * Math.sin(t * 3);
      head.rotation.y = 0.35 * Math.sin(t * 1.42);
      head.rotation.x = 0.13 * Math.cos(t);
      tail.rotation.y = 0.32 * Math.sin(t * 4);
      ears.forEach((a, i) => (a.rotation.x = 0.27 * Math.sin(i + t * 3)));
      legs.forEach(
        (a, i) =>
          (a.rotation.x = walk
            ? 0.49 * Math.sin(t * 6 + (i === 1 || i === 2 ? Math.PI : 0))
            : 0),
      );
    },
    dispose() {
      body.children.forEach((m) => {
        if (m instanceof T.Mesh && m.material.transparent) m.material.dispose();
      });
    },
  };
}
export function hill(o: T.Group) {
  const root = joint(o),
    land = new T.Group(),
    mill = joint(root, -105, 0, -81);
  const vanes = [-4, 0, 4].map((x) => vane(mill, x, 0));
  const gears = [0, 1].map((i) => {
    const a = joint(mill, i * 0.78 - 0.39, 1.13, 3);
    part(a, "post", gold, 0, 0, 0, 0.77, 0.21, 0.77, 0, 1.57);
    for (let j = 0; j < 6; j++)
      part(a, "box", wood, 0, 0, 0, 0.113, 0.95, 0.18, j * 0.524);
    part(a, "post", blue, 0, 0, 0.12, 0.31, 0.14, 0.31, 0, 1.57);
    return a;
  });
  part(mill, "box", wood, 0, 0.45, 3, 2, 0.84, 1);
  part(mill, "post", wood, -4, 0.55, 3, 0.72, 1.1);
  const brake = part(mill, "knit", "#ce3b39", -4, 1.32, 3, 0.24, 1.18, 0.21);
  plate(mill, -4, 2.35, 3, "Brake", 1.62);
  plate(mill, 0, 2, 3, "Gears", 1.6);
  plate(mill, 4, 1, 3, "Reset", 1.54);
  plate(mill, 0, 3, 0, "Wind · East →", 2.6);
  const ribbons = [-4, 0, 4].map((x) =>
    part(mill, "box", "#fd7355", x + 0.8, 2.3, 0, 1.6, 0.18, 0.06),
  );
  for (let i = 0; i < 34; i++) {
    const z = -120 - i * 1.1,
      x = 151 + 5 * Math.sin(i * 0.19),
      y = height(x, z);
    part(
      land,
      "box",
      i % 2 ? rock : "#a39f91",
      x,
      y + 0.025,
      z,
      3.5,
      0.13,
      1.12,
      0,
      0.25,
    );
    if (i % 2 === 0)
      for (const s of [-1, 1]) {
        part(
          land,
          "post",
          wood,
          x + 2 * s,
          height(x + 2 * s, z) + 0.44,
          z,
          0.15,
          0.91,
        );
        if (i % 6 === 0) {
          const k = x + 6 * s;
          part(land, "post", wood, k, y + 1, z, 0.5, 4);
          for (let j = 0; j < 3; j++)
            part(land, "cone", "#35755c", k, y + 2 + j, z, 3.5 - j * 0.63, 3);
        }
      }
  }
  for (const z of [-132, -146])
    part(land, "box", wood, 145, height(145, z), z, 5, 0.3, 4);
  for (let i = 0; i < 9; i++)
    part(
      land,
      "knit",
      i % 2 ? blue : cream,
      161 + i * 0.42,
      11,
      -144,
      0.68,
      24,
      0.7,
      0,
      0.41,
    );
  batch(land);
  root.add(land);
  const beacon = vane(root, 148, -158, height(148, -158));
  const glider = joint(root);
  for (const s of [-1, 1])
    for (let j = 0; j < 4; j++)
      part(
        glider,
        "knit",
        j % 2 ? cream : blue,
        s * (1 + j * 0.17),
        0.12,
        -j * 0.2,
        0.26,
        2.4,
        0.41,
        -s * 1.32,
      );
  const leaves = joint(root, 145, height(145, -146) + 0.3, -146);
  for (let i = 0; i < 12; i++)
    part(
      leaves,
      "dot",
      i % 2 ? gold : wood,
      Math.cos(i),
      0.13,
      Math.sin(i),
      0.69,
      0.21,
      0.38,
    );
  const winds = joint(root);
  for (let i = 0; i < 6; i++)
    halo(winds, 151, 20 + i * 5, -162 - i * 5, 3).rotation.x = -0.7;
  return {
    root,
    leaves,
    glider,
    beacon,
    vanes,
    gears,
    brake,
    ribbons,
    winds,
    dispose: () => releaseWater(root),
  };
}
export function islands(o: T.Group) {
  const root = joint(o),
    fixed = new T.Group(),
    low = state().s.quality === "Low";
  const stag = deer(root);
  const clouds = joint(root);
  for (let i = 0; i < 65; i++) {
    const x = Math.sin(i * 13) * 56,
      z = 65 - i * 2.2;
    part(
      fixed,
      "cone",
      i % 2 ? "#959abe" : "#938db2",
      Math.sign(x) * (26 + Math.abs(x)),
      -17,
      z,
      35,
      34 + (i % 5) * 6,
    );
    part(clouds, "orb", cream, x, -10 + Math.sin(i) * 4, z, 20, 5, 12);
    part(fixed, "dot", rock, Math.cos(i) * 18, -5, z, 2 + (i % 3));
  }
  for (const [z, r] of [
    [60, 7],
    [38, 7],
    [18, 7],
    [5, 5],
    [-10, 5],
    [-25, 5],
    [-33, 4],
    [-54, 6],
    [-63, 8],
  ]) {
    part(fixed, "cone", rock, 0, -6.35, z, r * 2, 12, r * 2, Math.PI);
    part(fixed, "post", grass, 0, -0.28, z, r * 2, 0.55);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4,
        x = Math.sin(a) * (r - 0.55),
        w = z + Math.cos(a) * (r - 0.55);
      if (Math.abs(x) < 2) continue;
      part(fixed, "cone", "#599951", x, 0.32, w, 0.37, 0.72);
      part(fixed, "orb", i % 2 ? "#ffb292" : cream, x, 0.7, w, 0.32);
      part(fixed, "dot", rock, x, -1.8, w, 2, 3.6, 2);
    }
    if (z > 0)
      for (const s of [-1, 1]) {
        part(fixed, "post", "#dad0b7", s * (r - 2), 1.65, z, 0.83, 3.3);
        part(fixed, "box", gold, s * (r - 2), 3.34, z, 1.2, 0.37, 1.2);
        part(fixed, "knit", blue, s * r, -5, z, 1.25, 11, 0.84);
      }
  }
  for (const [z, l] of [
    [60, "Wind Garden"],
    [38, "The Broken Path"],
    [18, "Singing Summit"],
  ] as const)
    plate(root, 3, 2.6, z, l, 3);
  const a = vane(root, 0, 58),
    pair = [-3, 3].map((x) => vane(root, x, 5)),
    last = vane(root, -2, -27);
  const paths = [49, 28, 11, -3, -19].map((z) => {
    const b = joint(root, 0, 0, z);
    for (let j = -6; j <= 6; j++)
      part(b, "box", z === 28 ? blue : "#ebcb88", 0, -0.16, j, 3.3, 0.31, 0.93);
    return b;
  });
  const stones = [-14, -16, -18].map((z, i) =>
    [-1.25, 1.25].map((x) =>
      part(root, "post", cream, x, -0.18, z, 2.78, 0.35),
    ),
  );
  const chimes = [-3, 0, 3].map((x, i) => {
    part(fixed, "post", wood, x, 1.44, 17, 0.16, 2.9);
    part(fixed, "post", gold, x, 2, 17, 0.55, 2 - i * 0.5);
    plate(root, x, 3.38, 17, ["Long", "Middle", "Short"][i], 1.74);
    return halo(root, x, 0.06, 17, 0.95);
  });
  const hoof = halo(root, 0, 0.06, 14, 0.62);
  part(fixed, "cone", gold, 2, 1, -29, 1.25, 1.4);
  for (const k of [-1, 1])
    part(fixed, "post", gold, k * 1.9, 1.8, -33, 0.16, 3.6);
  plate(root, 0, 3.68, -33, "G · Wind Whisper", 3.4);
  const ring = halo(root, 0, 1.3, -40, 2.22, gold);
  ring.rotation.x = 0;
  const drafts = Array.from({ length: 6 }, () => halo(root, 0, 0, -45, 2.3));
  const wing = joint(root);
  for (const s of [-1, 1])
    for (let j = 0; j < 5; j++)
      part(
        wing,
        "knit",
        j % 2 ? cream : blue,
        s * (1 + j * 0.17),
        0.12,
        j * 0.2,
        0.26,
        2.4,
        0.41,
        -s * 1.32,
      );
  const stream = joint(root);
  for (let i = 0; i < (low ? 32 : 80); i++)
    part(
      stream,
      "dot",
      i % 3 ? cream : gold,
      Math.sin(i * 31) * 1.4,
      1 + Math.sin(i),
      64 - i * 1.5,
      0.105,
      0.08,
      0.51,
    );
  const hall = joint(root, 0, 0, -63),
    roof = joint(hall, 0, 6, 0);
  part(hall, "post", dark, 0, -0.095, 0, 15, 0.23);
  for (let j = 0; j < 24; j++) {
    const u = (j * Math.PI) / 12,
      x = 7 * Math.sin(u),
      z = 7 * Math.cos(u);
    if (z < 6.2) {
      const panel = part(
        hall,
        "box",
        j % 2 ? "#323563" : dark,
        x,
        2.75,
        z,
        1.94,
        5.56,
        0.25,
      );
      panel.rotation.y = u;
      part(hall, "post", gold, x, 2.7, z, 0.13, 5.6);
      for (let k = 0; k < 4; k++)
        part(
          hall,
          "orb",
          cream,
          x * 0.95,
          2 + Math.sin(j + k) * 1.5,
          z * 0.95,
          0.1,
        );
    }
    if (j > 2)
      part(
        roof,
        "box",
        dark,
        x * 0.55,
        1,
        z * 0.55,
        1.94,
        0.3,
        8,
        0,
        -0.39,
      ).rotation.order = "YXZ";
  }
  roof.children.forEach((m, i) => (m.rotation.y = ((i + 3) * Math.PI) / 12));
  for (let i = 0; i < 3; i++)
    part(
      hall,
      "post",
      i % 2 ? gold : wood,
      0,
      0.32 + i * 0.35,
      0,
      3.9 - i * 0.12,
      0.35,
    );
  for (let i = 0; i < 18; i++) {
    const x = Math.cos(i * 11) * 1.35,
      z = Math.sin(i * 11) * 1.35;
    part(hall, "box", cream, x, 1.33, z, 0.28, 0.32, 0.29);
    part(hall, "gable", wood, x, 1.49, z, 0.33, 0.19, 0.34);
  }
  part(hall, "box", blue, 0, 1.202, 0, 0.21, 0.04, 3.35);
  for (let i = -2; i <= 2; i++) {
    part(hall, "box", cream, 0, 1.21, i * 0.55, 2.3, 0.035, 0.09);
    part(hall, "post", gold, 1, 1.38, i * 0.4, 0.11, 0.37);
    part(hall, "cone", grass, 1, 1.65, i * 0.4, 0.28, 0.46);
  }
  for (const s of [-1, 1]) {
    part(hall, "box", gold, s * 4, 0.43, 0.63, 2.18, 0.07, 0.07);
    for (const k of [-1, 1])
      part(hall, "post", gold, s * 4 + k, 0.6, 0.59, 0.105, 1.18);
    for (let i = 0; i < 5; i++)
      part(hall, "box", cream, s * 4 + 0.24 * i, 1.1, -0.45, 0.19, 0.05, 0.41);
  }
  const dolls = [gold, blue].map((c) => {
    const a = joint(hall);
    part(a, "knit", c, 0, 0.14, 0, 0.16, 0.29, 0.16);
    part(a, "round", cream, 0, 0.34, 0, 0.15);
    return a;
  });
  part(roof, "round", dark, 0, 1.1, 0, 14.5, 4.8, 14.5);
  const scope = joint(hall, 0, 2, -3);
  part(scope, "post", gold, 0, 0, 0, 1.77, 2, 1.77, 0, 1.57);
  part(hall, "post", wood, 0, 1, -3, 0.33, 2);
  part(scope, "post", dark, 0, 0, 1, 1.61, 0.07, 1.61, 0, 1.57);
  const mask = joint(scope, 0, 0, 1.08);
  part(mask, "knit", "#151735", 0, -0.17, 0, 0.64, 1, 0.33);
  part(mask, "orb", cream, 0, 0.19, 0.13, 0.42, 0.56, 0.22);
  for (const s of [-1, 1]) {
    part(mask, "orb", dark, s * 0.091, 0.24, 0.25, 0.11, 0.05, 0.05);
    part(hall, "box", wood, s * 4, 0.53, 0, 2.3, 1, 1.2);
    for (let i = 0; i < 6; i++)
      part(
        hall,
        "dot",
        i % 2 ? blue : gold,
        s * 4 + Math.cos(i),
        1.28,
        Math.sin(i) * 0.36,
        0.34,
        0.69,
        0.29,
      );
    const face = halo(hall, s * 3.3, 3, -5.3, 1, gold);
    face.rotation.x = 0;
    part(hall, "box", cream, s * 3.3, 3.35, -5.23, 0.08, 0.72, 0.1);
    part(hall, "box", gold, s * 3.55, 3, -5.23, 0.62, 0.08, 0.1);
  }
  const lamp = new T.PointLight("#ffd08a", 48, 10);
  lamp.position.y = 4;
  hall.add(lamp);
  batch(fixed);
  root.add(fixed);
  batch(clouds);
  root.position.x = 800;
  return {
    dispose() {
      stag.dispose();
      releaseWater(root);
    },
    update(
      t: number,
      f: Frame | undefined,
      has: (id: Id<"clues">) => boolean,
      echo: boolean,
      angle: number,
      turned: boolean[],
      beat: number,
      gliding: boolean,
      met: boolean,
    ) {
      clouds.position.x = Math.sin(t * 0.08) * 4;
      a.rotation.y = (-angle * Math.PI) / 2;
      pair.forEach(
        (a, i) => (a.rotation.y = turned[i] || has("breath") ? 0 : 1.57),
      );
      last.rotation.y = turned[2] ? 0 : 1.57;
      paths.forEach((b, i) => {
        b.visible =
          i === 2
            ? met
            : has(
                (
                  [
                    "gardenWind",
                    "skyBridge",
                    "gardenWind",
                    "breath",
                    "skyLift",
                  ] as const
                )[i],
              ) ||
              (i === 1 && echo);
        b.position.y = i === 1 && !has("skyBridge") ? -0.8 : 0;
      });
      stones.forEach((row, i) =>
        row.forEach((m, k) => {
          const real = k === i % 2;
          m.visible = !echo || real;
          m.position.y = real ? -0.18 : Math.sin(t * 2 + i) * 0.4 - 0.25;
        }),
      );
      chimes.forEach((m, i) => (m.visible = tuneOrder.indexOf(i) < beat));
      stream.visible = p.z > -53;
      stream.position.z = -((t * 4) % 1.5);
      drafts.forEach((m, i) => {
        m.position.y = (t * 2 + i) % 6;
        m.visible = has("draft");
      });
      wing.visible = gliding;
      wing.position.set(p.x - 800, p.y + 1.65, p.z);
      wing.rotation.y = g.face + Math.PI;
      const show = f?.scene === "S05",
        u = show ? f.time : 16,
        j = T.MathUtils.smoothstep(u, 7, 11);
      stag.root.visible = (show && u > 1.8) || met;
      stag.root.position.set(
        -3 + 3 * T.MathUtils.smoothstep(u, 2, 5),
        0.01 + Math.sin(j * Math.PI) * 2.3,
        8 - 3 * j,
      );
      stag.root.rotation.y = u < 5 ? 1.4 : Math.sin(u) * 0.15;
      stag.move(t, u < 5 || (u > 7 && u < 11));
      hoof.scale.setScalar(0.65 + 0.16 * Math.sin(t * 4));
      const film = f?.scene === "S05b";
      scope.rotation.y = film ? 0 : Math.sin(t * 0.3) * 0.54;
      roof.rotation.y = t * 0.08;
      mask.visible = film && f.time > 12.5 && f.time < 15.6;
      dolls[0].position.set((p.x - 800) * 0.16, 1.24, (p.z + 63) * 0.16);
      dolls.forEach((a) => a.scale.setScalar(1.35));
      dolls[1].position.lerp(dolls[0].position, 0.06);
      dolls[1].position.x -= 0.021;
      dolls[1].visible =
        echo && (film ? f.time < 9 : Math.hypot(p.x - 800, p.z + 63) > 2);
    },
  };
}
const tuneOrder = [0, 2, 1];
