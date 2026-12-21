import * as T from "three";
// Cross sections run from muzzle to tail stock. Fins use the same loft
// with a swept leading edge and independent chord and thickness.
export function celestial(low: boolean) {
  const root = new T.Group(),
    body = new T.Group();
  root.add(body);
  const skin = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.48,
    emissive: "#22679d",
    emissiveIntensity: 0.52,
    transparent: true,
    opacity: 0.93,
    side: T.DoubleSide,
  });
  const pearl = new T.MeshBasicMaterial({ color: "#bdffff" }),
    eye = new T.MeshBasicMaterial({ color: "#10234f" });
  type Ring = [number, number, number, number, number];
  function loft(rows: Ring[], fin = false) {
    const n = low ? 12 : 24,
      steps = (rows.length - 1) * (low ? 3 : 6);
    const paths = rows[0].map(
      (_, k) =>
        new T.CatmullRomCurve3(
          rows.map((v, i) => new T.Vector3(i, v[k], 0)),
          false,
          "catmullrom",
          0.42,
        ),
    );
    const pos: number[] = [],
      colors: number[] = [],
      faces: number[] = [];
    for (let i = 0; i <= steps; i++) {
      const [x, y, z, w, h] = paths.map((c) => c.getPoint(i / steps).y);
      for (let j = 0; j < n; j++) {
        const a = (j * 2 * Math.PI) / n,
          s = Math.sin(a),
          q = Math.cos(a);
        pos.push(x + (fin ? w * q : 0), y + s * h, z + (fin ? 0 : w * q));
        const c = new T.Color("#234892").lerp(
          new T.Color("#4ce0ff"),
          0.48 * (1 - s),
        );
        if (s < -0.4)
          c.lerp(
            new T.Color("#daffff"),
            Math.min(0.92, (-s - 0.4) * 1.65) * (fin ? 0.65 : 0.96),
          );
        if (fin && i > steps * 0.7)
          c.lerp(new T.Color("#e6ffff"), (i / steps - 0.7) * 3);
        colors.push(c.r, c.g, c.b);
        const k = i * n + j,
          b = i * n + ((j + 1) % n);
        if (i < steps) faces.push(k, b, k + n, b, b + n, k + n);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
    geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geo.setIndex(faces);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, skin);
    body.add(mesh);
    return mesh;
  }
  const torso = loft([
    [19, 0.55, 0, 0.01, 0.01],
    [18, 0.5, 0, 2.1, 1.05],
    [15, 0.38, 0, 3.65, 2.47],
    [10, 0.12, 0, 4.64, 3.6],
    [5, 0, 0, 4.86, 4.12],
    [0, 0, 0, 4.36, 3.85],
    [-7, 0.07, 0, 2.88, 2.67],
    [-13, 0.31, 0, 1.57, 1.54],
    [-19, 0.21, 0, 0.73, 0.96],
    [-22, 0, 0, 0.4, 0.3],
  ]);
  const base = torso.geometry.attributes.position.array.slice();
  const flukes: T.Mesh[] = [],
    fins: T.Mesh[] = [];
  const gem = new T.SphereGeometry(1, 10, 7);
  function bead(x: number, y: number, z: number, r: number, m = pearl) {
    const b = new T.Mesh(gem, m);
    b.position.set(x, y, z);
    b.scale.setScalar(r);
    body.add(b);
    return b;
  }
  const threads = new T.LineBasicMaterial({
    color: "#8aedff",
    transparent: true,
    opacity: 0.74,
  });
  function line(points: number[][]) {
    const g = new T.BufferGeometry().setFromPoints(
      new T.CatmullRomCurve3(points.map((v) => new T.Vector3(...v))).getPoints(
        32,
      ),
    );
    body.add(new T.Line(g, threads));
  }
  for (const s of [-1, 1]) {
    const wing = loft(
      [
        [0, 0, 0, 1.15, 0.51],
        [-0.7, 0, s * 2, 2.07, 0.59],
        [-2.4, -0.85, s * 5, 1.64, 0.42],
        [-5, -1.45, s * 8, 1.02, 0.29],
        [-8, -1.12, s * 10, 0.06, 0.045],
      ],
      true,
    );
    wing.position.set(7, -1.15, 3.6 * s);
    fins.push(wing);
    const tail = loft(
      [
        [0, 0, 0, 1.18, 0.49],
        [-0.32, 0.05, s * 1.65, 2.35, 0.45],
        [-1.6, 0.32, s * 4.9, 1.94, 0.34],
        [-3.5, 0.76, s * 7.3, 1.1, 0.25],
        [-5.4, 1.38, s * 8.8, 0.02, 0.02],
      ],
      true,
    );
    tail.position.x = -21;
    flukes.push(tail);
    bead(11.5, 0.04, s * 4.49, 0.39, eye);
    bead(11.62, 0.12, s * 4.8, 0.159);
    line([
      [18.97, 0.41, 0],
      [18, 0.06, s * 2.05],
      [15, -0.46, s * 3.55],
      [12, -0.84, s * 4.26],
      [9, -0.89, s * 4.67],
    ]);
    for (let i = 0; i < 6; i++) {
      const a = i * 0.197;
      line([
        [17.8, -0.62 * Math.cos(a) + 0.03, s * 2.25 * Math.sin(a)],
        [14, -2.93 * Math.cos(a) + 0.3, s * 4 * Math.sin(a)],
        [9, -3.87 * Math.cos(a) + 0.11, s * 4.8 * Math.sin(a)],
        [5, -4.15 * Math.cos(a), s * 4.9 * Math.sin(a)],
        [1, -4 * Math.cos(a), s * 4.57 * Math.sin(a)],
      ]);
    }
    const pattern = [
      [9, 1, 4.62],
      [6, 1.74, 4.46],
      [3, 0.58, 4.76],
      [0, 1.04, 4.25],
      [-3, 0.14, 3.84],
      [-5, 0.87, 3.31],
    ];
    line(pattern.map(([x, y, z]) => [x, y, s * z]));
    for (const [x, y, z] of pattern) bead(x, y, z * s, 0.135);
    for (let i = 0; i < 6; i++)
      bead(
        14 + i * 0.65,
        2.61 - i * 0.26,
        s * (1.97 - i * 0.21),
        0.16 - i * 0.012,
      );
  }
  loft([
    [-5, 2.9, 0, 0.57, 0.05],
    [-7, 3.06, 0, 0.47, 0.8],
    [-9, 3.63, 0, 0.19, 0.49],
    [-10, 4.28, 0, 0.01, 0.01],
  ]);
  const dust = new T.BufferGeometry(),
    coords = new Float32Array((low ? 110 : 360) * 3);
  dust.setAttribute("position", new T.BufferAttribute(coords, 3));
  const glitter = new T.PointsMaterial({
    color: "#95ecff",
    size: 0.16,
    transparent: true,
    opacity: 0.85,
    blending: T.AdditiveBlending,
    depthWrite: false,
  });
  const trail = new T.Points(dust, glitter);
  trail.frustumCulled = false;
  body.add(trail);
  const glow = new T.PointLight("#60cfff", 550, 72);
  glow.position.set(0, -5, 2);
  root.add(glow);
  return {
    root,
    update(t: number) {
      const u = t - 17;
      root.position.set(
        3.45 * u,
        20 + Math.sin(u * 0.26) * 2 - 25 * T.MathUtils.smoothstep(t, 24, 30),
        -28 - 0.22 * u * u,
      );
      body.rotation.z =
        0.08 * Math.cos(u * 0.29) - 0.35 * T.MathUtils.smoothstep(t, 23, 28);
      body.rotation.y = 0.025 * u;
      body.rotation.x = 0.2 * Math.sin(t * 0.42);
      const beat = Math.sin(t * 1.32),
        attr = torso.geometry.attributes.position;
      for (let i = 0; i < attr.count; i++) {
        const x = base[i * 3],
          k = Math.max(0, -x / 21);
        attr.setY(i, base[i * 3 + 1] + 3.5 * k * k * beat);
      }
      attr.needsUpdate = true;
      flukes.forEach((f) => {
        f.position.y = beat * 3.5;
        f.rotation.z = -0.32 * beat;
        f.rotation.x = 0.53 + 0.16 * Math.cos(t * 0.7);
      });
      fins.forEach(
        (f, i) =>
          (f.rotation.x = (i ? 1 : -1) * (0.29 + 0.27 * Math.sin(t * 0.84))),
      );
      for (let i = 0; i < coords.length; i += 3) {
        const a = (i * 0.618 + t * 0.23) % 1;
        coords[i] = -13 - a * 32;
        coords[i + 1] = Math.sin(i * 47 + t * 0.5) * (1 + a * 6);
        coords[i + 2] = Math.cos(i * 21) * (1 + a * 9);
      }
      dust.attributes.position.needsUpdate = true;
    },
    dispose() {
      root.removeFromParent();
      root.traverse((m) => {
        if (m instanceof T.Mesh || m instanceof T.Line) m.geometry.dispose();
      });
      [skin, pearl, eye, threads, dust, glitter].forEach((m) => m.dispose());
    },
  };
}
