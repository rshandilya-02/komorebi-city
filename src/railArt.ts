import * as T from "three";
import { batch, part, joint } from "./art";
import { human } from "./actors";
import { defaults, state, g, p } from "./state";
import { campaign } from "./campaign/controller";
import { cases, worlds, variant, shadows } from "./campaign/passenger";
import { rollingStock } from "./train";
import { halo, plate, ghost, releaseWater } from "./waterArt";
import type { Frame } from "./campaign/timeline";
const gold = "#edba68",
  night = "#202043",
  pearl = "#fff4df",
  mint = "#70ffeb",
  oak = "#804339",
  blue = "#4161ad",
  violet = "#af80ef",
  pink = "#ff9a9f",
  tau = 2 * Math.PI;
function serpent(root: T.Group, low: boolean) {
  const coil = joint(root);
  const count = low ? 36 : 62;
  const scales = Array.from({ length: count }, (_, i) => {
    const s = joint(coil),
      size = 0.95 - (0.65 * i) / count;
    const bead = part(s, "round", pearl, 0, 0, 0, size);
    const mat = new T.MeshBasicMaterial({
      color: i % 5 === 0 ? "#f9edc4" : "#cbe9ff",
      transparent: true,
      opacity: 0.77,
      depthWrite: false,
    });
    Object.assign(bead, { material: mat });
    part(
      s,
      "dot",
      i % 4 ? violet : gold,
      0,
      size * 0.42,
      0,
      size * 0.47,
      size * 0.34,
      size * 0.49,
    );
    const fin =
      i % 3 === 0
        ? part(s, "knit", i % 2 ? blue : mint, 0, 0.23, -0.23, 0.18, 0.13, 1.36)
        : undefined;
    return { s, fin };
  });
  const face = joint(coil);
  part(face, "round", pearl, 0, 0, 0, 1.42, 1.18, 1.35);
  part(face, "knit", "#bae4ff", 0, -0.11, 0.56, 0.98, 0.68, 1.04);
  part(face, "dot", gold, 0, 0.44, 0.45, 0.26, 0.47, 0.19);
  for (const s of [-1, 1]) {
    part(
      face,
      "knit",
      gold,
      s * 0.41,
      0.65,
      -0.24,
      0.13,
      1.2,
      0.16,
      -s * 0.38,
      -0.43,
    );
    part(face, "round", blue, s * 0.43, 0.07, 0.49, 0.26, 0.31, 0.14);
    part(face, "round", mint, s * 0.43, 0.08, 0.56, 0.17, 0.2, 0.1);
    for (let j = 0; j < 4; j++)
      part(
        face,
        "knit",
        j % 2 ? blue : violet,
        s * 0.75,
        0.26 - j * 0.16,
        -0.12,
        0.22,
        1.12,
        0.19,
        -s * (0.94 + j * 0.29),
      );
  }
  return (t: number, progress: number) => {
    const sway = 0.23 * Math.sin(t);
    face.position.set(sway, 2.58 + 0.15 * Math.cos(t), -6);
    face.rotation.y = 0.27 * Math.sin(t * 0.6);
    for (let i = 0; i < count; i++) {
      const { s, fin } = scales[i],
        u = i / count,
        a = u * 9.8,
        r = 4.5 + u * 1.8;
      s.position.set(
        r * Math.sin(a) + sway,
        2.42 + u * 2 + Math.sin(2 * a + t) * (0.16 + u),
        -1.5 - r * Math.cos(a),
      );
      s.rotation.y = -a;
      if (fin) fin.rotation.x = 0.46 * Math.sin(t * 2 + i);
    }
    coil.position.y = (1 - progress) * 7;
  };
}
function wolf(parent: T.Group) {
  const a = joint(parent);
  part(a, "knit", night, 0, 0.8, 0, 0.88, 0.98, 1.66);
  part(a, "orb", night, 0, 1.46, 0.61, 1.03, 0.95, 0.97);
  part(a, "orb", blue, 0, 1.28, 1, 0.55, 0.47, 0.54);
  part(a, "dot", mint, 0, 1, 0.79, 0.45, 0.62, 0.22);
  for (const s of [-1, 1]) {
    part(a, "cone", night, s * 0.34, 1.93, 0.48, 0.48, 0.84, 0.36, -s * 0.21);
    part(a, "dot", mint, s * 0.23, 1.51, 1.02, 0.16, 0.09, 0.13);
    for (const z of [-0.48, 0.48])
      part(a, "knit", night, s * 0.29, 0.43, z, 0.27, 0.91, 0.33);
  }
  part(a, "knit", night, 0, 1, -0.97, 0.42, 1.4, 0.48, 0, -1.2);
  return a;
}
export function railArt(parent: T.Group, id: string) {
  const root = new T.Group(),
    fixed = joint(root),
    signs = joint(root),
    n = Number(id),
    out = !Number.isFinite(n),
    station = id === "station",
    low = state().s.quality === "Low",
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const tint =
    [pink, "#9ddac9", "#72cdea", violet, "#bac9ff", "#ffe69d"][n] ??
    (n < 0 ? violet : mint);
  const sign = (x: number, z: number, text: string, y = 1.9, w = 2.15) =>
    plate(signs, x, y, z, text, w);
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c = gold,
    o = fixed,
  ) => part(o, "box", c, x, y, z, w, h, d);
  function door(x: number, z: number, o = fixed) {
    for (const s of [-1, 1]) {
      box(x + s, 1.55, z, 0.16, 3.1, 0.28, gold, o);
      box(x + s, 1.52, z, 0.09, 2.7, 0.32, night, o);
    }
    box(x, 3.1, z, 2.26, 0.18, 0.35, gold, o);
    part(o, "dot", mint, x, 3.44, z, 0.44, 0.57, 0.42);
  }
  function terminal(x: number, z: number, name: string) {
    part(fixed, "post", night, x, 0.45, z, 0.72, 0.9);
    part(fixed, "post", gold, x, 0.87, z, 0.79, 0.08);
    part(fixed, "dot", tint, x, 1.22, z, 0.47, 0.72, 0.47);
    sign(x, z, name);
    halo(root, x, 0.055, z, 0.81, tint);
  }
  function house(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    s: number,
    col: string,
  ) {
    const h = joint(parent, x, y, z);
    h.scale.setScalar(s);
    box(0, 1.44, 0, 4, 2.88, 2.28, col, h);
    part(h, "roof", night, 0, 3.4, 0, 5.2, 1.3, 3.8);
    box(0, 1, 1.16, 0.88, 2, 0.1, oak, h);
    for (const i of [-1, 1]) {
      box(i * 1.22, 1.5, 1.19, 1, 0.9, 0.08, gold, h);
      box(i * 1.22, 1.5, 1.26, 0.06, 1, 0.08, oak, h);
      box(i * 1.22, 1.5, 1.26, 1, 0.06, 0.08, oak, h);
    }
    return h;
  }
  const bench = joint(root),
    scene = joint(root),
    stock = joint(root),
    fog = joint(root),
    arch = joint(root),
    path = joint(root),
    changing = joint(root);
  const yuna = human(root, {
    ...defaults,
    style: "Bob",
    gender: "Girl",
    hair: "#181935",
    coat: "#aedfff",
    bag: "#e5ecff",
  });
  yuna.pack.visible = false;
  part(yuna.head, "dot", mint, -0.21, 0.11, 0.29, 0.13, 0.21, 0.12);
  const observer = human(root, { ...state().s, coat: "#222744", bag: night });
  observer.pack.visible = false;
  const visor = joint(observer.head, 0, -0.01, 0.33);
  part(visor, "round", pearl, 0, 0, 0, 0.72, 0.71, 0.24);
  for (const s of [-1, 1])
    part(visor, "knit", night, s * 0.14, 0, 0.12, 0.16, 0.06, 0.04);
  const markers: T.Sprite[] = [],
    beacons: ReturnType<typeof halo>[] = [],
    hoods: T.Group[] = [];
  const hand = joint(root),
    trainClock = (x: number, y: number, z: number) => {
      part(fixed, "post", gold, x, y, z, 1.42, 0.15, 1.42, 0, Math.PI / 2);
      part(
        fixed,
        "post",
        pearl,
        x,
        y,
        z + 0.04,
        1.26,
        0.16,
        1.26,
        0,
        Math.PI / 2,
      );
      for (let j = 0; j < 12; j++)
        box(
          x + 0.53 * Math.sin((j * tau) / 12),
          y + 0.53 * Math.cos((j * tau) / 12),
          z + 0.14,
          0.056,
          0.083,
          0.04,
          night,
        );
      box(x - 0.04, y + 0.15, z + 0.15, 0.065, 0.35, 0.04, night);
      hand.position.set(x, y, z + 0.17);
      box(0, 0.24, 0, 0.044, 0.48, 0.04, night, hand);
    };
  let sora: T.Group | undefined;
  const moving: ReturnType<typeof ghost>[] = [];
  const chips = joint(root),
    spirits: T.Group[] = [];
  const eira = n === 6 || n === 8 ? serpent(root, low) : undefined;
  if (station) {
    trainClock(188.6, 2.5, 89);
    const platformLight = new T.PointLight("#ffe0a2", 42, 12);
    platformLight.position.set(186, 3.6, 90);
    scene.add(platformLight);
    part(fixed, "post", oak, 188.6, 1.16, 89, 0.14, 2.3);
    for (let i = -1; i <= 1; i += 2)
      box(192, 0.045, 85 + i * 0.86, 37, 0.05, 0.085, mint, scene);
    for (let i = 0; i < 9; i++) {
      const x = 171 + i * 2.6;
      part(fixed, "post", night, x, 1.35, 87, 0.09, 2.7);
      part(fixed, "knit", gold, x, 2.71, 87, 0.43, 0.66, 0.43);
      part(fixed, "roof", night, x, 3.1, 87, 0.7, 0.22, 0.7);
    }
    for (const [x, z, name] of [
      [173, 89, "Footprints"],
      [179, 95, "Glass"],
      [185, 94, "Ticket"],
    ] as const) {
      markers.push(sign(x, z, name, 1.13, 1.78));
      beacons.push(halo(root, x, 0.12, z, 0.77, violet));
      part(fixed, "dot", night, x, 0.24, z, 0.54, 0.42, 0.32);
    }
    rollingStock(stock);
    for (let i = 0; i < 18; i++) {
      const puff = part(
        fog,
        "orb",
        mint,
        171 + i * 1.9,
        0.39,
        86 + (i % 3),
        5,
        0.85,
        3,
      );
      Object.assign(puff, {
        material: new T.MeshBasicMaterial({
          color: "#cddfff",
          transparent: true,
          opacity: 0.11,
          depthWrite: false,
        }),
      });
    }
    sign(187, 90, "Platform 00", 2.9, 2.4);
  } else if (out) {
    for (let j = 0; j < 7; j++) {
      const a = (j - 3) * 0.63,
        x = Math.sin(a) * 3.1,
        z = Math.cos(a) * 3.1;
      const o = joint(root, x, 0.53, z);
      spirits.push(o);
      part(
        o,
        "dot",
        [gold, mint, pearl, blue, violet, night, pink][j],
        0,
        0,
        0,
        0.46,
        0.72,
        0.42,
      );
      halo(o, 0, 0, 0, 0.44, gold).rotation.x = 0;
    }
    for (let j = 0; j < 15; j++) {
      const a = (Math.PI * j) / 14;
      const tile = box(
        1.12 * Math.cos(a),
        0.45 + 1.1 * Math.sin(a),
        2.94,
        0.25,
        0.25,
        0.32,
        j % 2 ? gold : "#8a7979",
        arch,
      );
      tile.rotation.z = a;
    }
    for (const s of [-1, 1])
      box(s * 1.12, 0.25, 2.94, 0.28, 0.5, 0.33, gold, arch);
    part(path, "post", night, 0, 0.42, 2.9, 2.12, 0.1, 2.12, 0, Math.PI / 2);
    for (let i = 0; i < 17; i++) {
      const a = i * 0.34;
      box(
        0.6 * Math.sin(a),
        0.8 - i * 0.046,
        2.9 + 0.6 * Math.cos(a),
        0.84,
        0.065,
        0.26,
        i % 2 ? blue : gold,
        path,
      ).rotation.y = a - Math.PI / 2;
    }
    for (let j = 0; j < 3; j++) {
      const ring = halo(path, 0, 0.49, 3.04, 0.88 - j * 0.21, mint);
      ring.rotation.x = 0;
      ring.material.opacity = 0.33;
    }
  } else {
    const sky = new T.Mesh(
      new T.SphereGeometry(50, 32, 16),
      new T.MeshBasicMaterial({
        side: T.BackSide,
        color:
          n < 0
            ? "#171629"
            : ([
                "#f4a890",
                "#37627a",
                "#304065",
                "#33214f",
                "#293759",
                "#f5bf84",
              ][n] ?? "#15133b"),
        fog: false,
      }),
    );
    root.add(sky);
    const lamp = new T.PointLight(tint, 20, 20);
    lamp.position.set(0, 4, -3);
    root.add(lamp, new T.HemisphereLight(pearl, tint, 1.16));
    for (let i = 0; i < (low ? 56 : 148); i++) {
      const r = 8 + (i % 20),
        a = i * 2.4;
      part(
        fixed,
        "dot",
        i % 4 ? pearl : tint,
        Math.cos(a) * r,
        (i % 24) - 10,
        Math.sin(a) * r,
        0.09 + (i % 4) * 0.045,
      );
    }
    for (let i = 0; i < 19; i++) {
      const x = Math.cos(i * 2.4) * (9 + (i % 15)),
        z = Math.sin(i * 2.4) * (9 + (i % 13));
      if (n >= 6)
        house(
          scene,
          x,
          2 + (i % 8),
          z,
          0.64,
          [mint, pink, pearl][i % 3],
        ).rotation.z = Math.sin(i) * 0.45;
      else
        part(scene, "cone", i % 2 ? blue : violet, x, -2, z, 8, 9 + (i % 5), 9);
    }
    for (let i = 0; i < 22; i++) {
      const o = joint(
        chips,
        Math.sin(i) * 5.6,
        1 + (i % 5),
        Math.cos(i * 2) * 10,
      );
      box(0, 0, 0, 0.34, 0.46, 0.024, pearl, o);
      box(0, 0.03, 0.016, 0.28, 0.31, 0.02, tint, o);
      o.rotation.z = i * 0.56;
    }
    const gap = [2, 6, 7, 9].includes(n);
    for (let j = -24; j <= 24; j++) {
      const z = j * 0.5;
      if (gap && z < -2 && z > -6) continue;
      box(
        0,
        -0.13,
        z,
        n >= 6 ? 7 : 13,
        0.24,
        0.493,
        n < 0 ? (j % 2 ? night : "#383657") : j % 2 ? "#653735" : "#754439",
      );
      if (n >= 6)
        for (const side of [-1, 1])
          box(side * 4.95, -0.18, z, 2.9, 0.28, 0.48, night);
      for (const s of [-1, 1]) box(s * 1.34, 0.013, z, 0.055, 0.023, 0.5, gold);
    }
    if (n >= 0)
      for (const s of [-1, 1]) {
        for (let j = -12; j <= 12; j += 3) {
          box(s * 6.65, 2, j, 0.26, 4.4, 0.18, gold);
          box(s * 6.64, 0.57, j, 0.37, 1.12, 3, night);
          box(s * 6.64, 4.24, j, 0.37, 0.42, 3, night);
          box(s * 6.64, 1.14, j, 0.42, 0.084, 3, gold);
          if (n < 6) {
            const h = house(fixed, s * 10, 0, j, 0.72, n === 1 ? blue : tint);
            h.rotation.y = (-s * Math.PI) / 2;
            if (n === 3) h.rotation.z = j * 0.042;
          }
          if (j % 6 === 0) {
            box(s * 5.6, 0.43, j, 1.25, 0.79, 2.3, "#236664");
            box(s * 6.04, 1.04, j, 0.31, 1.32, 2.32, "#348474");
          }
        }
        for (const y of [3.96, 4.26]) box(s * 5.92, y, 0, 1.36, 0.09, 25, gold);
      }
    halo(root, 0, 0.045, 10, 1.14, gold);
    sign(0, 10, "East Station", 0.83, 2);
    if (n < 10) sign(4, 8, "Reset", 1.22, 1.2);
    if (n === -2) {
      sora = wolf(root);
      for (let i = 0; i < 14; i++) {
        const side = i % 2 ? 1 : -1;
        house(fixed, side * 7, 0, -12 + 2 * i, 1.23, blue).rotation.y =
          (-side * Math.PI) / 2;
      }
      for (const [x, z, l] of [
        [-3, 5, "Wall"],
        [3, 3, "Tracks"],
        [0, 0, "Hood"],
      ] as const) {
        const a = joint(root, x, 0, z);
        hoods.push(a);
        part(a, "post", night, 0, 1.28, 0, 0.16, 2.6);
        part(a, "orb", gold, 0, 2.6, 0, 0.48);
        part(a, "cone", blue, 0, 2.98, 0, 0.97, 0.58);
        const ray = part(
          a,
          "cone",
          pearl,
          0,
          1.25,
          0.38,
          2.2,
          2.55,
          2.2,
          0,
          -0.3,
        );
        Object.assign(ray, {
          material: new T.MeshBasicMaterial({
            color: gold,
            transparent: true,
            opacity: 0.21,
            depthWrite: false,
          }),
        });
        sign(x, z, l, 3.64, 1.5);
      }
      for (const [x, z] of [
        [0, 0],
        [-3, -4],
        [0, -8],
      ]) {
        part(fixed, "post", "#110d24", x, 0.015, z, 2.58, 0.045);
        halo(root, x, 0.05, z, 1.22, violet);
      }
      sign(0, -8, "Return lamp");
    } else if (n === -1) {
      for (let i = 0; i < 327; i++) {
        const x = i % 2 ? 5.77 : -5.77;
        box(
          x,
          Math.floor(i / 48) * 0.57 + 0.38,
          (i % 48) * 0.49 - 11.6,
          0.36,
          0.48,
          0.38,
          i % 7 ? oak : gold,
        );
      }
      terminal(0, 6, "001");
      terminal(3, 2, "142");
      terminal(-3, -2, "327");
      for (const [i, w] of ["river", "meet", "the", "beside"].entries())
        sign((i - 1.5) * 2.6, -5, w, 0.63, 1.44);
      sign(-3, -8, "Extraction");
      sign(3, -8, "Translation");
      box(0, 2, -8, 4, 4, 0.12, blue);
    } else if (n <= 9) {
      const labels = cases[n];
      if (n < 9) {
        terminal(-3, 5, labels[0]);
        if (n === 4) {
          sign(0, -4, labels[1], 1.44);
          sign(0, -7, labels[2], 2.8);
        } else {
          terminal(3, 3, labels[1]);
          terminal(0, n === 2 || n === 6 ? -7 : -1, labels[2]);
        }
      }
      if (n !== 8 && n !== 9) {
        door(0, -10);
        sign(0, -10, n < 6 ? "Punch ticket" : "Next trial", 2.59);
      }
      if (n < 6) {
        sign(0, -11, worlds[n], 4.05, 4.45);
        if (n === 0) {
          trainClock(0, 3, -7);
          for (const s of [-1, 1]) {
            moving.push(ghost(root, s * 4, -3));
            sign(s * 4, -4, "11:47", 2.5);
          }
          rollingStock(stock);
          stock.scale.setScalar(0.45);
          sign(4, -1, "Tomorrow");
        }
        if (n === 1 || n === 0) {
          for (let j = 0; j < 3; j++) {
            box(-3, 0.82, 1 - j * 3, 2.2, 0.12, 1, oak);
            for (const s of [-1, 1])
              box(-3 + s * 0.8, 0.4, 1 - j * 3, 0.12, 0.8, 0.7, oak);
            part(fixed, "post", pearl, -3, 0.92, 1 - j * 3, 0.66, 0.075);
            part(fixed, "knit", gold, -3, 1.07, 1 - j * 3, 0.49, 0.24, 0.31);
          }
        }
        if (n === 2)
          for (let j = 0; j < 35; j++) {
            const s = j % 2 ? 1 : -1;
            box(
              s * (3 + (j % 4)),
              0.5 + (j % 6),
              -4 + (j % 3),
              1.2,
              0.65,
              1.43,
              j % 2 ? blue : mint,
            ).rotation.z = 0.42 * j;
            part(
              fixed,
              "dot",
              mint,
              s * (1 + (j % 5)),
              -0.84,
              -2 - (j % 4),
              0.91,
              1.4,
              0.72,
            );
          }
        if (n === 3) {
          for (let j = -3; j <= 3; j++)
            for (const s of [-1, 1]) {
              const o = joint(changing, s * 4.43, 0, j * 3);
              door(0, 0, o);
              o.rotation.z = j * 0.13 * s;
            }
          part(fixed, "cone", gold, 0, 2.6, -1, 0.72, 0.64);
          sign(4, -1, "Glass");
        }
        if (n === 4) {
          house(fixed, 0, 0, -9.4, 1.22, blue);
          part(fixed, "post", gold, 0, 0.06, -7, 0.46, 0.09);
          box(0.8, 0.35, -7.6, 0.78, 0.7, 0.5, oak);
          box(0.8, 0.5, -7.6, 0.84, 0.12, 0.54, gold);
        }
        if (n === 5) {
          house(fixed, -3, 0, -6, 0.86, pearl);
          sign(4, -1, "Sign repair");
          for (let i = 0; i < 4; i++)
            box(0, 0.48, -4 + i * 0.17, 2.36, 0.1, 0.13, oak, bench);
          for (const x of [-0.92, 0.92])
            box(x, 0.2, -3.72, 0.14, 0.45, 0.74, gold, bench);
        }
      }
      if ([3, 5, 6, 7].includes(n)) sign(-4, -1, "Compare");
      if (n === 6) {
        sign(0, 5, "Split ticket", 1.34);
        door(0, -2, changing);
      }
      if (n === 8) {
        terminal(0, -5, "Wake ticket");
        sign(-3, -8, "Notched");
        sign(3, -8, "Smooth");
      }
      if (n === 9) {
        halo(root, 0, 0.02, 0, 1.3, mint);
        sign(0, 0, "U · Stitch");
        door(0, -6, path);
        sign(0, -8, "Join manifest");
      }
      if (gap)
        for (let i = 0; i < 9; i++)
          box(
            0,
            -0.11 + (n === 6 ? 0.155 * Math.min(i, 8 - i) : 0),
            -2 - 0.5 * i,
            2.68,
            0.21,
            0.47,
            i % 2 ? gold : blue,
            path,
          );
    } else {
      terminal(-3, 5, "Citizen records");
      terminal(3, 3, "Source");
      sign(-3, -7, "Seven answers");
      sign(3, -7, "Observer");
      box(0, 0.77, -7, 3, 0.16, 1, oak);
      for (let j = 0; j < 7; j++) {
        const o = joint(
          root,
          (j - 3) * 1.25,
          2.85,
          -7.8 + Math.abs(j - 3) * 0.33,
        );
        spirits.push(o);
        const col = [gold, mint, pearl, blue, violet, night, pink][j];
        part(o, "orb", col, 0, 0, 0, 0.74, 0.7, 0.66);
        for (const s of [-1, 1]) {
          part(
            o,
            j === 2 || j === 1 ? "knit" : "cone",
            col,
            s * 0.21,
            j === 2 ? 0 : 0.35,
            0,
            0.25,
            j === 4 ? 0.91 : 0.4,
            0.21,
            -s * (j === 2 ? 1.3 : 0.38),
          );
          part(o, "round", j === 5 ? mint : night, s * 0.13, 0.02, 0.32, 0.08);
        }
        if (j === 6)
          for (let k = 0; k < 6; k++)
            part(o, "orb", pearl, 0.17 * Math.sin(k), -0.28 - k * 0.12, 0, 0.3);
        halo(o, 0, 0.02, -0.3, 0.57, gold).rotation.x = 0;
      }
    }
  }
  if (n === 1 || n === 4 || n === 7)
    for (let j = 0; j < 14; j++)
      part(
        arch,
        "orb",
        mint,
        Math.sin(j * 0.52 - 1.4) * 3,
        0.06,
        5 - j * 0.52,
        0.19,
        0.08,
        0.38,
      );
  const blooms = joint(root);
  if (out)
    for (let i = 0; i < 22; i++) {
      const x = -4.8 + Math.cos(i) * 0.6,
        z = 0.9 + Math.sin(i * 4) * 1.28;
      part(blooms, "orb", "#519361", x, 0.14, z, 0.43, 0.34, 0.43);
      part(blooms, "dot", i % 2 ? gold : pink, x, 0.33, z, 0.18);
    }
  batch(blooms);
  for (const o of [fixed, stock, chips, changing, path, arch, bench]) batch(o);
  if (!out) batch(scene);
  root.position.x = out ? 0 : 1100;
  parent.add(root);
  let t = 0;
  return {
    update(
      dt: number,
      f: Frame | undefined,
      step: number,
      alt: boolean,
      echo: boolean,
      reversal: number,
    ) {
      const s = campaign.getCampaignState(),
        arrived = s.clues.includes("backAtEast");
      t += still ? 0 : dt;
      signs.visible = !f;
      blooms.visible = s.created.includes("SQ06");
      if (!out)
        for (const sign of signs.children) {
          sign.visible =
            sign.position.z !== 10 || (p.z > 7.8 && Math.cos(g.yaw) < 0);
          if (sign instanceof T.Sprite)
            sign.material.opacity =
              Math.abs(sign.position.z - p.z) > 11 ? 0.42 : 1;
        }
      yuna.root.visible = false;
      observer.root.visible = false;
      if (station) {
        const night = s.stage === "MQ15" || (s.stage === "MQ16" && !arrived);
        markers.forEach((a, i) => {
          a.visible = beacons[i].visible =
            s.stage === "MQ13" && !s.clues.includes(shadows[i]);
        });
        hand.rotation.z = night
          ? Math.max(
              0,
              0.43 -
                (f?.scene === "S09"
                  ? f.time * 0.047
                  : s.cinematics.includes("S09")
                    ? 0.43
                    : 0),
            )
          : 1.35;
        stock.visible =
          night && (f?.scene === "S09" || s.cinematics.includes("S09"));
        stock.position.set(
          211 +
            (f?.scene === "S09" && !still
              ? Math.max(0, 12 - f.time) ** 2 * 0.23
              : 0),
          0.88,
          84,
        );
        fog.visible = scene.visible = night;
        fog.position.x = Math.sin(t * 0.36);
        observer.root.visible = night;
        observer.root.position.set(184, 0, 89);
        yuna.root.visible = night || arrived;
        yuna.root.position.set(arrived ? 182 : 186.7, 0, 89);
      } else if (out) {
        arch.visible = step > 0 || s.clues.includes("heartDoor");
        path.visible = step === 2 || s.clues.includes("heartDoor");
        yuna.root.visible = true;
        yuna.root.position.set(-3.8, 0, 1.35);
        spirits.forEach((o, i) => {
          o.visible = echo || arch.visible;
          o.position.y = 0.65 + 0.18 * Math.sin(t + i);
        });
      } else {
        const v = variant(n, alt);
        scene.rotation.y = t * 0.041;
        chips.rotation.y = t * 0.055;
        chips.position.y = 0.2 * Math.sin(t);
        hand.rotation.z = 1.36;
        stock.position.set(16 - ((t * 4) % 32), 1.08, -15);
        moving.forEach(
          (a, i) => (a.position.z = -3 + Math.sin(t * 1.4 + i) * 2),
        );
        if (sora) {
          sora.position.set(
            -2 + Math.min(2, step),
            0.07 + 0.05 * Math.sin(t),
            4 - 2 * Math.min(3, step),
          );
          hoods.forEach((a, i) => {
            a.rotation.y = i < step ? Math.PI : Math.sin(t * 0.65);
            a.children[3].visible = i >= step;
          });
        }
        if (n === -1) {
          observer.root.visible = true;
          observer.root.position.set(0, 0, -6);
          const raise =
            f?.scene === "S08"
              ? Math.min(1, Math.max(0, (f.time - 3) * 0.64))
              : s.cinematics.includes("S08")
                ? 1
                : 0;
          visor.position.set(
            0.48 * raise,
            -0.01 - 0.59 * raise,
            0.33 + 0.07 * raise,
          );
          visor.rotation.z = raise * 0.83;
        }
        if (n === 6) changing.visible = v.door && !f;
        if (n === 3) changing.rotation.y = v.loop ? 0.27 : 0;
        if (n === 1 || n === 4 || n === 7) arch.visible = echo;
        path.visible =
          n === 9
            ? step > 0
            : n === 6
              ? v.stairs
              : n === 7
                ? v.bridge
                : n === 2 && step >= 1;
        path.position.y = n === 9 && step === 1 ? -0.49 : 0;
        if (n === 2 || n === 7)
          path.rotation.z = step >= 2 ? 0 : reversal * 0.45;
        eira?.(
          t,
          f?.scene === "S09b"
            ? Math.min(1, f.time / 5)
            : s.cinematics.includes("S09b")
              ? 1
              : 0,
        );
        if (n === 10) {
          observer.root.visible = s.cinematics.includes("S10b");
          observer.root.position.set(3, 0, -7);
          spirits.forEach((o, i) => {
            o.visible =
              s.cinematics.includes("S10b") ||
              (f?.scene === "S10b" && f.time >= 12 + i * 0.75);
            o.position.y = 2.62 + 0.22 * Math.sin(t + i);
          });
        }
        yuna.root.visible =
          n === 10 || v.companion || n === 0 || n === 2 || n === 3;
        bench.position.x = v.bench;
        yuna.root.position.set(n === 10 ? 0 : -2, 0, n === 10 ? -5 : -3);
      }
      const pet = f?.scene === "S10b" && f.time >= 8 && f.time < 15;
      if (yuna.root.visible) yuna.move(t, 0, pet ? "Pet" : "");
      if (observer.root.visible)
        observer.move(t, 0, f?.scene === "S08" ? "Wave" : "");
    },
    dispose() {
      root.traverse((o) => {
        if (
          o instanceof T.Mesh &&
          !(o instanceof T.InstancedMesh) &&
          o.material.vertexColors
        )
          o.geometry.dispose();
      });
      releaseWater(root);
    },
  };
}
