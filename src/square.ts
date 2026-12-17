import * as T from "three";
import { part, ink, wood, cream, green, shapes } from "./art";

export function square(r: T.Group, live: T.Group) {
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    rx = 0,
  ) => part(r, "box", c, x, y, z, w, h, d, a, rx);
  const brass = "#cc9146",
    slate = "#6e8584";
  function ring(
    radius: number,
    y: number,
    width: number,
    h: number,
    n: number,
    c: string[],
  ) {
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      box(
        c[i % c.length],
        Math.sin(a) * radius,
        y,
        Math.cos(a) * radius,
        2 * Math.tan(Math.PI / n) * radius - 0.012,
        h,
        width,
      ).rotation.y = a;
    }
  }
  ring(2.72, 0.746, 0.46, 0.181, 32, ["#efdab9", "#e3c6a2", "#f6ddba"]);
  ring(2.77, 0.257, 0.21, 0.13, 32, ["#be9872"]);
  ring(3.32, 0.036, 0.74, 0.016, 48, ["#c6ad98", "#be9c85"]);
  ring(3.83, 0.037, 0.26, 0.016, 64, [slate, "#a4ae9f"]);
  ring(4.09, 0.036, 0.21, 0.016, 64, ["#f6d3ab"]);
  ring(6.38, 0.036, 0.22, 0.015, 88, [slate, "#c7ab92"]);
  for (const j of [0, 1]) {
    for (const y of [1.47, 1.59, 1.72])
      part(
        r,
        "post",
        y === 1.59 ? brass : "#e3c8a3",
        0,
        y + j,
        0,
        2.59 - j * 1.29 + (y - 1.6) * 2,
        0.126,
      );
    part(r, "post", brass, 0, 1.03 + j, 0, 0.95 - j * 0.34, 0.13);
  }
  for (let j = 0; j < 12; j++) {
    const a = (Math.PI * j) / 6;
    part(
      r,
      "post",
      brass,
      5 + Math.sin(a) * 1.076,
      10 + Math.cos(a) * 1.076,
      -18.989,
      0.116,
      0.055,
      0.116,
      0,
      Math.PI / 2,
    );
  }
  for (const h of [7.75, 8.12, 11.78, 12.13])
    box(h > 12 ? green : wood, 5, h, -21, 4.47, 0.21, 4.15);
  for (const k of [-1, 1]) {
    box(wood, 5 + k * 1.81, 9.93, -19.096, 0.17, 3.68, 0.21);
    for (let i = -3; i <= 3; i++)
      box(wood, 5 + i * 0.55, 11.56, -18.99, 0.16, 0.46, 0.45);
    for (const z of [-7, 7])
      for (const x of [5.2, 14.2, 22.2]) {
        for (const u of [-1, 1])
          box(ink, k * x + u * 0.177, 3.49, z + 0.166, 0.035, 0.71, 0.039);
        for (const y of [0.49, 2.86, 3.12, 3.82, 4.24])
          part(
            r,
            "post",
            brass,
            k * x,
            y,
            z,
            y === 4.24 ? 0.12 : y < 3 ? 0.26 : 0.52,
            0.077,
          );
      }
    for (const x of [5.91, 8.09]) {
      box(ink, k * x, 0.79, 8.72, 0.109, 0.82, 0.12);
      box(ink, k * x, 0.71, 9, 0.12, 0.46, 0.094);
      box(wood, k * x, 0.95, 9, 0.14, 0.08, 0.76);
    }
    for (const x of [5.3, 9.13]) {
      box(slate, k * x, 0.038, 0, 0.165, 0.015, 31.92);
      box("#f8d9b3", k * (x + 0.16), 0.038, 0, 0.12, 0.015, 31.92);
    }
    for (let j = 0; j < 12; j++) {
      const x = k * (4.5 + j * 0.87);
      box("#cfaf94", x, 0.041, 14, 0.85, 0.014, 0.39);
    }
  }
  // Chalkboard, flower pots and a counter of loaves.
  for (const [x, z] of [
    [-4.42, -11.84],
    [12, -10.8],
    [-10.3, -9.9],
  ]) {
    for (const k of [-1, 1])
      box(wood, x, 0.67, z + k * 0.205, 1.04, 1.36, 0.091, 0, k * -0.27);
    box("#2e5047", x, 0.71, z + 0.254, 0.9, 1.11, 0.064, 0, -0.27);
    for (let j = 0; j < 5; j++)
      box(
        j === 0 ? "#f9ce6d" : cream,
        x,
        1.05 - j * 0.164,
        z + 0.208 + j * 0.046,
        0.61 - (j % 3) * 0.12,
        j === 0 ? 0.072 : 0.026,
        0.036,
        0,
        -0.27,
      );
  }
  for (const x of [
    -17, -9, -5.54, 1.58, 6.45, 13.48, 17.57, 18.78, 23.28, 24.5,
  ]) {
    const z = x < -8 ? -10.5 : x < 2 ? -12.6 : x < 15 ? -11.67 : -10.37;
    part(r, "post", "#b96641", x, 0.36, z, 0.71, 0.68);
    part(r, "post", "#e19760", x, 0.64, z, 0.84, 0.16);
    for (let j = 0; j < 8; j++) {
      const a = j * 2.4;
      part(
        r,
        "orb",
        j % 2 ? "#7d9d46" : "#437750",
        x + 0.191 * Math.cos(a),
        0.96,
        z + 0.191 * Math.sin(a),
        0.25,
        0.76,
        0.24,
        Math.sin(a) * 0.67,
      );
      if (x > 15)
        part(
          r,
          "dot",
          j % 2 ? "#ff9780" : "#ffeab4",
          x + 0.27 * Math.cos(a),
          1.19 + 0.154 * Math.sin(j),
          z + 0.27 * Math.sin(a),
          0.24,
        );
    }
  }
  for (let i = 0; i < 3; i++) {
    const x = -16.04 + i * 0.74;
    box("#875136", x, 0.53, -10.64, 0.71, 1, 0.83);
    for (let j = 0; j < 4; j++) {
      box("#c78b4d", x, 0.24 + j * 0.22, -10.2, 0.72, 0.14, 0.058);
      part(
        r,
        "orb",
        i % 2 ? "#df9141" : "#eeb966",
        x - 0.27 + j * 0.168,
        1.16,
        -10.68,
        0.185,
        0.31,
        0.69,
        0.12,
        -0.19,
      );
    }
  }
  const mat = new T.MeshStandardMaterial({
    color: "#b5eff2",
    roughness: 0.24,
    emissive: "#255461",
  });
  const drops = new T.InstancedMesh(shapes.dot, mat, 288);
  drops.boundingSphere = new T.Sphere(new T.Vector3(0, 1.9, 0), 3);
  live.add(drops);
  const m = new T.Object3D();
  return (t: number) => {
    for (let j = 0; j < 288; j++) {
      const a = (Math.floor(j / 24) * Math.PI) / 6,
        f = (t * 0.87 + (j % 24) / 24) % 1,
        d = 0.56 + f * 1.72;
      m.position.set(
        Math.sin(a) * d,
        2.84 + f * 1.78 - f * f * 3.83,
        Math.cos(a) * d,
      );
      m.rotation.set(-Math.atan2(1.78 - 7.66 * f, 1.72), a, 0, "YXZ");
      m.scale.set(0.069, 0.072, 0.092 + f * f * 0.14);
      m.updateMatrix();
      drops.setMatrixAt(j, m.matrix);
    }
    drops.instanceMatrix.needsUpdate = true;
  };
}
