import * as T from "three";
import { joint, part, batch } from "./art";
import { celestial } from "./whale";
import { notes, pattern, reservoir } from "./campaign/lake";
import type { Frame } from "./campaign/timeline";
import type { Id } from "./campaign/ids";
const gold = "#ffca72",
  sea = "#64ffec",
  slate = "#335068",
  tile = "#71969d",
  milk = "#fff1c3",
  wood = "#784650";
export function plate(
  o: T.Group,
  x: number,
  y: number,
  z: number,
  text: string,
  w = 2,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 104;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#103447";
  ctx.fillRect(0, 0, 512, 104);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 500, 92);
  ctx.fillStyle = milk;
  ctx.font = "bold 52px Georgia";
  ctx.textAlign = "center";
  ctx.fillText(text, 256, 69, 478);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  const m = new T.Sprite(new T.SpriteMaterial({ map }));
  m.position.set(x, y, z);
  m.scale.set(w, w * 0.203, 1);
  o.add(m);
  return m;
}
export function halo(
  o: T.Group,
  x: number,
  y: number,
  z: number,
  r: number,
  color = sea,
) {
  const a = new T.Mesh(
    new T.RingGeometry(0.92, 1, 40),
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      depthWrite: false,
    }),
  );
  a.rotation.x = -Math.PI / 2;
  a.position.set(x, y, z);
  a.scale.setScalar(r);
  o.add(a);
  return a;
}
export function ghost(o: T.Group, x: number, z: number) {
  const a = joint(o, x, 0, z);
  const mat = new T.MeshBasicMaterial({
    color: "#aaffff",
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
  });
  part(a, "round", sea, 0, 1.55, 0, 0.48);
  part(a, "knit", sea, 0, 0.91, 0, 0.54, 0.86, 0.4);
  for (const i of [-1, 1]) {
    part(a, "knit", sea, i * 0.15, 0.37, 0, 0.19, 0.74, 0.21);
    part(
      a,
      "knit",
      sea,
      0.34 * i,
      1.14,
      0.12,
      0.14,
      0.65,
      0.16,
      i === 1 ? -0.9 : 0.25,
    );
  }
  a.children.forEach((v) => ((v as T.Mesh).material = mat));
  return a;
}
export function arch(o: T.Group, x: number, z: number) {
  for (const i of [-1, 1]) {
    part(o, "post", slate, x + i * 2.2, 2, z, 0.8, 4);
    for (const y of [0.3, 3.65])
      part(o, "box", tile, x + i * 2.2, y, z, 1.2, 0.5, 1.2);
    part(o, "post", gold, x + i * 2.2, 3.25, z, 0.9, 0.14);
  }
  part(o, "box", tile, x, 4, z, 6, 0.55, 1.4);
  part(o, "roof", slate, x, 4.54, z, 6.8, 0.65, 2);
  part(o, "dot", sea, x, 4, z + 0.8, 0.72);
}
export function releaseWater(root: T.Group) {
  root.removeFromParent();
  root.traverse((o) => {
    if (o instanceof T.InstancedMesh) {
      o.dispose();
      o.material.dispose();
    }
    if (o instanceof T.Sprite) {
      o.material.map?.dispose();
      o.material.dispose();
    }
    if (
      o instanceof T.Points ||
      (o instanceof T.Mesh && o.material instanceof T.MeshBasicMaterial)
    ) {
      o.material.dispose();
      if (
        o instanceof T.Points ||
        o.geometry instanceof T.RingGeometry ||
        (o.geometry instanceof T.SphereGeometry &&
          o.geometry.parameters.radius > 1)
      )
        o.geometry.dispose();
    }
  });
}
export function sunken(parent: T.Group, low: boolean) {
  const root = joint(parent),
    fixed = new T.Group(),
    coral = new T.Group();
  const dome = new T.Mesh(
    new T.SphereGeometry(105, 24, 12),
    new T.MeshBasicMaterial({ side: T.BackSide, color: "#083351" }),
  );
  root.add(dome);
  const stone = (
    x: number,
    z: number,
    w: number,
    d: number,
    y = -0.28,
    o = fixed,
  ) => {
    part(o, "box", slate, x, y - 0.3, z, w, 0.78, d);
    for (let i = 0; i < w; i += 1.5)
      for (let j = 0; j < d; j += 1.5)
        part(
          o,
          "box",
          Math.sin(i * 9 + j) > 0 ? tile : "#629095",
          x - w / 2 + i + 0.72,
          y + 0.14,
          z - d / 2 + j + 0.72,
          1.46,
          0.26,
          1.46,
        );
  };
  stone(0, 18.5, 13.5, 12);
  stone(0, 0, 15, 16.5);
  stone(0, -17.5, 16.5, 9);
  stone(0, -31.5, 15, 9);
  stone(14, 0, 9, 7.5);
  const links = [
    [0, 10.5, 6, 6],
    [0, -10.5, 6, 6],
    [0, -24.5, 7.5, 6],
    [8.5, 0, 3, 7.5],
  ].map(([x, z, w, d]) => {
    const a = joint(root);
    if (z === -24.5) {
      for (let row = 0; row < 3; row++)
        stone(x, z + 2 - 2 * row, w, 1.5, -0.28, a);
    } else stone(x, z, w, d, -0.28, a);
    batch(a);
    a.position.y = -2.1;
    return a;
  });
  arch(fixed, 0, 23);
  arch(fixed, 0, -13);
  arch(fixed, 0, -36);
  plate(root, 0, 3.35, 23, "Drowned Street", 3);
  plate(root, 0, 2.9, -13, "Bell Chamber", 3);
  plate(root, 0, 3.2, -36, "Sanctuary", 3);
  const water: T.Mesh = part(root, "box", sea, 0, -0.38, -6, 100, 0.2, 112);
  water.material = new T.MeshBasicMaterial({
    color: "#237c91",
    transparent: true,
    opacity: 0.69,
    depthWrite: false,
  });
  const flood: T.Mesh = part(root, "box", sea, 0, 0, 10.5, 5, 0.18, 5);
  flood.material = water.material;
  for (const x of [-2.8, 2.8]) {
    part(fixed, "box", slate, x, 0.42, 12.6, 0.56, 2.6, 0.65);
    for (let j = 0; j <= 6; j++)
      part(
        fixed,
        "box",
        j === 2 ? sea : milk,
        x,
        0.09 + j * 0.19,
        12.95,
        j === 2 ? 0.62 : 0.3,
        0.06,
        0.085,
      );
  }
  const gauges = [-2.8, 2.8].map((x) =>
    part(root, "dot", gold, x, 0.5, 13.06, 0.26),
  );

  const tide: T.Mesh = part(root, "box", sea, 0, 0, -25, 25, 0.15, 9);
  tide.material = water.material;
  for (let i = 0; i < 28; i++) {
    const x = (i % 2 ? 1 : -1) * (i < 14 ? 11.4 : 22),
      z = 21 - ((i >> 1) % 7) * 7.6,
      h = 4 + (i % 4);
    if (x > 0 && Math.abs(z) < 6) continue;
    const a = joint(fixed, x, -1, z);
    a.rotation.y = x > 0 ? -Math.PI / 2 : Math.PI / 2;
    part(
      a,
      "box",
      ["#dcb996", "#8bafb1", "#c0847a"][i % 3],
      0,
      h / 2,
      0,
      6,
      h,
      6,
    );
    part(a, "gable", milk, 0, h, 0, 6, 2.2, 6);
    for (const s of [-1, 1]) {
      part(
        a,
        "box",
        i % 2 ? wood : slate,
        s * 1.68,
        h + 0.92,
        0,
        4.4,
        0.32,
        7,
        -s * 0.62,
      );
      part(a, "box", wood, s * 2.83, h / 2, 3, h * 0.05, h, 0.3);
      for (let y = 2.2; y < h; y += 2.35) {
        part(a, "box", slate, 1.8 * s, y, 3, 1.45, 1.56, 0.26);
        for (const k of [-1, 1])
          part(
            a,
            "box",
            i % 4 ? gold : sea,
            1.8 * s + 0.33 * k,
            y,
            3.14,
            0.53,
            1.22,
            0.08,
          );
        part(a, "box", wood, s * 1.8, y - 0.84, 3.18, 1.7, 0.12, 0.42);
      }
    }
    part(a, "box", wood, 0, 1.6, 3, 1.5, 3, 0.24);
    part(a, "roof", slate, 0, 3, 3.4, 2.7, 0.48, 1.6);
  }
  for (let i = 0; i < 120; i++) {
    const x = (i % 2 ? 1 : -1) * (7.4 + Math.sin(i * 83) * 0.66),
      z = 24 - i * 0.53;
    part(coral, "dot", slate, x, -0.38, z, 1.5, 1.7, 1.2);
    for (let j = -2; j <= 2; j++)
      part(
        coral,
        i % 4 ? "knit" : "dot",
        i % 4 ? (i % 3 ? "#d97990" : "#9b91f4") : sea,
        x + j * 0.22,
        0.52,
        z,
        0.25,
        1.35 + Math.sin(i * 5 + j),
        0.32,
        -j * 0.28,
      );
    if (i % 13 === 0) {
      const l = joint(fixed, x, 0, z);
      l.rotation.z = 0.24 * Math.sin(i);
      part(l, "post", slate, 0, 1.55, 0, 0.14, 3.1);
      part(l, "post", milk, 0, 3.32, 0, 0.48, 0.64);
      part(l, "cone", slate, 0, 3.86, 0, 0.94, 0.54);
    }
  }
  for (const x of [-6, 5]) {
    for (const k of [-1, 1]) {
      const wheel = halo(root, x, 0.49, 18 + 0.77 * k, 0.49, gold);
      wheel.rotation.y = 1.57;
      wheel.rotation.x = 0;
      wheel.rotation.z = 1.57;
      part(
        fixed,
        "box",
        wood,
        x,
        0.84,
        18 + k * 0.44,
        0.09,
        0.1,
        1.2,
        0,
        k * 0.72,
      );
    }
    part(fixed, "post", slate, x, 1.09, 17.35, 0.1, 1.17);
    part(fixed, "box", gold, x, 1.6, 17.35, 0.79, 0.08, 0.12);
  }
  for (let i = 0; i < 3; i++) {
    part(
      fixed,
      "post",
      i === 1 ? gold : slate,
      0,
      i * 0.55 + 0.24,
      0,
      3.5 - i,
      0.51,
    );
    part(fixed, "post", sea, 0, i * 0.55 + 0.51, 0, 3.24 - i, 0.09);
  }
  part(fixed, "round", milk, 0, 2, 0, 0.86);
  for (const x of [-5, 5]) {
    part(fixed, "box", slate, x, 0.48, -6, 1.52, 1, 1.52);
    part(fixed, "cone", tile, x, 2, -6, 1.36, 2.35);
    part(fixed, "orb", milk, x, 3.1, -6, 0.7);
  }
  plate(root, 0, 2.88, 0, "Sunken Plaza", 3);
  for (const z of [-3.8, 3.8])
    for (let j = 0; j < 3; j++) {
      const x = 11 + j * 2.7;
      for (let k = 0; k < 5; k++) {
        part(fixed, "box", wood, x, 0.2 + k * 0.76, z, 2.7, 0.12, 0.9);
        for (let b = 0; b < 10; b++)
          part(
            fixed,
            "box",
            [tile, wood, milk, gold][(k + b) % 4],
            x - 1.18 + b * 0.26,
            0.54 + k * 0.76,
            z,
            0.21,
            0.61,
            0.74,
            b % 3 ? 0.02 : 0.23,
          );
      }
      part(fixed, "box", wood, x - 1.31, 1.8, z, 0.13, 3.7, 1);
    }
  part(fixed, "box", wood, 15, 0.5, 0, 2.6, 1, 1.72);
  for (let j = 0; j < 6; j++)
    part(fixed, "box", milk, 15, 1 + j * 0.034, 0, 1.6, 0.03, 1.2).rotation.y =
      0.14 * Math.sin(j);
  plate(root, 14.9, 2, 0, "Valley Gazette", 2.6);
  const doors = joint(root);
  part(doors, "box", slate, 8, 1.76, 0, 0.54, 4, 7);
  for (let i = -3; i <= 3; i++)
    part(doors, "post", gold, 7.68, 1.8, i, 0.12, 3.5);
  plate(root, 6.7, 2, 0, "Archive →", 2);
  const surge: T.Mesh = part(root, "box", sea, 8, 0.83, 0, 2.4, 0.1, 6.9);
  surge.material = water.material;
  const current = part(root, "box", sea, 6, 0.045, 0, 0.13, 0.05, 4);
  const sparks = Array.from({ length: 10 }, (_, i) =>
    part(
      root,
      "orb",
      sea,
      6 + Math.cos(i * 2.4),
      0.25,
      Math.sin(i * 2.4),
      0.085,
    ),
  );
  for (const x of [-1, 1])
    for (let i = 0; i < 12; i++)
      part(
        coral,
        "dot",
        i % 2 ? sea : "#88aaff",
        x * (7.5 + Math.sin(i * 27)),
        0.5,
        -26 - i,
        1,
        4 + Math.sin(i) * 3,
        1,
        x * 0.32,
      );
  const marker = halo(root, 6, 0.05, 0, 1);
  const steps = Array.from({ length: 3 }, (_, i) => {
    const x = (i - 1) * 4;
    part(fixed, "post", slate, x, 0.52, 14, 1.3, 1);
    const knob = halo(root, x, 1.28, 14, 0.58, gold);
    knob.rotation.x = 0;
    plate(root, x, 2.2, 14, ["I · 1", "II · 2", "III · 3"][i], 1.45);
    const a = joint(root, x, 0, -20),
      b = joint(root, x, 0, -34);
    for (const o of [a, b]) {
      part(o, "post", slate, 0, 0.72, 0, 0.22, 1.5);
      part(o, "cone", gold, 0, 1.42, 0, 1.5, 1.54);
      part(o, "post", gold, 0, 0.75, 0, 1.53, 0.18);
      part(o, "orb", milk, 0, 0.52, 0, 0.42);
      plate(o, 0, 2.65, 0, notes[i], 1.9);
    }
    const stream = part(root, "box", sea, x, 0.04, -31, 0.44, 0.05, 5.4);
    const gate = part(root, "post", gold, x, 0.56, -15, 1.13, 1.1);
    const spirit = ghost(root, x, -30);
    const light = halo(root, x, 0.06, -20, 1),
      end = halo(root, x, 0.06, -34, 1);
    const inlet = halo(root, x, 0.06, -28.7, 0.92);
    return { knob, gate, spirit, light, end, inlet, stream };
  });
  plate(root, 3.2, 1.1, 16.9, "VI  −  drains  =  II", 3);
  const memoryRings = notes.map((_, i) =>
    halo(root, (i - 1) * 4, 0.08, -30, 1),
  );
  const lost = plate(
    root,
    14.75,
    2.67,
    -3.25,
    "Return all files · Sept 17",
    3.25,
  );
  for (let i = 0; i < 5; i++)
    part(
      fixed,
      "box",
      milk,
      12 + Math.sin(i * 2),
      0.04 + i * 0.007,
      Math.cos(i * 6),
      0.62,
      0.01,
      0.85,
    ).rotation.y = i;
  const pipes = [-1, 1].map((s, i) => {
    const x = s * 4;
    part(fixed, "post", slate, x, 0.31, 3, 2, 0.62);
    const arrow = joint(root, x, 0.7, 3);
    part(arrow, "box", sea, 0, 0, 0, 0.16, 0.08, 1.64);
    part(arrow, "cone", milk, 0, 0.06, -0.72, 0.47, 0.64, 0.47, 0, -1.57);
    const line = part(
      root,
      "box",
      sea,
      x + s * 1.22,
      0.065,
      3,
      2.8,
      0.07,
      0.21,
    );
    part(fixed, "post", slate, s * 6, 0.38, 3, 1.8, 0.75);
    const pool = part(root, "post", sea, s * 6, 0.78, 3, 1.65, 0.1);
    const hint = plate(root, x, 1.9, 3, i ? "East →" : "← West");
    const drop = part(root, "orb", milk, x, 0.93, 3, 0.22);
    return { arrow, line, pool, hint, drop };
  });
  const whale = celestial(low);
  root.add(whale.root);
  whale.root.scale.setScalar(0.58);
  const fish = Array.from({ length: low ? 6 : 16 }, (_, i) => {
    const o = joint(root);
    part(o, "orb", i % 2 ? gold : sea, 0, 0, 0, 0.84, 0.39, 0.22);
    part(o, "cone", milk, -0.49, 0, 0, 0.42, 0.46, 0.15, -1.57);
    part(o, "round", slate, 0.25, 0.05, 0.08, 0.09);
    return o;
  });
  const rays = joint(root);
  const haze = new T.MeshBasicMaterial({
    color: "#8effff",
    transparent: true,
    opacity: 0.046,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  for (let j = 0; j < 18; j++)
    (
      part(
        rays,
        "cone",
        sea,
        Math.sin(j * 42) * 9,
        10,
        22 - j * 3.5,
        4,
        27,
        3,
        -0.37,
      ) as T.Mesh
    ).material = haze;
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.Float32BufferAttribute(
        Array.from(
          { length: low ? 1200 : 3600 },
          (_, i) => Math.sin(i * 139.2) * [13, 8, 33][i % 3],
        ),
        3,
      ),
    ),
    new T.PointsMaterial({ color: "#acfff9", size: 0.075 }),
  );
  root.add(dust);
  for (const o of [fixed, coral]) {
    batch(o);
    root.add(o);
  }
  root.position.x = 700;
  const labels: T.Sprite[] = [];
  root.traverse((m) => {
    if (m instanceof T.Sprite) labels.push(m);
  });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return {
    photo(gl: T.WebGLRenderer, scene: T.Scene) {
      const cam = new T.PerspectiveCamera(
        50,
        gl.domElement.width / gl.domElement.height,
        0.05,
        800,
      );
      cam.position.set(704, 3, 7);
      cam.lookAt(700, 2, 0);
      const hidden: T.Object3D[] = [
        dust,
        rays,
        coral,
        water,
        ...fish,
        whale.root,
        ...pipes.flatMap((p) => [p.arrow, p.pool, p.line, p.drop]),
        marker,
        current,
        ...sparks,
      ];
      root.traverse((o) => {
        if (o instanceof T.Sprite) hidden.push(o);
      });
      const previous = hidden.map((o) => o.visible);
      const fog = scene.fog;
      try {
        hidden.forEach((a) => (a.visible = false));
        scene.fog = new T.Fog("#c4b6a2", 10, 49);
        gl.render(scene, cam);
        return gl.domElement.toDataURL("image/jpeg", 0.89);
      } finally {
        scene.fog = fog;
        hidden.forEach((a, i) => (a.visible = previous[i]));
      }
    },
    dispose() {
      whale.dispose();
      releaseWater(root);
    },
    update(
      t: number,
      dt: number,
      f: Frame | undefined,
      b: ReturnType<typeof reservoir>,
      has: (id: Id<"clues">) => boolean,
      vision: boolean,
      mizu: boolean,
      bond: boolean,
    ) {
      const show = f?.scene === "S04",
        past = f?.scene === "S04b";
      coral.visible = rays.visible = dust.visible = !past;
      if (reduced) t = 0;
      labels.forEach((label) => {
        label.visible = !past;
      });
      lost.visible = vision && !past;
      memoryRings.forEach((a, i) => {
        const u = ((show ? f.time : t) + i * 0.35) % 2;
        a.visible = (show && f.time > 12) || (mizu && !bond);
        a.scale.setScalar(0.3 + u);
        a.material.opacity = 1 - u / 2;
      });

      dust.position.set(0, 4 + Math.sin(t * 0.35), -6);
      rays.position.x = Math.sin(t * 0.23);
      water.position.y = -0.36 + 0.055 * Math.sin(t);
      const damp = (a: T.Object3D, y: number) =>
        (a.position.y = T.MathUtils.damp(a.position.y, y, 5, dt));
      links.forEach((a, i) =>
        damp(
          a,
          has((["lowWater", "basins", "tide", "press"] as const)[i]) ? 0 : -2.1,
        ),
      );
      damp(doors, has("press") ? -5 : 0);
      damp(surge, has("press") ? -0.6 : 0.82);
      current.rotation.y = has("press") ? Math.PI / 2 : 0;
      sparks.forEach((a, i) => {
        a.visible = bond;
        a.position.y = 0.1 + ((t * 0.65 + i * 0.13) % 1) * 1.6;
      });
      marker.scale.setScalar(0.9 + 0.14 * Math.sin(t * 4));
      damp(flood, has("lowWater") ? -0.56 : b.level * 0.19);
      gauges.forEach((a) =>
        damp(a, 0.09 + (has("lowWater") ? 2 : b.level) * 0.19),
      );
      tide.position.y = T.MathUtils.damp(
        tide.position.y,
        mizu && !has("tide")
          ? 1.1 - b.gates.filter(Boolean).length * 0.3
          : -0.5,
        0.7,
        dt,
      );
      fish.forEach((o, i) => {
        o.visible = !past;
        o.position.set(
          Math.sin(t * 0.18 + i) * 9,
          4 + (i % 5) + Math.sin(i + t) * 0.28,
          18 - i * 3.8,
        );
        o.rotation.y = Math.cos(t * 0.18 + i) > 0 ? 0 : Math.PI;
      });
      pipes.forEach(({ arrow, line, pool, hint, drop }, i) => {
        const filled = has("basins") || b.channels[i] === 3 - 2 * i;
        arrow.rotation.y =
          -Math.PI * 0.5 * (has("basins") ? 3 - 2 * i : b.channels[i]);
        pool.visible = filled;
        line.visible = !past && (filled || vision);
        drop.visible = !past;
        const phase = (t * 1.1) % 1;
        drop.position.set(
          (i ? 4 : -4) - Math.sin(arrow.rotation.y) * phase * (filled ? 2 : 1),
          0.92,
          -Math.cos(arrow.rotation.y) * phase + 3,
        );
        hint.visible = vision && !has("basins") && !past;
        arrow.position.y = 0.74 + 0.04 * Math.sin(t * 3);
      });
      steps.forEach(({ knob, gate, spirit, light, end, inlet, stream }, i) => {
        knob.material.color.set(has("lowWater") || b.valves[i] ? sea : gold);
        gate.scale.y = has("tide") || b.gates[i] ? 0.18 : 1.1;
        spirit.visible =
          (show && f.time > 13) || (mizu && !bond && (!vision || i === 1));
        stream.visible =
          bond || (has("stream") && b.flow[i]) || (vision && i === 1);
        inlet.visible = has("tide") && (!vision || i === 1 || has("stream"));
        light.visible = mizu || pattern.indexOf(i) < b.beat;
        end.visible = bond || (has("stream") && pattern.indexOf(i) < b.beat);
      });
      whale.root.visible = (show || mizu) && !past;
      if (whale.root.visible) {
        const u = show ? f.time : bond ? t * 0.4 : t;
        whale.update(15 + 3 * Math.sin(u * 0.25));
        whale.root.position.set(
          Math.sin(u * 0.35) * 5,
          8 + Math.sin(u * 0.61),
          -31 -
            (show ? 26 * (1 - T.MathUtils.smoothstep(u, 2, 9)) : 0) +
            Math.cos(u * 0.35) * 4,
        );
        whale.root.rotation.y = u * 0.35;
      }
    },
  };
}
