import * as T from "three";
import { part, batch, joint, shapes } from "./art";
import { human, pet } from "./actors";
import { state } from "./state";
import { railSound, announcement } from "./sound";
export function rollingStock(coach: T.Group) {
  const teal = "#216561",
    gold = "#efb969",
    oak = "#934e38",
    cream = "#ffebbf",
    iron = "#352e40";
  const box = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => part(g, "box", c, x, y, z, w, h, d);
  for (let i = -2; i <= 0; i++) {
    const x = i * 11;
    box(coach, iron, x, -0.23, 0, 10.7, 0.45, 3.75);
    box(coach, teal, x, 0.36, 0, 10.64, 0.8, 4);
    box(coach, cream, x, 2.57, 0, 10.7, 0.23, 4);
    box(coach, "#46505a", x, 2.79, 0, 10.85, 0.24, 4.16);
    for (const s of [-1, 1]) {
      box(coach, teal, x + s * 5.16, 1.4, 0, 0.28, 2.1, 4);
      for (const y of [0.2, 0.64, 2.46])
        box(coach, gold, x, y, s * 2.01, 10.65, 0.052, 0.04);
      for (const a of [-4.82, -2.05, 0.0 + 1.97, 4.82]) {
        box(coach, cream, x + a, 1.61, s * 1.95, 0.24, 1.78, 0.12);
        box(coach, oak, x + a, 1.61, s * 1.87, 0.16, 1.78, 0.06);
      }
      for (const a of [-4, -3, 3, 4])
        part(
          coach,
          "post",
          iron,
          x + a,
          -0.43,
          s * 1.42,
          0.8,
          0.4,
          0.8,
          0,
          Math.PI / 2,
        );
    }
  }
  // Brass rimmed lamps, divided windshield and front apron.
  box(coach, teal, 5.34, 1.28, 0, 0.16, 2.64, 4);
  box(coach, gold, 5.44, 1.73, 0, 0.08, 1.18, 3.57);
  box(coach, iron, 5.5, 0.03, 0, 0.42, 0.48, 3.92);
  for (const s of [-1, 1]) {
    box(coach, "#48415a", 5.5, 1.73, 0.86 * s, 0.06, 1.02, 1.58);
    box(coach, "#bb8480", 5.54, 2.11, 0.86 * s, 0.02, 0.13, 1.58);
    part(coach, "round", gold, 5.46, 0.7, 1.31 * s, 0.29, 0.54, 0.54);
    part(coach, "round", "#ffffda", 5.55, 0.7, 1.31 * s, 0.24, 0.42, 0.42);
  }
  for (let i = -2; i <= 0; i++) {
    const x = i * 11;
    for (const s of [-1, 1]) {
      box(coach, cream, x, 0.94, s * 1.98, 10.5, 0.37, 0.08);
      box(coach, teal, x, 2.36, s * 1.98, 10.5, 0.2, 0.1);
      for (const a of s < 0 && i === 0
        ? [-3.45, -0.9, 3.45]
        : [-3.45, -0.9, 0.94, 3.45])
        box(coach, oak, x + a, 1.67, s * 1.98, 0.054, 1.29, 0.06);
      for (const a of [-4, 0, 4])
        box(coach, "#657078", x + a, 3, 0, 1.53, 0.24, 1.7);
    }
  }
}
export function train(scene: T.Scene) {
  const root = joint(scene),
    coach = joint(root),
    land = joint(root);
  const teal = "#216561",
    gold = "#efb969",
    oak = "#934e38",
    cream = "#ffebbf",
    iron = "#352e40";
  const box = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => part(g, "box", c, x, y, z, w, h, d);
  const sun = new T.DirectionalLight("#ffcb88", 2.45);
  sun.position.set(4, 4, -6);
  root.add(sun, new T.HemisphereLight("#ffe1d6", "#df9278", 1.65));
  const sky = new T.Mesh(
    new T.SphereGeometry(310, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      fog: false,
      vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec3 v;void main(){vec3 n=normalize(v);float r=distance(n,normalize(vec3(.14,.115,-1.)));vec3 c=mix(vec3(1.,.56,.24),vec3(.85,.26,.32),smoothstep(.02,.27,n.y));c=mix(c,vec3(.14,.14,.43),smoothstep(.18,.58,n.y));c+=vec3(1.,.64,.25)*exp(-7.*r)+vec3(.9,.9,.68)*(1.-smoothstep(.046,.048,r));gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  root.add(sky);
  rollingStock(coach);
  // Open window bays, brass rails and slatted luggage shelves.
  for (let j = -6; j <= 6; j++)
    box(coach, j % 2 ? oak : "#aa6244", 0, 0.77, j * 0.29, 10, 0.04, 0.28);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 6; j++)
      box(
        coach,
        j % 2 ? oak : "#af7046",
        0,
        0.86 + j * 0.063,
        1.91 * s,
        10,
        0.059,
        0.08,
      );
    for (const y of [1.22, 2.24])
      box(coach, oak, 0, y, s * 1.86, 10, 0.09, 0.19);
    for (let j = 0; j < 5; j++)
      box(coach, gold, 0, 2.22, s * (1.27 + 0.13 * j), 10, 0.045, 0.065);
    for (const x of [-4, -2, 2, 4]) {
      box(coach, oak, x, 2.29, s * 1.57, 0.06, 0.25, 0.65);
      box(
        coach,
        x === 2 ? "#993d32" : teal,
        x + 0.48,
        2.35,
        s * 1.57,
        0.8,
        0.22,
        0.48,
      );
      for (const k of [0.26, 0.7])
        box(coach, gold, x + k, 2.35, s * 1.57, 0.042, 0.235, 0.49);
    }
    for (const x of [-3.3, -0.47, 3.35]) {
      box(coach, oak, x, 1.29, s * 1.09, 0.13, 1.11, 1.43);
      for (const z of [0.74, 1.43]) {
        box(coach, teal, x + 0.103, 1.48, s * z, 0.13, 0.82, 0.66);
        box(coach, "#34827a", x + 0.43, 1.12, s * z, 0.82, 0.17, 0.68);
        box(coach, cream, x + 0.18, 1.81, s * z, 0.035, 0.23, 0.55);
        for (const y of [1.32, 1.54])
          part(coach, "round", gold, x + 0.173, y, s * z, 0.025, 0.045, 0.045);
      }
      box(coach, oak, x + 0.38, 1.02, s * 1.09, 0.82, 0.075, 1.43);
      box(coach, oak, x + 0.3, 0.9, s * 1.09, 0.45, 0.22, 1.2);
    }
  }
  // Passenger floor sits above the chassis.
  batch(coach);
  const hero = human(root, state().s),
    buddy = pet(root, state().s.pet);
  hero.root.position.set(0.04, 0.87, -1.41);
  hero.root.rotation.y = Math.PI / 2;
  buddy.root.position.set(0.04, 1.21, -0.73);
  const ground = "#b7ac58";
  box(land, ground, 0, -1, 0, 450, 0.23, 300);
  for (const s of [-1, 1]) box(land, iron, 0, -0.8, s * 1.42, 240, 0.14, 0.12);
  for (let j = 0; j < 3; j++)
    for (let i = -11; i <= 11; i++) {
      const h = 12 + Math.sin(i * 7 + j * 3) * 6 + j * 4;
      part(
        land,
        "orb",
        ["#90617b", "#9d748b", "#b67e88"][j],
        i * 17,
        -5,
        -65 - j * 32,
        48,
        h,
        33,
      );
    }
  for (let i = -8; i < 9; i++)
    part(
      land,
      "orb",
      "#ffc5a0",
      i * 19,
      17 + 8 * Math.sin(i * 56),
      -95,
      26,
      1.6,
      6,
    );
  batch(land);
  const layers = [0, 1, 2].map((j) => {
    const g = joint(root);
    for (let i = -40; i < 40; i++) {
      const x = i * 3;
      if (!j) {
        for (const side of [-1, 1]) {
          box(g, "#937455", x, -0.83, side * 2.15, 3, 0.12, 0.58);
          for (let n = 0; n < 4; n++) {
            const z = side * (3.4 + n * 0.65 + Math.sin(i * 41 + n) * 0.42);
            part(
              g,
              "orb",
              n % 2 ? "#9ca845" : "#808742",
              x + n * 0.61,
              -0.86,
              z,
              1.7,
              0.48 + 0.25 * Math.sin(i * 6 + n),
              1.2,
            );
            part(
              g,
              "dot",
              n % 2 ? "#fff4b0" : "#ff9b4a",
              x + n * 0.61,
              -0.54,
              z,
              0.14,
            );
          }
        }
        box(g, oak, x, -0.86, 0, 0.26, 0.09, 3.9);
        if (i % 10 === 0) {
          box(g, oak, x, 1.6, -6, 0.16, 5, 0.16);
          box(g, iron, x, 3.7, -6, 0.12, 0.13, 2.3);
          box(g, iron, x, 3.78, -6, 30, 0.025, 0.025);
        }
      } else {
        const z = -j * 17 + Math.sin(i * 14) * 4;
        box(
          g,
          ["#c8ae54", "#e3a24e", "#9da94d"][Math.abs(i) % 3],
          x,
          -0.87,
          -j * 18,
          2.97,
          0.16,
          17,
        );
        if (i % 3 === 0) {
          box(g, oak, x, 0.25, z, 0.26, 2, 0.26);
          part(
            g,
            "orb",
            i % 2 ? "#698049" : "#cd713e",
            x,
            1.72,
            z,
            2.6,
            3 + Math.cos(i),
            2.6,
          );
        }
        if (j === 2 && i % 7 === 0) {
          box(g, cream, x, 0.7, z, 4, 3, 3);
          part(g, "roof", oak, x, 2.8, z, 5, 1.6, 4);
          for (const a of [-1, 1])
            box(g, gold, x + a, 1, z + 1.52, 0.72, 0.8, 0.08);
        }
      }
    }
    if (j === 1) box(g, "#6996aa", 0, -0.75, -25, 240, 0.06, 6);
    batch(g);
    return g;
  });
  const platform = joint(root);
  box(platform, "#958683", 0, -0.5, -5, 28, 1, 5);
  for (let i = -12; i <= 12; i += 4)
    box(platform, oak, i, 1.8, -5, 0.19, 3.6, 0.19);
  box(platform, teal, 0, 3.62, -5, 28, 0.26, 5);
  box(platform, cream, 0, 2, -6, 11, 4, 3);
  part(platform, "roof", oak, 0, 4.8, -6, 13, 2, 6);
  batch(platform);
  const plaque = document.createElement("canvas");
  plaque.width = 512;
  plaque.height = 96;
  const brush = plaque.getContext("2d")!;
  brush.fillStyle = teal;
  brush.fillRect(0, 0, 512, 96);
  brush.fillStyle = cream;
  brush.font = "bold 55px Georgia";
  brush.textAlign = "center";
  brush.fillText("K O M O R E B I", 256, 68);
  const texture = new T.CanvasTexture(plaque);
  texture.colorSpace = T.SRGBColorSpace;
  const sign = new T.Mesh(
    new T.PlaneGeometry(5, 0.94),
    new T.MeshBasicMaterial({ map: texture }),
  );
  sign.position.set(0, 2.66, -2.64);
  platform.add(sign);
  const glint = new T.Mesh(
    shapes.orb,
    new T.MeshBasicMaterial({ color: "#fff6c2" }),
  );
  glint.scale.set(3, 0.5, 0.6);
  glint.rotation.z = 0.23;
  root.add(glint);
  const fog = scene.fog;
  scene.fog = new T.Fog("#ffb792", 20, 164);
  return {
    update(t: number, line: string | undefined, paused: boolean) {
      const distance = 8 * t - 0.45 * Math.max(0, t - 26) ** 2;
      layers.forEach(
        (g, i) => (g.position.x = -((distance * [1, 0.82, 0.51][i]) % 60)),
      );
      platform.position.x = 245 - distance;
      const wake = T.MathUtils.smoothstep(t, 10, 11.5);
      hero.move(t, 0, "Sit", 1 - wake, 0.93 * wake);
      buddy.move(t, t < 10.6 ? "Sleep" : "Sit");
      buddy.root.rotation.y = 1.45 + 1.54 * wake;
      root.rotation.z = 0.003 * Math.sin(t * 3);
      glint.visible = t > 24 && t < 27;
      glint.position.set(-22 + (t - 24) * 4, 18 - (t - 24) * 5, -103);
      railSound(paused ? -1 : t);
      announcement(line, paused);
    },
    dispose() {
      announcement(undefined, false);
      railSound(-1);
      scene.fog = fog;
      root.removeFromParent();
      const shared = new Set(Object.values(shapes));
      root.traverse((o) => {
        if (o instanceof T.InstancedMesh) {
          o.dispose();
          o.material.dispose();
        }
        if (o instanceof T.Mesh && !shared.has(o.geometry))
          o.geometry.dispose();
      });
      texture.dispose();
      sign.material.dispose();
      sky.material.dispose();
      glint.material.dispose();
    },
  };
}
