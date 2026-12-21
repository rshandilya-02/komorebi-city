import * as T from "three";
import { part, joint, shapes } from "./art";
export function fox(parent: T.Group) {
  const root = joint(parent),
    body = joint(root),
    head = joint(body, 0, 1.17, 0.43),
    tail = joint(body, 0, 0.65, -0.6);
  const fur = "#fff1b9",
    white = "#fffcea",
    blue = "#327eae",
    gold = "#fbb945",
    ink = "#162655";
  const glow = new T.MeshBasicMaterial({ color: "#dcffff" }),
    wing = new T.MeshStandardMaterial({
      color: "#96edff",
      emissive: "#319ac9",
      transparent: true,
      opacity: 0.52,
      depthWrite: false,
    });
  const legs: T.Group[] = [],
    ears: T.Group[] = [],
    wings: T.Group[] = [],
    plume: T.Group[] = [];
  part(body, "round", fur, 0, 0.7, 0, 0.64, 0.68, 1.47);
  part(body, "knit", white, 0, 0.88, 0.43, 0.7, 0.95, 0.63, 0, 0.27);
  part(head, "round", fur, 0, 0, 0, 0.94, 0.8, 0.88);
  part(head, "round", white, 0, -0.14, 0.33, 0.54, 0.32, 0.56);
  part(head, "round", ink, 0, -0.058, 0.59, 0.156, 0.104, 0.12);
  for (const s of [-1, 1]) {
    const ear = joint(head, s * 0.29, 0.28, 0);
    ears.push(ear);
    part(ear, "cone", blue, 0, 0.21, 0, 0.42, 0.71, 0.34);
    part(ear, "cone", gold, 0, 0.21, 0.071, 0.29, 0.53, 0.23);
    part(ear, "cone", white, 0, 0.18, 0.12, 0.18, 0.35, 0.18);
    part(
      head,
      "round",
      blue,
      s * 0.23,
      0.019,
      0.341,
      0.25,
      0.26,
      0.084,
      s * 0.38,
    );
    part(head, "round", ink, s * 0.217, 0.013, 0.376, 0.18, 0.225, 0.087);
    part(
      head,
      "round",
      "#69cee0",
      s * 0.217,
      -0.025,
      0.409,
      0.121,
      0.12,
      0.032,
    );
    part(head, "round", white, s * 0.196, 0.055, 0.427, 0.056);
    for (let j = 0; j < 3; j++)
      part(
        head,
        "cone",
        white,
        s * (0.39 - j * 0.04),
        -0.074 - j * 0.07,
        0.14,
        0.19,
        0.37,
        0.15,
        -s * (1.41 + j * 0.31),
      );
    const w = joint(body, s * 0.24, 0.91, 0.06);
    wings.push(w);
    for (let j = 0; j < 5; j++) {
      const feather = new T.Mesh(shapes.round, wing);
      w.add(feather);
      feather.position.set(
        s * (0.48 - j * 0.043),
        0.45 - j * 0.067,
        -0.28 - j * 0.16,
      );
      feather.scale.set(0.215, 1.48 - 0.12 * j, 0.175);
      feather.rotation.set(-0.25 - j * 0.16, 0, -s * (0.69 + j * 0.07));
    }
    for (const z of [-0.46, 0.43]) {
      const leg = joint(body, s * 0.194, 0.63, z);
      legs.push(leg);
      part(leg, "knit", z < 0 ? fur : white, 0, -0.18, 0, 0.232, 0.56, 0.253);
      part(leg, "knit", blue, 0, -0.46, 0, 0.14, 0.35, 0.15);
      part(leg, "post", gold, 0, -0.41, 0, 0.159, 0.06);
      part(leg, "round", white, 0, -0.583, 0.04, 0.175, 0.13, 0.26);
    }
  }
  const star = new T.Mesh(shapes.dot, glow);
  star.scale.set(0.108, 0.208, 0.09);
  star.position.set(0, 0.19, 0.393);
  head.add(star);
  let base = tail;
  for (let i = 0; i < 12; i++) {
    base = joint(base, 0, 0, -0.128);
    plume.push(base);
    const w = 0.15 + 0.44 * Math.sin(((i + 0.4) / 12) * Math.PI);
    part(
      base,
      "round",
      i < 3 ? blue : i === 3 ? gold : i < 8 ? fur : white,
      0,
      0,
      0,
      w,
      w,
      0.45,
    );
  }
  return {
    root,
    update(t: number, walk = false) {
      body.position.y = 0.036 * Math.sin(t * 2.5) + 0.07;
      head.rotation.y = 0.135 * Math.sin(t * 1.41);
      head.rotation.z = 0.063 * Math.sin(t * 1.67);
      plume.forEach((a, i) => {
        a.rotation.x = 0.074 + 0.08 * Math.sin(t * 2 - i * 0.36);
        a.rotation.y = 0.092 + 0.122 * Math.cos(t * 1.5 - i * 0.27);
      });
      legs.forEach(
        (l, i) =>
          (l.rotation.x = walk
            ? 0.48 * Math.sin(10 * t + (i === 0 || i === 3 ? 0 : Math.PI))
            : 0),
      );
      wings.forEach((w, i) => (w.rotation.x = 0.17 * Math.sin(2.3 * t)));
      ears.forEach(
        (e, i) =>
          (e.rotation.z =
            (i ? 1 : -1) *
            (-0.31 - 0.19 * Math.max(0, Math.sin(t * 3 + i)) ** 8)),
      );
    },
    dispose() {
      glow.dispose();
      wing.dispose();
    },
  };
}
