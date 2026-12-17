import * as T from "three";
import { height } from "./layout";
import { part, wood } from "./art";
import { state } from "./state";

const shade = new T.DataTexture(new Uint8Array(64 * 64 * 4), 64, 64);
for (let j = 0; j < 4096; j++) {
  const r = Math.hypot((j % 64) - 31.5, Math.floor(j / 64) - 31.5) / 32;
  shade.image.data!.set(
    [55, 32, 43, Math.round(154 * Math.max(0, 1 - r * r) ** 3)],
    j * 4,
  );
}
shade.magFilter = T.LinearFilter;
shade.needsUpdate = true;
const patch = new T.PlaneGeometry().rotateX(-Math.PI / 2);
const shadowMat = new T.MeshBasicMaterial({
  map: shade,
  depthWrite: false,
  transparent: true,
});
export function footShadow(group: T.Group, w: number) {
  const m = new T.Mesh(patch, shadowMat);
  m.scale.set(w, 1, w * 0.73);
  group.add(m);
  return (x: number, y: number, z: number) => {
    m.position.set(x, height(x, z) + 0.057, z);
    m.visible = y - height(x, z) < 1.5 && state().menu !== "Welcome";
    m.rotation.x = Math.atan((height(x, z - 0.4) - height(x, z + 0.4)) / 0.8);
  };
}

export function gardens(r: T.Group, detail: T.Group, live: T.Group) {
  let seed = 7;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const spots: T.Matrix4[] = [];
  function shadow(x: number, y: number, z: number, w: number, d: number) {
    spots.push(new T.Matrix4().makeScale(w, 1, d).setPosition(x, y, z));
  }
  function finish() {
    const mesh = new T.InstancedMesh(patch, shadowMat, spots.length);
    spots.forEach((m, i) => mesh.setMatrixAt(i, m));
    live.add(mesh);
  }
  function flowers(x: number, z: number, n: number, w: number) {
    const y = height(x, z),
      inTown = Math.abs(x) < 29 && Math.abs(z) < 16;
    const palette =
      random() > 0.5
        ? ["#ed6659", "#ffbb70", "#fff0b3"]
        : ["#d55b78", "#ff9ea2", "#ffe3c2"];
    if (inTown) {
      part(r, "box", "#ae8264", x, y + 0.14, z, w + 0.22, 0.28, 1.1);
      part(r, "box", "#efc698", x, y + 0.29, z, w + 0.34, 0.13, 1.22);
    }
    for (let i = 0; i < n; i++) {
      const X = x + (random() - 0.5) * w * 0.93,
        Z = z + (random() - 0.5) * 0.81,
        Y = height(X, Z) + (inTown ? 0.32 : 0);
      const h = 0.22 + random() * 0.26;
      part(
        r,
        "dot",
        i % 3 ? "#517f40" : "#81a640",
        X,
        Y + 0.12,
        Z,
        0.52,
        h + 0.23,
        0.54,
      );
      part(detail, "dot", palette[i % 3], X, Y + h, Z, 0.17, 0.15, 0.18);
      if (inTown) {
        part(detail, "dot", "#ffcf63", X, Y + h + 0.048, Z + 0.058, 0.084);
        for (const k of [-1, 1])
          part(
            detail,
            "dot",
            "#90b44e",
            X + k * 0.11,
            Y + h - 0.089,
            Z,
            0.14,
            0.26,
            0.11,
            -k * 0.76,
          );
      }
    }
  }
  function crown(x: number, z: number, h: number, pink: boolean) {
    const y = height(x, z),
      town = Math.abs(x) < 30 && Math.abs(z) < 32;
    const A = town ? Math.max(h, 7.3) : h;
    const leaves = pink
      ? ["#c86877", "#e2818c", "#f8a6a3", "#ffc7be"]
      : random() > 0.52
        ? ["#38654c", "#568340", "#7ba54c", "#a4c95e"]
        : ["#2d634d", "#458460", "#72aa59", "#acd767"];
    const bend = random() > 0.5 ? 1 : -1;
    part(
      r,
      "post",
      "#6b4334",
      x,
      y + A * 0.21,
      z,
      h * 0.077,
      A * 0.47,
      h * 0.076,
      -bend * 0.078,
    );
    part(r, "cone", wood, x, y + 0.59, z, h * 0.137, 1.7, h * 0.112);
    for (const k of [-1, 1]) {
      part(
        r,
        "post",
        wood,
        x + A * (k * 0.1 + bend * 0.016),
        y + A * 0.485,
        z,
        0.27,
        A * 0.35,
        0.29,
        -k * 0.63,
      );
      part(
        detail,
        "post",
        wood,
        x + A * (k * 0.149 + bend * 0.016),
        y + A * 0.574,
        z + 0.33,
        0.136,
        h * 0.26,
        0.15,
        -k * 0.3,
        0.56,
      );
    }
    const base = town ? 0.67 : 0.585;
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + z,
        u = Math.sqrt(i / 9),
        rad = u * h * 0.278,
        sz = h * (0.505 - u * 0.19);
      const X = x + Math.cos(a) * rad,
        Z = z + Math.sin(a) * rad,
        Y = y + A * (base + 0.18 - 0.185 * u) + random() * 0.39;
      part(
        r,
        "orb",
        leaves[i < 3 ? 2 : 1],
        X,
        Y,
        Z,
        sz * 1.26,
        sz * 0.94,
        sz * 1.24,
        a,
      );
      for (let j = 0; j < 5; j++) {
        const b = a + j * 2.39,
          scale = sz * (0.28 + 0.26 * random()),
          v = random();
        part(
          detail,
          "dot",
          leaves[v < 0.3 ? 0 : v < 0.55 ? 1 : v < 0.81 ? 2 : 3],
          X + Math.cos(b) * sz * 0.48,
          Y + (v - 0.46) * sz * 0.69,
          Z + Math.sin(b) * sz * 0.48,
          scale * 1.15,
          scale * 0.85,
          scale,
          b,
        );
      }
    }
    if (y === 0) shadow(x, 0.049, z, h * 0.94, h * 0.77);
    if (town) {
      for (let j = 0; j < 32; j++) {
        const a = j * 2.4,
          d = 0.7 + random() * 2.65;
        part(
          detail,
          "dot",
          pink ? "#f6a49e" : "#c2b478",
          x + Math.cos(a) * d,
          0.044,
          z + Math.sin(a) * d,
          0.067 + random() * 0.087,
          0.018,
          0.086,
        );
      }
    }
  }
  return { finish, flowers, crown, shadow };
}
