import * as T from "three";
import { part, cream, green, ink, wood } from "./art";
import { height, houses, port, river } from "./layout";

// Layered silhouettes on an irregular ring beyond the playable valley.
export function ridges(live: T.Group) {
  const materials: T.MeshBasicMaterial[] = [];
  for (let layer = 0; layer < 3; layer++) {
    const vertices: number[] = [],
      colors: number[] = [],
      indices: number[] = [];
    const base = new T.Color(["#91b7a8", "#a1bfc1", "#b9d1d3"][layer]);
    for (let i = 0; i <= 192; i++) {
      const a = (i * Math.PI) / 96;
      const r = 300 + layer * 50 + 11 * Math.sin(6 * a + layer);
      const h =
        28 +
        layer * 17 +
        12 * Math.sin(9 * a + layer) +
        16 * Math.sin(4 * a - 2 * layer) +
        4 * Math.cos(23 * a) +
        1.9 * Math.sin(33 * a);
      const depth = 1 - 0.84 * Math.max(Math.cos(a), 0) ** 3;
      for (let j = 0; j < 4; j++) {
        const f = j / 3,
          R = r + f * 47;
        vertices.push(
          Math.sin(a) * R,
          (h * depth + 18) * f - 18,
          Math.cos(a) * R,
        );
        const c = base
          .clone()
          .lerp(new T.Color("#e1eeea"), Math.pow(1 - f, 2) * 0.92)
          .multiplyScalar(0.985 + 0.04 * Math.sin(14 * a));
        colors.push(c.r, c.g, c.b);
        if (i > 0 && j > 0) {
          const n = i * 4 + j;
          indices.push(n - 5, n - 4, n, n - 5, n, n - 1);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(indices);
    const m = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        vertexColors: true,
        side: T.DoubleSide,
        fog: false,
      }),
    );
    materials.push(m.material);
    m.renderOrder = -1;
    live.add(m);
  }
  const blue = new T.Color("#384f73");
  return (night: number) => {
    for (const m of materials) m.color.set("#ffffff").lerp(blue, night);
  };
}

export function landmarks(r: T.Group, trim: T.Group) {
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
  ) => part(r, "box", c, x, y, z, w, h, d, a);
  const post = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => part(r, "post", c, x, y, z, w, h);
  const stone = "#a9967d",
    red = "#ad5240";
  // Mill plinth, service gallery, lintels and opposing doors.
  for (const y of [0.29, 3.38, 6.2, 9.74])
    post(y < 1 ? stone : wood, -105, y, -86, 6.03, y < 1 ? 0.58 : 0.24);
  post("#a6724b", -105, 6.21, -86, 6.91, 0.19);
  post(wood, -105, 7.44, -86, 6.16, 0.13);
  for (const k of [-1, 1]) {
    const z = -86 + 2.91 * k;
    box(wood, -105, 1.28, z, 1.59, 2.54, 0.27);
    box(red, -105, 1.22, z + 0.15 * k, 1.27, 2.22, 0.08);
    for (let j = 0; j < 5; j++)
      box(wood, -105.52 + j * 0.26, 1.22, z + 0.204 * k, 0.05, 2.19, 0.051);
    for (let j = 0; j < 2; j++) {
      const y = 4.81 + j * 3.35;
      box(wood, -105, y, z, 1.28, 1.66, 0.24);
      box("#68929c", -105, y, z + 0.15 * k, 1.01, 1.44, 0.11);
      box(cream, -105, y, z + 0.24 * k, 0.081, 1.41, 0.06);
      box(cream, -105, y, z + 0.24 * k, 1, 0.09, 0.06);
    }
    box(wood, -105, 2.79, z, 2.37, 0.23, 1.44);
    for (let j = 0; j < 4; j++)
      part(
        trim,
        "post",
        "#cc9851",
        -109 - (j % 2),
        0.55 + Math.floor(j / 2) * 1.08,
        -89 + 0.38 * k,
        1.07,
        0.75,
        1.07,
        0,
        Math.PI / 2,
      );
  }
  // Harbor lantern gallery and beach path.
  for (const y of [12.58, 15.56, 18.58, 20.92, 22.99])
    post(ink, -63, y, 165, y > 20 ? 4.24 : 3.92, 0.182);
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 8;
    post(ink, -63 + 2 * Math.sin(a), 21.43, 165 + 2 * Math.cos(a), 0.083, 1.12);
    box(
      ink,
      -63 + 2 * Math.sin(a),
      21.97,
      165 + 2 * Math.cos(a),
      0.84,
      0.084,
      0.08,
    ).rotation.y = a;
  }
  post(ink, -63, 25.65, 165, 0.089, 2.1);
  box(red, -62.21, 26.24, 165, 1.59, 0.71, 0.06);
  for (let i = 0; i < 18; i++) {
    const z = 169.88 + i * 0.586,
      y = height(-63, z);
    box(
      i % 2 ? "#ae794b" : "#bc905c",
      -63,
      y + 0.079,
      z,
      2.4,
      0.138,
      0.562,
    ).rotation.x = 0.071;
    if (i % 4 === 0)
      for (const k of [-1, 1]) {
        post(wood, -63 + k * 1.28, y + 0.48, z, 0.18, 1.02);
        post(cream, -63 + k * 1.28, y + 0.85, z, 0.21, 0.13);
      }
  }
  for (let j = 0; j < 5; j++) {
    const x = -67.4 + j * 0.48,
      z = 173 + j * 0.36;
    part(r, "dot", "#998d77", x, height(x, z) + 0.078, z, 1.14, 0.98, 0.91);
  }
  // Street trees mark the station boulevard. Keep the crossing clear.
  for (const x of [75, 86, 110, 123, 139, 156, 184, 204])
    for (const k of [-1, 1]) {
      const z = k * 6.46;
      box(stone, x, 0.24, z, 1.81, 0.47, 1.71);
      box(cream, x, 0.48, z, 1.91, 0.099, 1.84);
      post(wood, x, 1.98, z, 0.21, 3.4);
      for (let i = 0; i < 4; i++)
        part(
          r,
          "orb",
          i % 2 ? "#729947" : "#4b865e",
          x + Math.sin(i * 4) * 0.57,
          3.48 + 0.4 * i,
          z + Math.cos(i * 4) * 0.54,
          2.35,
          2.72,
          2.23,
        );
    }
  for (const h of houses) {
    if (h.x <= 70 || h.z < -105 || h.name) continue;
    const { x, z, floors } = h;
    if (x % 2) {
      for (let f = 1; f < floors; f++) {
        const y = 3.2 * f;
        box("#e8cfac", x, y, z + 4.11, 7.51, 0.17, 1.28);
        box("#455967", x, y + 0.65, z + 4.62, 7.26, 0.87, 0.12);
        box(cream, x, y + 1.11, z + 4.62, 7.26, 0.07, 0.16);
        for (const k of [-1, 1])
          part(
            trim,
            "dot",
            "#538252",
            x + k * 2.76,
            y + 1.13,
            z + 4.29,
            1.03,
            0.85,
            0.71,
          );
      }
    } else {
      for (const k of [-1, 1])
        box(
          "#597577",
          x + k * 0.78,
          floors * 1.6,
          z + 3.68,
          0.29,
          floors * 3.2,
          0.24,
        );
    }
  }
  for (const x of [130, 169]) {
    for (const k of [-1, 1])
      box(ink, x + k * 2.2, 1.46, -5.72, 0.13, 2.94, 0.13);
    box(green, x, 2.91, -5.78, 5.24, 0.12, 2.43);
    box("#b56a45", x, 0.54, -6, 3.66, 0.22, 0.57);
    box(cream, x - 2, 1.71, -5.82, 1.06, 1.14, 0.21);
    for (let i = 0; i < 4; i++)
      box(green, x - 2, 2 - i * 0.2, -5.68, 0.77, 0.06, 0.081);
  }
  const [x, z] = port;
  for (const k of [-1, 1]) {
    const X = x + k * 5,
      Y = height(X, z - 4);
    post(wood, X, Y + 2.83, z - 4, 0.123, 5.76);
    part(
      r,
      "cone",
      k === 1 ? "#c95b40" : green,
      X + 0.78,
      Y + 5.37,
      z - 4,
      0.94,
      1.53,
      0.1,
      -Math.PI / 2,
    );
  }
  // Low, irregular lines of willow foliage along the riverbank.
  for (const z of [-83, -41, -16, 17, 52, 85, 121, 156]) {
    const X = river(z) - 12.73;
    post(wood, X, 2.15, z, 0.48, 4.37);
    for (let i = 0; i < 9; i++) {
      const a = (i * Math.PI * 2) / 9,
        u = X + 1.84 * Math.sin(a),
        v = z + 1.84 * Math.cos(a);
      part(
        r,
        "orb",
        i % 2 ? "#90ac52" : "#5c9551",
        u,
        4.38 + Math.sin(a),
        v,
        2.67,
        2.92,
        2.63,
      );
      for (let j = 0; j < 4; j++)
        part(
          trim,
          "dot",
          "#77a444",
          u + Math.sin(a + j * 0.42),
          3.76 + 0.62 * Math.sin(i + j),
          v + Math.cos(a + j * 0.42),
          0.53,
          3.32,
          0.59,
        );
    }
  }
}
