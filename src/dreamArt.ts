import * as T from "three";
import { part, joint, batch } from "./art";
import { plate, halo, ghost, releaseWater } from "./waterArt";
import { human } from "./actors";
import { state, p } from "./state";
import { campaign } from "./campaign/controller";
import { anchors, memories, tasks, evidence, seasons } from "./campaign/dream";
import type { Frame } from "./campaign/timeline";
const brass = "#dda757",
  milk = "#fff1cf",
  iris = "#ba9af1",
  teal = "#70ffeb",
  ink = "#232041",
  oak = "#934f46",
  blue = "#36527c";
const tau = Math.PI * 2;
function rabbit(root: T.Group, z: number) {
  const r = joint(root, 0, 1, z);
  part(r, "round", milk, 0, 0.67, 0, 1.46, 1.68, 1.17);
  part(r, "round", iris, 0, 0.59, 0.19, 1.39, 1.55, 1);
  part(r, "round", milk, 0, 1.59, 0.12, 1.7, 1.52, 1.5);
  part(r, "dot", brass, 0, 1.96, 0.814, 0.19, 0.36, 0.1);
  part(r, "round", oak, 0, 1.45, 0.87, 0.13, 0.085, 0.052);
  const sides = [-1, 1].map((s) => {
    const ear = joint(r, 0.37 * s, 2, 0.04);
    part(ear, "knit", milk, 0, 0.86, 0, 0.52, 2.4, 0.39);
    part(ear, "knit", iris, 0, 0.89, 0.1, 0.35, 2, 0.26);
    part(r, "round", milk, s * 0.48, 0.1, 0.41, 0.67, 0.44, 0.74);
    part(r, "knit", milk, s * 0.48, 0.82, 0.61, 0.38, 0.75, 0.37, -s * 0.6);
    part(r, "round", "#ffbdaf", s * 0.48, 1.4, 0.71, 0.28, 0.14, 0.08);
    const eye = part(r, "round", ink, s * 0.31, 1.6, 0.82, 0.106, 0.17, 0.08);
    const trail = joint(r, s * 0.56, 0.54, -0.3);
    for (let j = 0; j < 14; j++) {
      const a = halo(
        trail,
        s * j * 0.16,
        Math.sin(j * 0.35) * 0.5,
        -j * 0.12,
        0.5 - j * 0.027,
        iris,
      );
      a.rotation.x = -0.6;
      a.material.opacity = 0.6 - j * 0.035;
    }
    return (t: number, open: number) => {
      ear.rotation.z = -s * (0.3 + 0.16 * Math.cos(t) + 0.7 * (1 - open));
      eye.scale.y =
        0.01 + open * 0.16 * Math.min(1, Math.abs(Math.sin(t * 0.7)) * 6);
      trail.rotation.z = s * Math.sin(t) * 0.23;
    };
  });
  return (t: number, open: number) => {
    r.visible = open >= 0;
    r.position.y = 0.72 + 0.12 * Math.sin(t);
    r.scale.y = 1 + 0.035 * Math.sin(2 * t);
    for (const move of sides) move(t, open);
  };
}
export function dreamArt(parent: T.Group, n: number) {
  const root = new T.Group(),
    fixed = joint(root),
    motion = joint(root),
    hub = n === -1,
    lab = n === 8,
    m = memories[n],
    low = state().s.quality === "Low",
    still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const color =
    [
      "#f69158",
      "#6da6ea",
      "#54b59c",
      "#41c4de",
      "#f2ad89",
      "#d8b7f6",
      iris,
      "#a6e1ac",
      teal,
      iris,
      iris,
    ][n] ?? iris;
  const sky = ["#803e61", "#6974bc", "#164658", "#206490", "#733843"][n] ?? ink;
  const dome = new T.Mesh(
    new T.SphereGeometry(46, 32, 18),
    new T.MeshBasicMaterial({ side: T.BackSide, color: sky, fog: false }),
  );
  root.add(dome);
  // Horizon band, luminous discs and distant silhouettes stay outside the playable ring.
  if (m || n === 7 || n === 10) {
    const skyGlow = halo(root, -7, 6, -19, 4.6, milk);
    skyGlow.rotation.x = 0;
    part(fixed, "round", milk, -7, 6, -19, 8);
    for (let j = 0; j < 54; j++) {
      const a = j * 2.4,
        r = 16 + (j % 13);
      part(
        fixed,
        "orb",
        j % 3 ? "#dccae6" : color,
        r * Math.cos(a),
        1 + (j % 3) * 0.84,
        r * Math.sin(a),
        8,
        2.5,
        6,
      );
    }
  }
  const light = new T.PointLight(color, 12, 20);
  light.position.set(0, 4, -3);
  root.add(light, new T.HemisphereLight("#e7edff", color, 1.1));
  const box = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c = brass,
    o = fixed,
  ) => part(o, "box", c, x, y, z, w, h, d);
  const signs = joint(root);
  const label = (x: number, z: number, l: string, y = 1.75) =>
    plate(signs, x, y, z, l, Math.max(1.2, Math.min(2.35, l.length * 0.17)));
  const disc = (x: number, z: number, r: number, c = blue, o = fixed) => {
    part(o, "post", brass, x, -0.22, z, r, 0.34);
    part(o, "post", c, x, -0.08, z, r - 0.12, 0.16);
  };
  const crystal = (x: number, z: number, o = fixed) => {
    part(o, "post", ink, x, 0.4, z, 0.82, 0.8);
    part(o, "post", brass, x, 0.8, z, 0.9, 0.09);
    part(o, "dot", color, x, 1.1, z, 0.4, 0.72, 0.4);
  };
  const gate = (x: number, z: number, l: string) => {
    for (const s of [-1, 1]) {
      box(x + s, 1.52, z, 0.18, 3, 0.36, brass);
      box(x + s, 1.52, z, 0.11, 2.72, 0.4, ink);
    }
    box(x, 3, z, 2.35, 0.2, 0.46);
    part(fixed, "dot", color, x, 3.27, z, 0.42, 0.68, 0.4);
    label(x, z, l, 2.55);
    return halo(root, x, 0.045, z, 1.23, color);
  };
  function photo(o: T.Group, x: number, y: number, z: number) {
    box(x, y, z, 0.64, 0.77, 0.04, milk, o);
    box(x, y + 0.05, z + 0.03, 0.56, 0.56, 0.02, blue, o);
    part(o, "round", brass, x, y + 0.1, z + 0.05, 0.23, 0.26, 0.05);
    part(o, "orb", iris, x, y - 0.15, z + 0.05, 0.4, 0.17, 0.04);
  }
  function desk(x: number, z: number) {
    box(x, 0.85, z, 2, 0.16, 1, oak);
    for (let i of [-1, 1]) box(x + 0.82 * i, 0.4, z, 0.13, 0.8, 0.8);
    box(x, 1.3, z, 1.3, 0.82, 0.12, ink);
    box(x, 1.3, z + 0.07, 1.16, 0.7, 0.02, blue);
    for (let j = 0; j < 5; j++)
      box(
        x - 0.2,
        1.05 + j * 0.11,
        z + 0.1,
        0.24 + j * 0.13,
        0.025,
        0.02,
        teal,
      );
    photo(fixed, x + 0.7, 1.18, z + 0.37);
  }
  if (hub || lab || n === 9) {
    disc(0, 0, 25, ink);
    for (let i = 0; i < 32; i++) {
      const bay = joint(fixed);
      bay.rotation.y = (i * tau) / 32;
      box(0, 4, -13, 2.7, 9, 0.45, i % 2 ? ink : "#342e58", bay);
      for (const h of [0.3, 4.8, 7.4])
        box(0, h, -12.1, 2.65, 0.15, 0.6, brass, bay);
      part(bay, "post", blue, 0, 4, -11.8, 0.52, 8);
      if (i % 2) {
        const y = 3 + (i % 3) * 0.64;
        for (let j of [-1, 1])
          part(bay, "post", brass, 0, y + j * 1.15, -10.7, 1.24, 0.2);
        part(bay, "post", brass, 0, y + 2.65, -10.7, 0.07, 3.1);
        part(bay, "dot", iris, 0, y, -10.7, 0.76, 1.8, 0.76);
        const glass = part(
          root,
          "knit",
          teal,
          -10.7 * Math.sin(bay.rotation.y),
          y,
          -10.7 * Math.cos(bay.rotation.y),
          1.15,
          2.6,
          1.15,
        );
        glass.material = new T.MeshBasicMaterial({
          color: teal,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
        }) as unknown as T.MeshStandardMaterial;
      }
    }
    for (const r of [2.7, 6.8, 10.6]) {
      halo(root, 0, 0.015, 0, r, brass).scale.y = r * 0.99;
      halo(root, 0, 7, 0, r, iris);
    }
    for (let i = 0; i < 12; i++) {
      const o = joint(motion);
      o.rotation.y = (tau * i) / 12;
      photo(o, 0, 2.5 + (i % 4) * 0.7, -9);
    }
  } else if (n === 6) {
    for (let i = -6; i <= 6; i++) {
      box(0, -0.15, i * 2, 5.2, 0.3, 1.94, blue);
      for (const s of [-1, 1]) box(s * 2.7, 2, i * 2, 0.27, 4, 0.38);
      box(0, 4, i * 2, 5.6, 0.23, 0.38, iris);
    }
  } else {
    const surface =
      [
        "#91443b",
        "#484277",
        "#235253",
        "#227090",
        "#833943",
        "#5a5582",
        blue,
        "#578377",
      ][n] ?? blue;
    if (m) {
      for (let j = -12; j <= 12; j++) {
        if (n === 0) {
          for (let k = -6; k <= 6; k++)
            if (Math.hypot(k * 0.94, j * 0.79) < 9.3)
              box(
                k * 0.94,
                0.005,
                j * 0.79,
                0.932,
                0.012,
                0.78,
                (k + j) % 2 ? "#b96045" : "#f1b679",
              );
        }
        if (n === 1 && j % 5 !== 0)
          box(0, 0.014, j * 0.42, 13, 0.018, 0.038, brass);
        if (n === 2 || n === 4) {
          box(
            0,
            0.012,
            j * 0.73,
            3.4,
            0.02,
            0.73,
            n === 2 ? "#843e48" : "#6d273d",
          );
          for (const x of [-1.55, 1.55])
            box(x, 0.027, j * 0.73, 0.05, 0.014, 0.73, brass);
        }
        if (n === 3) {
          box(0, 0.01, j * 0.75, 2.5, 0.02, 0.71, oak);
          box(j * 0.57, 0.014, 0, 0.55, 0.02, 1.65, "#bf8360");
        }
      }
    }
    for (const z of [-6, 0, 6]) {
      disc(0, z, 12, surface);
      for (let i of [-1, 1]) disc(i * 5, z, 9, surface);
    }
    for (let i = -1; i <= 1; i++) box(i * 4, -0.145, 0, 2, 0.28, 18, surface);
    for (let j = 0; j < 92; j++) {
      const a = j * 2.4,
        r = 14 + (j % 17);
      part(
        fixed,
        "orb",
        j % 3 ? milk : color,
        r * Math.cos(a),
        -5 + (j % 6) * 0.54,
        r * Math.sin(a),
        9,
        4,
        8,
      );
    }
  }
  halo(root, 0, 0.035, 10, 1.2, teal);
  label(0, 10, hub ? "Surface" : "Wake · Archive", 0.76);
  if (!lab && n !== 6) {
    crystal(4, 9);
    label(4, 9, "Reset");
  }
  const wireTracks = [joint(root), joint(root), joint(root)];
  const current = wireTracks.map((o, i) => {
    const x = [-4, 4, 0][i],
      z = i < 2 ? 5 : 4,
      end = i < 2 ? 4 : -4;
    if (hub)
      for (let j = 0; j < 16; j++)
        part(
          o,
          "post",
          teal,
          x * (1 - j / 16),
          0.065,
          z + ((end - z) * j) / 16,
          0.17,
          0.045,
        );
    batch(o);
    return part(o, "round", milk, 0, 0.16, 0, 0.26);
  });
  const rings: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>[] = [];
  const rotor = joint(root, 0, 1, hub ? 4 : 5);
  if (hub) {
    desk(-4, 9);
    label(-4, 9, "Schematic", 2.1);
    for (const [i, [x, z]] of anchors.entries()) {
      rings.push(gate(x, z, memories[i].owner));
      crystal(x + 1.4, z);
    }
    for (let i = 0; i < 3; i++) {
      const x = [-4, 4, 0][i],
        z = i === 2 ? 4 : 5;
      if (x) crystal(x, z);
      else disc(x, z, 2);
      label(x, z, ["Q · Wire", "R · Coolant", "Z · Rotor"][i], 2.14);
      for (let j = 0; j < 12; j++)
        part(
          fixed,
          "post",
          brass,
          x * (1 - j / 12),
          0.02,
          z - j * (i === 2 ? 0.67 : 0.08),
          0.16,
          0.04,
        );
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * tau) / 12;
      box(
        0.65 * Math.sin(a),
        0.65 * Math.cos(a),
        0,
        0.28,
        0.29,
        0.25,
        brass,
        rotor,
      ).rotation.z = -a;
    }
    part(rotor, "post", blue, 0, 0, 0, 1.32, 0.18, 1.32, 0, Math.PI / 2);
    part(rotor, "dot", teal, 0, 0, 0.2, 0.55);
    disc(0, -4, 4);
  }
  const awake = hub || n === 7 ? rabbit(root, hub ? -4 : -6) : undefined;
  const capsule = joint(root, 0, 2, -4);
  if (hub) {
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 8;
      part(
        capsule,
        "knit",
        blue,
        1.5 * Math.cos(a),
        0,
        1.5 * Math.sin(a),
        0.14,
        4.9,
        0.14,
      );
    }
    for (const h of [-2, 2.35]) halo(capsule, 0, h, 0, 1.62, brass);
  }
  const field = joint(root);
  if (hub || n === 7)
    for (let i = 0; i < 120; i++) {
      const a = i * 2.4,
        r = 2 + (i % 8);
      part(
        field,
        "orb",
        i % 3 ? "#77bb99" : milk,
        Math.cos(a) * r,
        0.09,
        -2 + Math.sin(a) * r,
        0.38,
        0.18 + (i % 5) * 0.1,
        0.32,
      );
    }
  const paths = joint(root);
  for (let i = -2; i <= 2; i++)
    box(i * 0.51, -0.18, -3, 0.49, 0.34, 4, color, paths);
  paths.visible = n === 7 || n === 3;
  function table(x: number, z: number) {
    box(x, 0.78, z, 1.78, 0.12, 1, oak);
    for (const s of [-1, 1]) box(x + s * 0.69, 0.38, z, 0.12, 0.75, 0.75, oak);
  }
  function bell(x: number, z: number) {
    for (const s of [-1, 1]) box(x + s * 0.55, 0.72, z, 0.11, 1.45, 0.11, oak);
    box(x, 1.44, z, 1.4, 0.12, 0.15, oak);
    part(fixed, "round", brass, x, 1.1, z, 0.65, 0.65, 0.65);
    part(fixed, "post", brass, x, 0.9, z, 0.74, 0.31);
    part(fixed, "post", milk, x, 0.72, z, 0.9, 0.09);
    part(fixed, "round", ink, x, 0.6, z, 0.22);
  }
  function book(x: number, z: number, i: number) {
    table(x, z);
    for (let j = 0; j <= i; j++) {
      const o = joint(fixed, x, 0.92 + j * 0.16, z);
      o.rotation.y = Math.sin(j * 3.6);
      box(0, 0, 0, 1, 0.16, 0.75, [teal, iris, oak][j % 3], o);
      box(0, 0, 0.04, 0.96, 0.1, 0.72, milk, o);
    }
  }
  const placed: readonly number[] = m?.order ?? [2, 0, 1];
  const markers: T.Sprite[] = [];
  const lamps: T.Mesh<T.RingGeometry, T.MeshBasicMaterial>[] = [];
  if (m || n === 7 || n === 9) {
    const items = m?.items ?? (n === 7 ? seasons : evidence);
    for (const [i, item] of items.entries()) {
      const x = (i - 1) * 4;
      if (n === 0) table(x, 0);
      else if (n === 1) {
        part(fixed, "post", ink, x, 0.1, 0, 2, 0.2);
        part(fixed, "post", brass, x, 0.22, 0, 1.68, 0.06);
        part(fixed, "round", milk, x, 0.76, 0, 0.71, 0.53, 0.33, 0.36);
        box(x + 0.3, 1.04, 0, 0.09, 0.86, 0.1, milk);
      } else if (n === 2) book(x, 0, i + 1);
      else if (n === 3) bell(x, 0);
      else if (n === 7) {
        part(fixed, "orb", oak, x, 0.25, 0, 1, 0.5, 1);
        if (i === 2)
          part(fixed, "knit", brass, x, 0.55, 0, 0.3, 0.45, 0.25, 0.5);
        else {
          part(fixed, "post", "#65a856", x, 0.85, 0, 0.095, 0.9);
          for (let j = 0; j < 6; j++) {
            const a = (j * tau) / 6;
            part(
              fixed,
              "round",
              i === 0 ? "#ff96b4" : milk,
              x + Math.sin(a) * 0.22,
              1.22 + Math.cos(a) * 0.22,
              0,
              0.38,
              0.38,
              0.32,
            );
          }
          part(fixed, "round", brass, x, 1.2, 0.19, 0.29);
        }
      } else if (n !== 4) crystal(x, 0);
      markers.push(label(x, 0, item, n === 7 ? 2 : 1.75));
      lamps.push(halo(root, x, 0.05, 0, 1));
      if (n === 4) {
        gate(x, 0, ["School", "Birth", "Invention"][i]);
        box(x, 1.4, -0.36, 1.92, 2.8, 0.14, oak);
        part(fixed, "round", brass, x + 0.64, 1, -0.25, 0.18);
      }
    }
    desk(-4, m ? 8 : 6);
    label(-4, m ? 8 : 6, "Evidence", 2.24);
    if (m) {
      if (n === 0) {
        part(fixed, "post", ink, -4, 0.47, 5, 1.1, 0.94);
        part(fixed, "post", brass, -4, 0.98, 5, 1.26, 0.1);
        part(fixed, "post", teal, -4, 1.04, 5, 1, 0.03);
        table(4, 5);
      }
      if (n === 1) {
        for (const x of [-4, 4]) {
          part(fixed, "post", brass, x, 0.59, 5, 0.09, 1.18);
          box(x, 1.13, 5, 1.32, 0.76, 0.16, ink).rotation.x = -0.32;
          for (let j = 0; j < 5; j++)
            box(x, 1 + j * 0.065, 5.15, 0.93, 0.018, 0.02, milk);
        }
      }
      if (n === 2) {
        book(-4, 5, 3);
        book(4, 5, 1);
      }
      if (n === 3) {
        bell(-4, 5);
        bell(4, 5);
      }
      if (n === 4) {
        table(-4, 5);
        table(4, 5);
        photo(fixed, 4, 1.21, 5);
        box(-4, 0.88, 5, 1, 0.04, 0.71, milk);
      }
      label(-4, 5, tasks[n][1]);
      label(4, 5, tasks[n][3]);
      ghost(root, 0.92, -6);
      if (n === 0) {
        table(0, -6);
        for (const x of [-0.52, 0.52])
          part(fixed, "post", milk, x, 0.86, -6, 0.67, 0.04);
      } else if (n === 1) box(0, 0.51, -6, 2.5, 1, 0.73, ink);
      else if (n === 2) book(0, -6, 4);
      label(0, -6, tasks[n][4], 2.3);
      if ([1, 2, 4].includes(n)) {
        photo(fixed, 5, 0.84, -5);
        label(5, -5, "Keepsake");
      }
    } else if (n === 9) gate(0, -6, "Lab iris");
  }
  const lift = joint(root);
  if (n === 0) {
    for (const [x, c] of [
      [-4, milk],
      [0, brass],
      [4, "#fcead0"],
    ] as const) {
      part(fixed, "knit", c, x, 0.99, 0.39, 0.54, x === 4 ? 0.94 : 0.42, 0.54);
      if (!x)
        for (let i = -1; i <= 1; i++)
          box(i * 0.13, 1.18, 0.43, 0.055, 0.06, 0.24, milk);
    }
    for (let i = 0; i < 28; i++) {
      const o = joint(fixed);
      o.rotation.y = (i * tau) / 28;
      box(0, 1, -14, 2.85, 2.3, 2, "#cc7650", o);
      part(o, "round", ink, 0, 1, -13, 2, 2, 0.37);
      part(o, "round", "#ffb346", 0, 0.82, -12.9, 1.65, 1.46, 0.35);
      box(0, 3, -14, 0.74, 2, 0.7, oak, o);
    }
    for (const h of [1.7, 1.94]) {
      box(-5.2, h, 5, 2.4, 0.11, 0.12, brass);
      box(-6.4, h, 0, 0.12, 0.11, 10, brass);
    }
    part(fixed, "post", brass, -4, 1.4, 5, 0.11, 0.84);
    box(0, 0, 0, 1.8, 0.08, 0.8, ink, rotor);
    for (const x of [-0.52, 0, 0.52])
      part(rotor, "knit", brass, x, 0.14, 0, 0.4, 0.32, 0.7);
    rotor.position.x = 4;
  }
  if (n === 1) {
    for (let j = 0; j < 42; j++) {
      const x = (j % 21) - 10;
      box(
        x,
        2,
        -10 - Math.floor(j / 21),
        0.66,
        3 + Math.abs(x) * 0.5,
        0.5,
        j % 2 ? brass : milk,
      );
      box(x, 0.13, -8, 0.92, 0.15, 2.4, milk);
      if (j % 3) box(x + 0.43, 0.26, -8.5, 0.49, 0.16, 1.34, ink);
    }
    for (let i = 0; i < 5; i++) box(0, 2 + i * 0.34, -9, 20, 0.035, 0.1, brass);
    for (let i = 0; i < 8; i++) {
      const o = joint(lift);
      o.rotation.y = (i * tau) / 8;
      disc(13, -1, 5, ink, o);
      part(o, "round", brass, 13, 1, 0, 0.95, 0.56, 0.48);
      box(13.4, 2, 0, 0.1, 2, 0.12, brass, o);
    }
    for (let i = -4; i <= 4; i++) {
      part(
        fixed,
        "round",
        ink,
        i * 1.37,
        2.4 + Math.cos(i * 2) * 0.54,
        -8.85,
        0.53,
        0.4,
        0.18,
        0.4,
      );
      box(
        i * 1.37 + 0.22,
        3.06 + Math.cos(i * 2) * 0.54,
        -8.85,
        0.07,
        1.35,
        0.12,
        ink,
      );
    }
  }
  if (n === 2) {
    for (const s of [-1, 1]) {
      for (let j = 0; j < 8; j++) {
        const o = joint(motion, s * (4 + j * 0.46), 1 + j * 0.68, -5);
        o.rotation.z = s * j * 0.22;
        box(0, 0, 0, 0.6, 0.14, 0.88, oak, o);
        box(0, 0.07, 0, 0.54, 0.1, 0.84, milk, o);
      }
    }
    for (let j = 0; j < 18; j++) {
      const o = joint(fixed);
      o.rotation.y = (j * tau) / 18;
      box(0, 4, -12, 4, 12, 0.4, oak, o);
      for (let h = 0; h < 10; h++) {
        box(0, h, -11.6, 4, 0.12, 0.72, brass, o);
        for (let i = -5; i <= 5; i++)
          box(
            i * 0.31,
            h + 0.43,
            -11.5,
            0.28,
            0.64 + ((i + 5) % 3) * 0.09,
            0.32,
            [blue, iris, oak, teal][(i + h + 5) % 4],
            o,
          );
      }
    }
    for (let i = 0; i < 28; i++) {
      box(-9 + i * 0.58, 2 + i * 0.28, -8, 0.62, 0.21, 2, oak, lift);
      box(8 - i * 0.58, 9 - i * 0.23, -10, 0.62, 0.21, 2, brass);
    }
  }
  if (n === 3) {
    for (const s of [-1, 1]) {
      const o = joint(fixed, s * 5, 4.6, -7);
      o.rotation.z = Math.PI + s * 0.23;
      part(o, "knit", oak, 0, 0, 0, 4.5, 1.2, 1.6);
      box(0, 1.55, 0, 0.13, 3, 0.12, brass, o);
      part(o, "gable", milk, 0.58, 1, 0.1, 2, 2, 0.12);
    }
    box(0, 10, 0, 48, 0.3, 48, "#367b96");
    for (let j = 0; j < 24; j++) {
      const o = joint(fixed);
      o.rotation.y = (j * tau) / 24;
      const x = 10 + (j % 6),
        y = 7 + (j % 3) * 0.66;
      part(o, "knit", oak, x, y, 0, 3, 0.85, 1.4);
      box(x, y - 1, 0, 0.09, 2, 0.1, milk, o);
      part(o, "gable", milk, x, y - 1.2, 0, 1.7, 1.5, 0.09, Math.PI);
      box(x, -2, 0, 2, 3, 2, brass, o);
      part(o, "roof", oak, x, -0.25, 0, 3, 1, 3);
    }
    part(fixed, "knit", oak, 0, 0.38, -6, 5, 1, 2);
    box(-1, 1.2, -6, 0.1, 2, 0.1, brass).rotation.z = 0.42;
  }
  if (n === 4) {
    for (let i = 0; i < 24; i++) {
      const o = joint(fixed);
      o.rotation.y = (i * tau) / 24;
      for (let j = 0; j < 9; j++) {
        const y = j * 3 - 6;
        box(0, y, -13, 3, 2.97, 0.2, brass, o);
        box(0, y, -12.84, 2.76, 2.78, 0.24, (j + i) % 3 ? oak : ink, o);
        box(0, y + 0.35, -12.67, 2.22, 1.34, 0.1, blue, o);
        part(o, "round", brass, 0.98, y, -12.55, 0.2);
      }
    }
    gate(0, -7, "Family room");
    photo(fixed, 0, 1.7, -6);
    for (const s of [-1, 1]) {
      box(s * 2, 0.42, -6, 1, 0.12, 1, oak, lift);
      box(s * 2, 0.9, -6.4, 1, 1, 0.14, oak, lift);
    }
  }
  if (n === 5) {
    for (const s of [-1, 1]) {
      desk(s * 4, -4);
      label(s * 4, -4, s > 0 ? "Soup" : "Violin", 2.2);
      label(s * 4, 4, s > 0 ? "Bow" : "Spoon");
      disc(s * 4, 4, 2);
      part(fixed, "knit", brass, s * 4, 0.8, 4, 0.12, 1.36, 0.12, 0.35);
      if (s < 0) part(fixed, "round", milk, -4.2, 1.33, 4, 0.38, 0.52, 0.14);
      lamps.push(halo(root, s * 4, 0.08, 4, 1));
    }
  }
  if (n === 6) {
    for (const s of [-1, 1]) box(s * 1.26, 2, 0, 2.5, 4, 0.25, blue, lift);
    label(0, 4, "Z · Doors");
    label(0, -3, "G · Sail");
  }
  if (n === 10 || hub) {
    part(fixed, "post", milk, 0, 0.25, 0, 0.68, 0.5);
    part(fixed, "post", oak, 0, 0.51, 0, 0.59, 0.02);
    halo(root, 0, 0.03, 0, 0.8);
  }
  const labAccess = hub ? label(0, -4, "Research record", 4.7) : undefined;
  const anchor = hub ? label(0, 0, "Y · First dream") : undefined;
  const hologram = lab ? human(root, state().s) : undefined;
  const projection = new T.MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    emissive: teal,
    roughness: 0.85,
  });
  hologram?.root.traverse((o) => {
    if (o instanceof T.Mesh && o.material.vertexColors) o.material = projection;
  });
  const scan = halo(root, 0, 1, -6, 0.85, teal);
  const mirror = joint(root, 5, 0, -7);
  const dial = joint(root, 0, 0.92, -4);
  if (lab) {
    part(dial, "post", blue, 0, 0, 0, 0.86, 0.18, 0.86, 0, Math.PI / 2);
    box(0, 0.16, 0.11, 0.1, 0.34, 0.09, brass, dial);
  }
  if (lab) {
    desk(-4, -6);
    // The station and the table model share the blue trim of the feather.
    box(-4.1, 1.08, -5.43, 1.36, 0.39, 0.38, milk);
    box(-4.1, 1.18, -5.22, 1.38, 0.07, 0.03, blue);
    box(-4.1, 1.32, -5.43, 1.44, 0.08, 0.46, oak);
    for (let j = 0; j < 5; j++)
      box(-4.59 + j * 0.246, 1.09, -5.218, 0.15, 0.12, 0.021, ink);
    for (const x of [-4.49, -3.71])
      part(
        fixed,
        "post",
        ink,
        x,
        0.91,
        -5.43,
        0.25,
        0.42,
        0.25,
        0,
        Math.PI / 2,
      );
    for (const x of [-6, 6]) {
      const blueprint = halo(root, x, 3, -8, 1.17, teal);
      blueprint.rotation.x = 0.01;
      for (let j = 0; j < 7; j++) {
        const a = (tau * j) / 7;
        part(
          fixed,
          "dot",
          brass,
          x + 1.17 * Math.cos(a),
          3 + 1.17 * Math.sin(a),
          -8,
          0.32,
          0.57,
          0.32,
        );
      }
    }
    label(-4, -6, "Observatory", 2.4);
    desk(4, -6);
    disc(0, -6, 3);
    halo(root, 0, 0.04, -6, 1.4);
    for (let i = 0; i < 7; i++) {
      const a = (i * tau) / 7;
      crystal(3 * Math.cos(a), -6 + 3 * Math.sin(a));
    }
    box(5, 1.5, -7.4, 3, 3.1, 0.18, ink);
    box(5, 1.5, -7.25, 2.8, 2.9, 0.1, blue);
    part(mirror, "knit", ink, 0, 1, 0, 0.94, 2, 0.6);
    part(mirror, "round", milk, 0, 1.8, 0.17, 0.58, 0.73, 0.39);
    for (const s of [-1, 1])
      part(mirror, "round", ink, s * 0.11, 1.85, 0.36, 0.09, 0.05, 0.06);
    part(fixed, "knit", "#39bbff", -4.7, 1.44, -5.55, 0.22, 0.92, 0.08, -0.42);
    for (let i = 0; i < 5; i++) {
      box(3.45 + i * 0.25, 1, -5.65, 0.24, 0.26, 0.26, oak);
      part(fixed, "roof", brass, 3.45 + i * 0.25, 1.19, -5.65, 0.3, 0.17, 0.3);
    }
    part(fixed, "post", milk, 4, 1.75, -5.75, 0.54, 0.09, 0.54, 0, Math.PI / 2);
    box(4, 1.83, -5.68, 0.04, 0.2, 0.06, ink);
    crystal(2.6, -4);
    label(2.6, -4, "Pull");
    label(0, -4, "Q · Dial");
    label(5, -7, "Monitor", 3.35);
  }
  batch(fixed);
  batch(field);
  batch(motion);
  batch(lift);
  const motes = Array.from({ length: low ? 22 : 68 }, (_, i) =>
    part(
      root,
      "dot",
      i % 3 ? milk : color,
      Math.sin(4 * i) * 9,
      0,
      Math.cos(3 * i) * 8,
      0.04 + (i % 4) * 0.016,
    ),
  );
  root.position.x = 1000;
  parent.add(root);
  let t = 0,
    power = 0;
  return {
    update(
      dt: number,
      f: Frame | undefined,
      stage: number,
      step: number,
      rewind: number,
      echo: boolean,
      matched: number,
    ) {
      t += still ? 0 : dt;
      const s = campaign.getCampaignState(),
        intro = f?.scene === "S06c" ? f.time : -1,
        film = f?.scene === "S07" ? f.time : -1;
      const ready = s.clues.includes("conductor");
      power = Math.min(1, power + dt * (ready ? 1 : 0));
      light.intensity = hub ? 4 + power * 30 : 16 + step * 5;
      motion.rotation.y = t * 0.05;
      motes.forEach((a, i) => (a.position.y = (i * 0.891 + t * 0.24) % 8));
      signs.visible = !f;
      for (const sign of signs.children) {
        const distance = Math.hypot(
          sign.position.x + 1000 - p.x,
          sign.position.z - p.z,
        );
        if (sign instanceof T.Sprite)
          sign.material.opacity = distance > 10 ? 0.58 : 1;
      }
      for (let i = 0; i < 3; i++) {
        const online = s.clues.includes(
          (["wiring", "coolant", "conductor"] as const)[i],
        );
        wireTracks[i].visible = hub && (online || (!i && echo));
        const u = (t * 0.58) % 1;
        current[i].position.set(
          [-4, 4, 0][i] * (1 - u),
          0.17,
          i < 2 ? 5 - u : 4 - 8 * u,
        );
        current[i].visible = online;
      }
      if (hub) {
        labAccess!.visible = s.clues.includes("record") || s.stage === "MQ12";
        anchor!.visible =
          s.guardians.includes("nemu") && !s.tutorials.includes("dreamwalking");
        rings.forEach((r, i) => {
          r.material.color.set(
            s.memories.includes(memories[i].id) ? brass : teal,
          );
          r.material.opacity = s.tutorials.includes("dreamwalking") ? 1 : 0.1;
        });
        capsule.position.y = 2 + Math.min(6, Math.max(0, intro - 1) * 1.6);
        capsule.visible = !s.cinematics.includes("S06c");
        rotor.rotation.z = ready ? t : rewind * 5;
        rotor.rotation.x = ready ? 0 : rewind * 0.86;
      }
      const unfold = Math.min(1, Math.max(0, (intro - 4) / 5));
      field.visible = n === 7 || unfold > 0;
      if (hub) {
        field.scale.setScalar(unfold);
        fixed.rotation.y = still ? 0 : unfold * 0.33;
      }
      awake?.(
        t,
        hub
          ? ready
            ? s.cinematics.includes("S06c")
              ? 1
              : Math.min(1, Math.max(0, (intro - 6) / 3))
            : -1
          : step === 3
            ? 1
            : -1,
      );
      lamps.forEach(
        (a, i) =>
          (a.material.opacity =
            n === 5
              ? matched & (1 << i)
                ? 1
                : echo
                  ? 0.66
                  : 0.05
              : placed.indexOf(i) < step
                ? 1
                : 0.18),
      );
      if (n === 2) markers.forEach((a) => (a.visible = echo));
      if (n === 0 && stage > 0)
        for (let i = 0; i < 10; i++)
          motes[i].position.set(
            -4 + 0.32 * Math.sin(t + i),
            1.1 + ((t + i * 0.26) % 2.6),
            5,
          );
      if (n === 0) rotor.rotation.z = stage >= 2 ? 0 : rewind * Math.PI;
      if (n === 1)
        lift.rotation.y = still
          ? stage >= 2
            ? 0
            : 0.38
          : T.MathUtils.damp(lift.rotation.y, stage >= 2 ? 0 : 0.38, 3, dt);
      if (n === 2) {
        lift.rotation.z = stage >= 2 ? 0 : rewind * 0.42;
        motion.rotation.x = (p.x - 1000) * 0.17;
      }
      if (n === 4) lift.position.y = step === 3 ? 0 : -3;
      if (n === 6) lift.position.y = stage ? 4 : 4 * (1 - rewind);
      paths.position.y = (n === 3 ? stage >= 2 : step === 3) ? 0.052 : -3;
      dial.visible = film < 0;
      dial.rotation.z = stage * -2;
      mirror.visible = film >= 36 && film < 41;
      scan.visible = film >= 0 && film < 12;
      scan.position.y = film % 2;
      if (hologram) {
        hologram.root.position.set(0, 0, -6);
        hologram.root.visible = film >= 0;
        projection.emissiveIntensity = Math.max(0.06, 1 - film * 0.12);
        projection.opacity = Math.min(1, 0.18 + film * 0.1);
        hologram.move(t, 0);
        hologram.root.rotation.y =
          Math.PI * (1 - Math.min(1, Math.max(0, film / 8)));
      }
    },
    dispose() {
      projection.dispose();
      root.traverse((o) => {
        if (
          o instanceof T.Mesh &&
          o.material.vertexColors &&
          !(o instanceof T.InstancedMesh)
        )
          o.geometry.dispose();
      });
      releaseWater(root);
    },
  };
}
