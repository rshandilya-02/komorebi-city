import * as T from "three";
import { height, river, houses, bridges, streets, clamp, port } from "./layout";
import { part, wood, cream, ink } from "./art";

// Vary the spacing across the valley, with a narrow strip of fine geometry
// following the river. This also removes the staircase along the banks.
export function landMesh() {
  const grid = new T.PlaneGeometry(1, 1, 124, 162).rotateX(-Math.PI / 2);
  const xyz = grid.attributes.position,
    colors = [];
  const pale = new T.Color("#e5ce94"),
    moss = new T.Color("#669254"),
    lime = new T.Color("#bace68");
  for (let j = 0; j <= 162; j++) {
    const z = -252 + (446 * j) / 162,
      R = river(z);
    for (let i = 0; i <= 124; i++) {
      const x =
        i < 72
          ? -265 + ((R + 253) * i) / 72
          : i < 84
            ? R - 12 + (i - 72) * 2
            : R + 12 + ((253 - R) * (i - 84)) / 40;
      const d = Math.abs(x - R),
        bank = clamp((9.6 - d) / 3, 0, 1),
        coast = clamp((z - 166 + 2 * Math.sin(x * 0.18)) / 6, 0, 1);
      const a =
        Math.sin(0.132 * x + 0.053 * z) * Math.cos(0.177 * z - 0.062 * x);
      const b = Math.sin(x * 0.33 + Math.sin(z * 0.4)) * Math.sin(z * 0.29);
      const c = moss
        .clone()
        .lerp(lime, 0.55 + 0.24 * a + 0.135 * b + (z < -106 ? -0.18 : 0.08));
      c.lerp(pale, Math.max(coast, bank));
      xyz.setXYZ(
        j * 125 + i,
        x,
        height(x, z) - 0.061 - Math.max(0, 7 - d) * 0.59,
        z,
      );
      colors.push(c.r, c.g, c.b);
    }
  }
  grid.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  grid.computeVertexNormals();
  const mat = new T.MeshStandardMaterial({ vertexColors: true });
  const mesh = new T.Mesh(grid, mat);
  mesh.receiveShadow = true;
  return mesh;
}

export function landscaping(r: T.Group, detail: T.Group) {
  let seed = 311;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const dot = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
  ) => part(detail, "dot", c, x, y, z, w, h, d, a);
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => part(detail, "box", c, x, y, z, w, h, d);
  const tuft = (x: number, z: number, s: number, bloom = false) => {
    const y = height(x, z);
    for (let j = 0; j < 4; j++) {
      const X = x + (random() - 0.5) * s,
        Z = z + (random() - 0.5) * s,
        h = (0.22 + 0.38 * random()) * s;
      dot(
        ["#638647", "#8db649", "#538349", "#a6be58"][j],
        X,
        y + h * 0.36,
        Z,
        0.15 * s,
        h,
        0.21 * s,
        (random() - 0.5) * 1.16,
      );
      if (bloom && j === 1)
        dot(
          random() < 0.48 ? "#ffe294" : "#fff2ce",
          X,
          y + h * 0.86,
          Z,
          0.14 * s,
          0.136 * s,
          0.14 * s,
        );
    }
  };
  for (const { x, z, name } of houses) {
    if (name || z < -105 || z > 158) continue;
    const urban = x > 70;
    // Front gardens, paths and staggered hedges give the houses a street address.
    for (let j = 0; j < 6; j++)
      box(
        j % 2 ? "#c6b69f" : "#daceb8",
        x + 0.08 * Math.sin(j),
        0.017,
        z + 4.86 + j * 0.74,
        1.36,
        0.066,
        0.67,
      );
    for (const k of [-1, 1]) {
      if (!urban) {
        for (const dx of [1.5, 4.5]) {
          box("#865b40", x + k * dx, 0.601, z + 6, 0.172, 1.2, 0.185);
          box("#dfb77e", x + k * dx, 1.21, z + 6, 0.21, 0.114, 0.21);
        }
        for (let j = 0; j < 6; j++) {
          const X = x + k * (1.79 + j * 0.52);
          part(
            r,
            "dot",
            j % 2 ? "#538345" : "#6c9947",
            X,
            0.316,
            z + 5.44,
            0.91,
            0.91 + random() * 0.5,
            0.88,
          );
          tuft(X, z + 6.32, 0.81, true);
          dot(
            j % 2 ? "#f68d86" : "#fff5d6",
            X,
            0.85,
            z + 5.21,
            0.275,
            0.235,
            0.26,
          );
        }
        for (let j = 0; j < 9; j++) {
          const Z = z + 5 - j * 1.12;
          part(
            r,
            "dot",
            j % 2 ? "#5a8c48" : "#719f50",
            x + k * 5.69,
            0.45,
            Z,
            1.62,
            1.12 + random() * 0.62,
            1.97,
          );
        }
        box("#906447", x + k * 4.67, 0.57, z + 2.17, 0.12, 1.14, 7.81);
      } else {
        for (let j = 0; j < 4; j++) {
          box(
            "#8d8076",
            x + k * 3,
            0.34,
            z + 4.61 + j * 0.58,
            1.41,
            0.68,
            0.61,
          );
          dot(
            "#477764",
            x + k * 3,
            0.92,
            z + 4.61 + j * 0.58,
            1.33,
            0.94,
            1.12,
          );
        }
        for (let j = 0; j < 5; j++)
          box(
            "#b7afa1",
            x + k * (0.98 + j * 0.85),
            0.011,
            z + 7.47,
            0.83,
            0.062,
            1.73,
          );
      }
    }
    if (!urban) {
      box("#f0ddba", x + 1.3, 1.06, z + 4.26, 0.48, 0.139, 0.036);
      box(ink, x + 1.3, 1.139, z + 4.286, 0.438, 0.04, 0.04);
    }
  }
  for (let j = 0; j < 1060; j++) {
    const x = random() * 424 - 212,
      z = random() * 373 - 210;
    if (
      (Math.abs(x) < 31 && Math.abs(z) < 18) ||
      Math.abs(river(z) - x) < 12 ||
      bridges.some((b) => Math.abs(z - b) < 4.2) ||
      streets.some((u) => Math.abs(x - u) < 4) ||
      houses.some((a) => Math.abs(x - a.x) < 5 && Math.abs(z - a.z) < 7)
    )
      continue;
    const scale = 0.55 + 0.71 * random();
    for (let n = 0; n < 4; n++)
      tuft(x + random() * 2, z + random() * 2, scale, j % 3 !== 1);
    if (j % 5 === 0)
      for (let k = 0; k < 3; k++)
        part(
          r,
          "dot",
          k % 2 ? "#57834f" : "#809b49",
          x + k * 0.68,
          height(x, z) + 0.46,
          z + random(),
          1.92,
          1.02 + random(),
          1.56,
        );
  }
  for (const street of streets) {
    for (let z = -102; z < 168; z += 2) {
      if (
        bridges.some((b) => Math.abs(z - b) < 4.9) ||
        (street === 0 && Math.abs(z) < 17)
      )
        continue;
      for (const k of [-1, 1]) {
        const x = street + 3.16 * k;
        box(
          street > 70 ? "#b3ada2" : "#c2a882",
          x,
          0.014,
          z,
          0.32,
          0.094,
          1.94,
        );
        if (random() > 0.53) tuft(x + 0.43 * k, z, 0.92, true);
      }
    }
  }
  for (const b of bridges) {
    for (let x = -212; x < 213; x += 2) {
      if (
        streets.some((u) => Math.abs(x - u) < 4) ||
        Math.abs(x - river(b)) < 10 ||
        (b === 0 && Math.abs(x) < 29)
      )
        continue;
      for (const k of [-1, 1]) {
        const z = b + k * 3.89;
        box(x > 70 ? "#c2bcae" : "#b99d7e", x, 0.021, z, 1.94, 0.101, 0.29);
        if (x > 70) box("#d5cab4", x, 0.017, z + k * 0.84, 1.96, 0.066, 1.41);
        else {
          for (let j = 0; j < 4; j++)
            dot(
              j % 2 ? "#d5b790" : "#debf91",
              x + random() * 1.89,
              0.018,
              z - k * random() * 1.32,
              0.18 + random() * 0.37,
              0.026,
              0.134 + random() * 0.178,
            );
          if (x % 4 === 0) tuft(x, z + k * 0.42, 1, true);
        }
      }
    }
  }
  // Reeds, rock shelves and lily groups around the shallows.
  for (let z = -178; z < 180; z += 2) {
    if (bridges.some((b) => Math.abs(z - b) < 5)) continue;
    for (const k of [-1, 1]) {
      const x = river(z) + 7.53 * k,
        y = height(x, z);
      if (random() > 0.37) {
        part(
          r,
          "dot",
          z % 4 ? "#899683" : "#94977e",
          x,
          y - 0.083,
          z,
          1.59,
          0.74 + random(),
          1.88,
        );
        tuft(x, z + 0.29, 1.68);
      }
      if (random() > 0.54) {
        for (let j = 0; j < 5; j++)
          dot(
            j % 2 ? "#7fa34c" : "#789355",
            x + k * random() * 0.56,
            y + 0.44,
            z + random(),
            0.127,
            1 + random() * 0.68,
            0.13,
            random() * 0.4 - 0.2,
          );
        for (let j = 0; j < 4; j++)
          dot(
            "#548657",
            x - k * (1.26 + random()),
            y - 0.066,
            z + random(),
            0.46,
            0.081,
            0.46,
          );
        dot("#ffbbb0", x - k * 1.76, y + 0.041, z + 0.5, 0.218, 0.17, 0.23);
      }
    }
  }
  for (let j = 0; j < 142; j++) {
    const x = random() * 416 - 208,
      z = 173 + random() * 15;
    if (Math.abs(x) < 5 || Math.abs(x - river(z)) < 10) continue;
    part(
      r,
      "dot",
      j % 2 ? "#ac9c7f" : "#dac090",
      x,
      height(x, z),
      z,
      0.32 + random() * 1.33,
      0.17 + random() * 0.54,
      0.81,
    );
    if (j % 2) tuft(x, z, 1.36, true);
  }
  for (const k of [-1, 1]) {
    const [x, z] = port;
    for (let j = 0; j < 28; j++)
      tuft(x + k * (7 + random() * 2.5), z + random() * 12 - 6, 1.52, true);
    box(
      wood,
      x + k * 5,
      height(x + k * 5, z - 4) + 0.48,
      z - 4,
      0.21,
      1.49,
      0.21,
    );
  }
  for (let j = 0; j < 12; j++) {
    const a = (j * Math.PI) / 6;
    part(
      detail,
      "post",
      cream,
      -105 + 2.94 * Math.cos(a),
      6.86,
      -86 + 2.94 * Math.sin(a),
      0.13,
      1.19,
    );
  }
}
