import { buildings, secrets as secretIds } from "./campaign/ids";
import { discoverSecret } from "./campaign/game";
import { ridges, landmarks } from "./landmarks";
import { landMesh, landscaping } from "./landscape";
import { gardens } from "./gardens";
import { square } from "./square";
import { elevation, plazaFloor } from "./masonry";
import { heldClock } from "./campaign/hints";
import { campaign as lakeCampaign } from "./campaign/controller";
import * as T from "three";
import {
  part,
  shapes,
  joint,
  solids,
  wood,
  cream,
  green,
  ink,
  batch,
} from "./art";
import {
  height,
  houses,
  bridges,
  streets,
  river,
  port,
  secrets,
} from "./layout";
import { state, g, p, edit, talk, toast } from "./state";
export const actions: {
  anchor: string;
  x: number;
  z: number;
  label: string;
  run: () => void;
}[] = [];
export function action(
  anchor: string,
  x: number,
  z: number,
  label: string,
  run: () => void,
) {
  actions.push({ anchor, x, z, label, run });
}
export function build(root: T.Group) {
  const r = joint(root),
    live = joint(root),
    glass = joint(root),
    trim = joint(root);
  let seed = 31;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const choose = (a: string[]) => a[Math.floor(rand() * a.length)];
  const box = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rz = 0,
    rx = 0,
  ) => part(r, "box", c, x, y, z, w, h, d, rz, rx);
  const ball = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) => part(r, "orb", c, x, y, z, w, h, d);
  const post = (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) => part(r, "post", c, x, y, z, w, h);
  function solid(x: number, z: number, w: number, h: number, d = w) {
    solids.push([x, height(x, z) + h / 2, z, w, h, d]);
  }
  function sign(x: number, y: number, z: number, label: string) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 112;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = green;
    ctx.fillRect(0, 0, 512, 112);
    ctx.fillStyle = cream;
    ctx.strokeStyle = "#e7be7a";
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 7, 496, 98);
    ctx.font = "bold 68px Georgia";
    ctx.textAlign = "center";
    ctx.fillText(label, 256, 80, 492);
    const map = new T.CanvasTexture(c);
    map.colorSpace = T.SRGBColorSpace;
    const m = new T.Mesh(
      new T.PlaneGeometry(3.15, 0.69),
      new T.MeshBasicMaterial({ map }),
    );
    m.position.set(x, y, z);
    live.add(m);
  }
  const garden = gardens(r, trim, live);
  function flowers(x: number, z: number, n = 18, w = 3) {
    garden.flowers(x, z, n, w);
    if (Math.abs(x) < 29 && Math.abs(z) < 16) solid(x, z, w + 0.22, 0.4, 1.1);
    for (let i = 0; i < n * 5; i++) rand();
  }
  function tree(x: number, z: number, pink = false, h = 5 + rand() * 3) {
    solid(x, z, h * 0.09, h * 0.65);
    garden.crown(x, z, h, pink);
    for (let i = 0; i < 7; i++) rand();
  }
  function bench(x: number, z: number) {
    const y = height(x, z);
    for (const i of [-1, 1])
      box(ink, x + i * 0.85, y + 0.27, z, 0.13, 0.54, 0.55);
    for (let i = 0; i < 3; i++)
      box("#ad6741", x, y + 0.5, z + i * 0.22 - 0.22, 2.4, 0.11, 0.204);
    box(wood, x, y + 0.86, z - 0.32, 2.4, 0.48, 0.1);
    action("bench." + x + "." + z, x, z, "Sit", () => {
      p.set(x, y + 0.13, z);
      g.face = 0;
      g.sit = true;
      g.yaw = Math.PI - 0.6;
    });
  }
  function lamp(x: number, z: number) {
    const y = height(x, z);
    post(ink, x, y + 1.72, z, 0.13, 3.44);
    post(ink, x, y + 0.26, z, 0.34, 0.52);
    part(glass, "post", cream, x, y + 3.48, z, 0.48, 0.69);
    part(r, "cone", ink, x, y + 3.99, z, 0.8, 0.48);
    post(ink, x, y + 3.13, z, 0.54, 0.13);
  }
  const roofs = ["#a9533d", "#336272", "#91534a", "#477768", "#435268"];
  houses.forEach(({ x, z, name, floors }, i) => {
    const y = height(x, z),
      h = floors * 3.2,
      roof = roofs[i % 5],
      paint = choose(["#fff0cb", "#f2c691", "#ffdfb4", "#edb497", "#dfdfbc"]);
    solid(x, z, 8.4, h + 1, 7);
    box(paint, x, y + h / 2 - 0.25, z, 8.4, h + 0.5, 7);
    box("#b58c75", x, y + 0.24, z, 8.65, 0.48, 7.24);
    elevation(r, trim, x, y, z, floors, i, name, paint, roof);
    box(wood, x, y + h, z, 9.56, 0.26, 8.38);
    box("#ab6651", x + 2, y + h + 1.4, z - 1, 0.72, 3.5, 0.8);
    box(cream, x + 2, y + h + 3, z - 1, 0.95, 0.3, 1);
    for (const k of [-1, 1]) {
      box(wood, x + 4 * k, y + h / 2, z + 3.54, 0.21, h, 0.18);
      for (let j = 0; j < floors; j++) {
        const Y = y + 1.64 + j * 3.2,
          X = x + k * 2.48;
        box(wood, X, Y, z + 3.56, 2.15, 1.99, 0.16);
        part(glass, "box", "#6297ab", X, Y, z + 3.66, 1.88, 1.73, 0.07);
        box(cream, X, Y, z + 3.73, 0.09, 1.72, 0.1);
        box(cream, X, Y + 0.22, z + 3.73, 1.88, 0.09, 0.1);
        if ((j === 0 || i % 2 === 0) && x < 70) {
          box("#875338", X, Y - 0.93, z + 3.87, 2.13, 0.29, 0.48);
          box("#b97850", X, Y - 0.83, z + 3.89, 2.24, 0.096, 0.54);
          for (let n = 0; n < 10; n++) {
            const u = X - 0.92 + 0.204 * n,
              v = Y - 0.69 + 0.07 * Math.sin(n * 6.98 + i);
            part(
              trim,
              "dot",
              n % 2 ? "#608543" : "#375d48",
              u,
              v,
              z + 3.94,
              0.42,
              0.32,
              0.45,
            );
            part(
              trim,
              "dot",
              ["#ff927c", "#fff5c4", "#e85b52", "#ffd066"][(i + (n % 3)) % 4],
              u,
              v + 0.117,
              z + 4.045,
              0.173,
            );
            if (n % 4 === 0)
              part(
                trim,
                "dot",
                "#679753",
                u,
                v - 0.23,
                z + 4.15,
                0.197,
                0.5,
                0.12,
                0.21,
              );
          }
        } else box(wood, X, Y - 0.96, z + 3.82, 2.35, 0.18, 0.5);
        part(glass, "box", "#6092a8", x + 4.21 * k, Y, z, 0.06, 1.65, 2);
        part(glass, "box", "#6092a8", X, Y, z - 3.52, 2, 1.68, 0.09);
        if (k === 1)
          box(wood, x, y + 3.15 + j * 3.2, z + 3.58, 8.5, 0.17, 0.28);
      }
    }
    box(wood, x, y + 1.28, z + 3.6, 1.58, 2.55, 0.21);
    part(glass, "box", cream, x, y + 1.72, z + 3.72, 1.12, 1, 0.08);
    ball("#ffce57", x + 0.5, y + 0.91, z + 3.78, 0.14);
    if (name) {
      for (let l = -8; l <= 8; l++) {
        box(
          l % 2 ? cream : roof,
          x + l * 0.5,
          y + 2.99,
          z + 4.29,
          0.505,
          0.15,
          1.65,
          0,
          0.29,
        );
        ball(
          l % 2 ? cream : roof,
          x + l * 0.5,
          y + 2.71,
          z + 5.06,
          0.54,
          0.45,
          0.17,
        );
      }
      sign(x, y + 3.83, z + 3.92, name);
      action(
        "enter:" + buildings[name as keyof typeof buildings],
        x,
        z + 4.35,
        "Enter " + name,
        () => enter(name),
      );
    } else {
      flowers(x - 2.6, z + 4.3, 7);
      if (x < 0) {
        for (const k of [-1, 1]) {
          solid(x + k * 3, z + 6, 3, 1, 0.12);
          for (let j = -3; j <= 3; j++)
            box(
              "#b08052",
              x + k * 3 + j * 0.45,
              y + 0.49,
              z + 6,
              0.33,
              0.98,
              0.1,
            );
          box(wood, x + k * 3, y + 0.58, z + 6, 3, 0.14, 0.17);
        }
        tree(x + 5, z + 2, i % 4 === 0);
      } else {
        box(ink, x, y + 3, z + 4, 7, 0.25, 1);
        for (let j = -7; j <= 7; j++)
          box(ink, x + j * 0.47, y + 3.6, z + 4.4, 0.057, 1.1, 0.06);
        box(ink, x, y + 4.16, z + 4.4, 7, 0.1, 0.08);
      }
      box(roof, x + 1.3, y + 1, z + 4, 0.67, 0.48, 0.49);
      post(wood, x + 1.3, y + 0.44, z + 4, 0.13, 0.9);
    }
  });
  live.add(landMesh());
  // Keep planting positions independent of terrain topology.
  for (let j = 0; j < 266 * 229; j++) rand();
  landscaping(r, trim);

  const stream = joint(live);
  for (let z = -215; z <= 195; z += 2) {
    const x = river(z),
      y = height(x, z);
    part(
      stream,
      "box",
      "#43bccc",
      x,
      y - 0.47,
      z,
      14,
      0.65,
      2.2,
      0,
      Math.atan((height(x, z - 1) - height(x, z + 1)) / 2),
    );
    part(
      stream,
      "box",
      "#a6ece4",
      x + rand() * 10 - 5,
      y - 0.13,
      z,
      0.4 + rand() * 1.8,
      0.025,
      0.09,
    );
    for (const X of [...streets, x - 10, x + 10]) {
      if (Math.abs(X - x) < 8) continue;
      const Y = height(X, z);
      box(
        X > 70 ? "#939496" : "#e4c691",
        X,
        Y - 0.11,
        z,
        streets.includes(X) ? 6 : 3,
        0.26,
        2.74,
        0,
        Math.atan((height(X, z - 1) - height(X, z + 1)) / 2),
      );
    }
  }
  part(stream, "box", "#54bdcb", 0, -2.08, 324, 810, 0.87, 266);
  for (let j = 0; j < 500; j++)
    part(
      stream,
      "box",
      "#abe8e1",
      rand() * 440 - 220,
      -1.627,
      191 + rand() * 88,
      0.6 + rand() * 4,
      0.026,
      0.14,
    );
  batch(stream);
  for (const m of stream.children) {
    const mat = (m as T.Mesh).material as T.MeshStandardMaterial;
    mat.roughness = 0.24;
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.wave = { value: 0 };
      mat.userData.wave = shader.uniforms.wave;
      shader.vertexShader =
        "uniform float wave; varying vec3 ripplePoint;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
vec4 wp=instanceMatrix*vec4(transformed,1.);
wp.y+=.038*sin(wp.z*2.+wave)*cos(wp.x*1.4+wave);
ripplePoint=wp.xyz;
vec4 mvPosition=modelViewMatrix*wp;
gl_Position=projectionMatrix*mvPosition;`,
        );
      shader.fragmentShader =
        "uniform float wave; varying vec3 ripplePoint;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `#include <color_fragment>
      vec2 st=ripplePoint.xz;
      float bankDist=abs(st.x-49.-12.*sin(st.y/33.));
      float coastDist=st.y-190.;
      float nearBank=coastDist>0.?1.-smoothstep(0.,9.,coastDist):smoothstep(3.,7.,bankDist);
      float flow=sin(1.74*st.y-wave+.6*sin(st.x*1.48+wave*.63))*.52+sin(st.y*4.7+st.x*.61-wave*1.4)*.36;
      float shine=smoothstep(.7,.86,flow);
      diffuseColor.rgb*=vec3(.85,.88,.93)+nearBank*.31+flow*.069;
      diffuseColor.rgb+=vec3(.54,.89,.89)*(.17*shine+.37*smoothstep(.92,1.,nearBank+.085*flow));`,
        );
    };
  }

  const centerSpan = joint(live);
  for (const z of bridges) {
    const x = river(z);
    for (let X = -214; X < 215; X += 2) {
      if (!z && X >= 42 && X <= 56)
        part(centerSpan, "box", "#e3c394", X, -0.112, z, 2.06, 0.25, 7.5);
      else box(X > 70 ? "#909096" : "#e3c394", X, -0.112, z, 2.06, 0.25, 7.5);
      if (X > 70 && X % 6 === 0) box(cream, X, 0.026, z, 2, 0.02, 0.15);
    }
    for (const k of [-1, 1]) {
      box(wood, x, 0.93, z + k * 3.72, 19, 0.18, 0.18);
      for (let i = -9; i <= 9; i += 3)
        post(z ? wood : cream, x + i, 0.52, z + k * 3.72, 0.27, 1.14);
    }
    for (let i = -9; i <= 9; i++)
      if (!z && Math.abs(i) < 8)
        part(centerSpan, "box", "#d6bd9e", x + i, 0.015, z, 0.96, 0.054, 7.55);
      else box(z ? "#b07951" : "#d6bd9e", x + i, 0.015, z, 0.96, 0.054, 7.55);
    for (let i = -195; i < 215; i += 21)
      if (Math.abs(i - x) > 8) lamp(i, z + 4.4);
  }
  for (let i = 0; i < 1150; i++) {
    const x = rand() * 460 - 230,
      z = rand() * 391 - 222;
    if (
      (z < -184 && Math.abs(x) < 18) ||
      secrets.some(([u, v]) => Math.hypot(x - u, z - v) < 7) ||
      Math.abs(x - river(z)) < 13 ||
      (Math.abs(x) < 31 && Math.abs(z) < 32) ||
      streets.some((u) => Math.abs(x - u) < 5) ||
      bridges.some((u) => Math.abs(z - u) < 6) ||
      houses.some((a) => Math.abs(x - a.x) < 7 && Math.abs(z - a.z) < 8) ||
      (x < -50 && z < -55 && z > -160) ||
      Math.hypot(x - port[0], z - port[1]) < 15
    )
      continue;
    if (z < -95 && i % 2) {
      const y = height(x, z);
      solid(x, z, 0.45, 6);
      post(wood, x, y + 1, z, 0.44, 2);
      for (let j = 0; j < 3; j++)
        part(
          r,
          "cone",
          j % 2 ? "#377860" : "#519357",
          x,
          y + 2.4 + j * 1.44,
          z,
          4 - j * 0.68,
          4.5,
        );
    } else if (i % 3 || z < -111) tree(x, z, i % 11 === 0);
    else flowers(x, z, 6);
  }
  for (let i = 0; i < 450; i++) {
    const x = rand() * 410 - 205,
      z = rand() * 291 - 143;
    if ((Math.abs(x) < 30 && Math.abs(z) < 17) || Math.abs(x - river(z)) < 7)
      continue;
    for (let k = 0; k < 4; k++)
      part(
        r,
        "cone",
        "#679f40",
        x + k * 0.14,
        height(x, z) + 0.11,
        z,
        0.16,
        0.22 + 0.32 * rand(),
        0.14,
        rand() - 0.5,
      );
  }
  for (const x of [-185, -130, -68])
    for (const z of [-76, -120]) {
      const y = height(x, z);
      for (let j = -9; j <= 9; j++)
        box(
          x === -130 ? "#eabb51" : j % 2 ? "#a5c854" : "#6cb488",
          x + j * 1.83,
          y + 0.23,
          z,
          1.59,
          0.46,
          19,
          0,
          Math.atan((height(x, z - 9) - height(x, z + 9)) / 18),
        );
      for (const k of [-1, 1]) {
        box(wood, x, y + 0.94, z + k * 10, 36, 0.18, 0.17);
        solid(x, z + k * 10, 36, 1, 0.23);
        for (let i = -17; i <= 17; i += 3)
          post(wood, x + i, y + 0.61, z + k * 10, 0.21, 1.22);
      }
    }
  let millTime = 0;
  const mill = joint(live, -105, 9, -83);
  post(cream, -105, 5, -86, 5.78, 10);
  solid(-105, -86, 5, 10);
  part(r, "cone", "#cb6547", -105, 12, -86, 7, 4);
  for (let i = 0; i < 4; i++) {
    const blade = joint(mill);
    blade.rotation.z = (i * Math.PI) / 2;
    part(blade, "box", wood, 0, 3, 0, 0.21, 6, 0.25);
    part(blade, "box", cream, 0.61, 4, 0, 1.18, 4, 0.17);
  }
  const [bx, bz] = port;
  for (let i = -6; i <= 6; i++)
    box("#bb885c", bx + i, height(bx + i, bz), bz, 0.97, 0.29, 11, 0, 0.31);
  bench(bx - 5, bz + 4);
  for (let i = 0; i < 26; i++)
    box(wood, 0, height(0, 174 + i) + 0.07, 174 + i, 4, 0.19, 0.95);
  for (let i = -9; i <= 9; i++) box("#c88c56", i, -1.33, 199, 0.98, 0.38, 4);
  for (let i = 0; i < 8; i++) {
    const x = 23 + i * 9;
    post(wood, x, 1, 179, 0.1, 3.6);
    part(r, "cone", i % 2 ? "#ed7659" : cream, x, 2.76, 179, 4, 0.88);
  }
  for (let j = 0; j < 4; j++)
    post(j % 2 ? cream : "#ce553b", -63, 11 + j * 3, 165, 4 - j * 0.39, 3);
  part(glass, "post", cream, -63, 22, 165, 3, 2);
  part(r, "cone", ink, -63, 24, 165, 5, 2);
  for (const z of [-92, 2, 96]) {
    for (let i = 0; i < 8; i++)
      box(cream, 101, 0.044, z + i * 0.81 - 4, 3, 0.028, 0.45);
    post(ink, 102, 2, z + 3, 0.17, 4);
    box(ink, 102, 4, z + 3, 0.61, 1.6, 0.42);
    for (let i = 0; i < 3; i++)
      ball(
        ["#ff5957", "#fed555", "#6dcb75"][i],
        102,
        4.5 - i * 0.5,
        z + 3.22,
        0.39,
      );
  }
  const car = joint(live);
  part(car, "box", "#f49656", 0, 0.69, 0, 4, 0.84, 1.84);
  part(car, "box", "#437186", 0, 1.32, 0, 2.5, 0.65, 1.68);
  for (const u of [-1, 1])
    for (const v of [-1, 1])
      part(
        car,
        "post",
        ink,
        u * 1.24,
        0.4,
        v * 0.91,
        0.76,
        0.22,
        0.76,
        0,
        Math.PI / 2,
      );

  plazaFloor(live);
  for (let i = 0; i < 1581; i++) rand();
  const stone = "#e5d2b1",
    water = "#52c7d3";
  solid(0, 0, 4.7, 0.88);
  post("#aa9181", 0, 0.24, 0, 5.8, 0.48);
  post(stone, 0, 0.55, 0, 5.53, 0.34);
  const fountainLevel = part(live, "post", water, 0, 0.74, 0, 5.18, 0.1);
  for (let j = 0; j < 2; j++) {
    post(stone, 0, 1.2 + j, 0, 0.85 - j * 0.34, 1);
    post(stone, 0, 1.69 + j, 0, 2.79 - j * 1.3, 0.26);
    post(water, 0, 1.84 + j, 0, 2.6 - j * 1.3, 0.09);
  }
  ball("#ffbf4a", 0, 3.1, 0, 0.55);
  const jets = square(r, live);
  garden.shadow(0, 0.049, 0, 9.68, 9.68);
  for (const k of [-1, 1]) {
    for (const x of [7, 16, 24])
      for (const z of [-7, 7]) {
        tree(k * x, z, x === 7 || z === 7);
        flowers(k * x, z + 0.65);
        lamp(k * (x - 1.8), z);
      }
    bench(k * 7, 9);
    bench(k * 10, -5);
  }
  const hands = [0.72, 1.1].map((w) => {
    const a = joint(live, 5, 10, -19);
    part(a, "box", ink, 0, w / 2, 0, 0.104, w, 0.08);
    return a;
  });
  box(cream, 5, 6, -21, 4, 12, 3.7);
  part(r, "cone", "#3c666b", 5, 14, -21, 6, 5);
  part(r, "post", wood, 5, 10, -19.12, 2.94, 0.13, 2.94, 0, Math.PI / 2);
  part(r, "post", cream, 5, 10, -19.04, 2.63, 0.04, 2.63, 0, Math.PI / 2);
  for (let i = -14; i <= 14; i++) {
    const y = 5.16 + i * i * 0.011;
    box(wood, i * 0.51, y, 6, 0.55, 0.036, 0.045, 0.043 * i);
    part(
      r,
      "cone",
      [cream, "#fa8068", "#49a896", "#f9c24e"][Math.abs(i) % 4],
      i * 0.51,
      y - 0.31,
      6,
      0.46,
      0.64,
      0.07,
      Math.PI,
    );
  }
  const distant = ridges(live);
  landmarks(r, trim);
  for (let j = 0; j < 26; j++) rand();
  for (const z of [-83, -41, -16, 17, 52, 85, 121, 156])
    solid(river(z) - 12.73, z, 0.48, 4);
  for (const x of [75, 86, 110, 123, 139, 156, 184, 204])
    for (const k of [-1, 1]) solid(x, k * 6.46, 1.75, 0.65);
  const swing = joint(live, 118, height(118, -184) + 4, -184);
  const falls = joint(live, 39, height(39, -193), -195);
  for (let i = 0; i < 22; i++)
    part(
      falls,
      "box",
      i % 3 ? "#73d1d2" : "#bae5df",
      i * 0.21 - 2.23,
      2,
      0,
      0.22,
      3.68,
      0.13,
    );
  secrets.forEach(([x, z, n, msg], i) => {
    const y = height(x, z);
    if (i === 1) tree(x, z - 2, true, 14);
    if (i === 2 || i === 6) {
      if (i === 6) post(water, x, y + 0.05, z, 8, 0.13);
      for (let j = 0; j < 20; j++) {
        const u = x + Math.cos(j * 2) * 3,
          v = z + Math.sin(j * 2) * 3;
        flowers(u, v, 6, 1.35);
        part(glass, "orb", "#f9c74f", u, y + 0.8, v, 0.35);
      }
    }
    if (i === 3 || i === 7) {
      for (const k of [-1, 1]) ball("#73847f", x + k * 4, y + 1, z, 6, 7, 9);
      if (i === 7) {
        ball("#73847f", x, y + 5, z, 10, 4, 11);
        box(water, x, y + 2, z - 2, 5, 6, 0.24);
        for (let j = 0; j < 6; j++)
          part(
            glass,
            "cone",
            "#b08aff",
            x - 2 + j * 0.63,
            y + 1,
            z - 1,
            0.58,
            1 + rand() * 2,
          );
      }
    }
    if (i === 4) {
      for (const k of [-1, 1]) {
        post(wood, x + k * 2, y + 2, z, 0.22, 4);
        part(swing, "post", cream, k * 0.9, -1.64, 0, 0.057, 3.29);
      }
      box(wood, x, y + 4, z, 4.5, 0.24, 0.24);
      part(swing, "box", wood, 0, -3.3, 0, 2, 0.13, 0.61);
      action("memory.swing", x, z, "Swing", () => {
        g.sit = true;
        g.action = "Swing";
        g.face = 0;
        g.yaw = 2.77;
        p.set(x, y + 0.36, z);
      });
    }
    if (i === 5) {
      post(wood, x, y + 0.07, z, 7, 0.19);
      bench(x, z - 1);
    }
    if (i > 0 && i !== 4)
      action("secret:" + secretIds[n as keyof typeof secretIds], x, z, n, () =>
        talk(n, msg),
      );
  });
  let feeding = 0,
    visited = "";
  action("shore.pier", 0, 188, "Feed ducks", () => {
    feeding = g.t + 12;
    toast("Three little heads turn at once.");
  });

  for (const side of [-1, 1]) {
    for (let z = -205; z < -107; z += 6) {
      const x = side * (4.6 + rand() * 2);
      tree(x, z, false, 6 + rand() * 5);
      flowers(x - side, z + 2, 7, 1.8);
      for (let i = 0; i < 3; i++) {
        const X = side * (3.45 + rand()),
          Z = z + i * 0.33,
          Y = height(X, Z);
        post(cream, X, Y + 0.15, Z, 0.105, 0.28);
        ball(i % 2 ? "#e45838" : "#ffa947", X, Y + 0.31, Z, 0.34, 0.24, 0.34);
      }
    }
    const y = height(0, -183);
    post("#b6331c", side * 2.4, y + 2.8, -183, 0.41, 5.6);
    box("#b6331c", 0, y + 4.7, -183, 6.7, 0.19, 0.18);
    box(ink, 0, y + 5.68, -183, 7.7, 0.34, 0.66);
    for (let i = 0; i < 6; i++) {
      rand();
      rand();
      const x = side * (11.8 + (i % 3) * 4.86),
        z = -2.37 + Math.floor(i / 3) * 5.58;
      for (const k of [-1, 1]) {
        box(wood, x + k * 1.09, 0.49, z, 0.59, 0.104, 0.62);
        box(wood, x + k * 1.34, 0.89, z, 0.084, 0.84, 0.63);
        for (const u of [-1, 1])
          box(ink, x + k * 1.09, 0.251, z + u * 0.23, 0.074, 0.5, 0.085);
      }

      part(r, "post", wood, x, 0.52, z, 0.18, 1);
      post(cream, x, 1, z, 1.42, 0.13);
      post("#d77a4b", x + 0.21, 1.18, z, 0.21, 0.24);
      post(wood, x, 1.94, z, 0.065, 2.2);
      part(
        r,
        "cone",
        side === 1 ? "#f3be58" : "#4aa693",
        x,
        3.06,
        z,
        2.89,
        0.73,
      );
    }
    for (const z of [-65, -33, 5, 38, 77]) {
      const x = -94 + side * 4;
      post(wood, x, 3.8, z, 0.22, 7.6);
      box(wood, x, 7, z, 2.26, 0.15, 0.19);
      if (z < 77)
        for (const i of [-1, 1])
          box(ink, x + i * 0.88, 7.17, z + 18, 0.036, 0.036, 38);
    }
  }
  for (let j = 0; j < 12; j++) {
    const x = -145 + j * 12,
      z = 35;
    box(wood, x, 1.5, z, 0.058, 0.058, 9);
    for (const k of [-1, 1]) post(wood, x, 1, z + k * 4.5, 0.14, 2);
    for (let k = 0; k < 5; k++)
      box(
        k % 2 ? cream : "#eb9a89",
        x,
        1.16,
        z + k * 1.32 - 3,
        0.085,
        0.68,
        1.14,
      );
  }
  for (const x of [108, 124, 141, 175]) {
    box("#426e78", x, 1.1, 7, 3.26, 1.11, 1.8);
    box("#db7654", x, 0.64, 7, 4, 0.8, 1.89);
    for (const u of [-1, 1])
      for (const v of [-1, 1])
        part(
          r,
          "post",
          ink,
          x + u * 1.25,
          0.44,
          7 + v * 0.9,
          0.83,
          0.25,
          0.83,
          0,
          Math.PI / 2,
        );
  }
  box("#e79b42", 164, 1.4, 86, 9, 2.3, 2.5);
  for (let i = 0; i < 6; i++)
    box("#325268", 160.68 + i * 1.34, 1.91, 86, 1.14, 0.94, 2.54);
  for (const k of [-1, 1])
    for (const j of [-1, 1])
      part(
        r,
        "post",
        ink,
        164 + k * 2.79,
        0.54,
        86 + j * 1.23,
        1,
        0.3,
        1,
        0,
        Math.PI / 2,
      );
  for (let j = 0; j < 20; j++)
    box("#58737b", 169 + j * 0.96, 0.06, 91, 0.82, 0.11, 1.78);
  for (const k of [-1, 1]) box(ink, 178, 0.19, 91 + k * 0.58, 20, 0.14, 0.1);
  sign(179, 5, 85.84, "East Station");
  for (const [i, line] of [
    "18:10   Meadow",
    "18:32   Harbor",
    "19:05   - - -",
  ].entries())
    sign(174.6, 2.55 - 0.7 * i, 86.2, line);
  for (const x of [173.4, 175.8]) box(wood, x, 1.5, 86, 0.13, 3, 0.13);
  for (let i = 0; i < 7; i++) {
    const a = (i * 2 * Math.PI) / 7;
    part(
      r,
      "dot",
      "#b98243",
      2.47 * Math.sin(a),
      0.84,
      2.47 * Math.cos(a),
      0.19,
      0.09,
      0.19 + i * 0.02,
    );
  }
  for (const z of [6, 8]) box(wood, 41, 0.28, z, 0.5, 0.56, 0.16);
  box(wood, 41, 0.61, 7, 0.84, 0.14, 2.5);
  box(wood, 40.6, 1, 7, 0.15, 0.76, 2.5);
  const flock = Array.from({ length: 13 }, (_, i) => {
    const a = joint(live),
      sheep = i > 7;
    part(
      a,
      "orb",
      sheep ? cream : i % 2 ? "#a1a6b1" : cream,
      0,
      0.28,
      0,
      sheep ? 1.24 : 0.43,
      sheep ? 0.98 : 0.39,
      sheep ? 1.7 : 0.66,
    );
    part(
      a,
      "round",
      sheep ? ink : i % 2 ? "#4a5e6c" : green,
      0,
      sheep ? 0.49 : 0.51,
      sheep ? 0.88 : 0.23,
      sheep ? 0.61 : 0.34,
    );
    if (!sheep) part(a, "box", "#f49135", 0, 0.47, 0.42, 0.13, 0.081, 0.16);
    else
      for (const k of [-1, 1])
        for (const j of [-1, 1])
          part(a, "post", ink, k * 0.34, -0.21, j * 0.44, 0.16, 0.48);
    return a;
  });
  const beam = joint(live, -63, 22, 165);
  const shaft = part(beam, "cone", cream, 26, 0, 0, 9, 52, 9, Math.PI / 2);
  shaft.material = new T.MeshStandardMaterial({
    emissive: "#ffdc83",
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  });
  const fire = joint(live, 15, height(15, 183), 183);
  for (let j = 0; j < 9; j++)
    ball(
      "#898376",
      15 + Math.sin(j * 0.7),
      height(15, 183),
      183 + Math.cos(j * 0.7),
      0.61,
    );
  part(fire, "cone", "#ff752c", 0, 0.6, 0, 1.49, 1.72);
  part(fire, "cone", "#ffc94c", 0, 0.53, 0.31, 0.99, 1.22);
  const glow = new T.PointLight("#ff943a", 8, 8);
  glow.position.y = 1;
  fire.add(glow);
  action("shore.fire", 15, 183, "Rest by the fire", () => {
    g.sit = true;
    g.face = 0;
    g.yaw = Math.PI;
  });
  for (const k of [-1, 1]) {
    const warm = new T.PointLight("#ffbd66", 0, 10);
    warm.position.set(5.2 * k, 2.8, 7);
    live.add(warm);
    warm.name = "plaza";
  }
  for (const x of [-7, 7]) garden.shadow(x, 0.049, 9, 4, 1.79);
  for (const h of houses)
    if (height(h.x, h.z) === 0) garden.shadow(h.x, 0.048, h.z, 16, 13);
  garden.finish();
  batch(trim, 38);
  batch(r);
  batch(glass);
  const stoneMat = (r.children[0] as T.InstancedMesh)
    .material as T.MeshStandardMaterial;
  stoneMat.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 worldPt;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
  worldPt=(instanceMatrix*vec4(position,1.)).xyz;`,
      );
    shader.fragmentShader =
      "varying vec3 worldPt;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
  if(worldPt.y<.032){
    vec2 u=worldPt.xz;
    float grain=fract(sin(dot(floor(u*41.),vec2(12.9898,78.233)))*43758.5453);
    diffuseColor.rgb*=.941+.058*sin(u.y*1.1+u.x*.61)*sin(u.y*.68-u.x*.35)+.113*grain;
  }`,
      );
  };
  const foliage = new T.MeshStandardMaterial({ roughness: 1 });
  const breeze = { value: 0 };
  const playerPoint = { value: p };
  foliage.onBeforeCompile = (shader) => {
    shader.uniforms.breeze = breeze;
    shader.uniforms.playerPoint = playerPoint;
    shader.vertexShader =
      "uniform vec3 playerPoint;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        `
      vec3 center=instanceMatrix[3].xyz,ray=playerPoint+vec3(0.,1.,0.)-cameraPosition;
      float along=dot(center-cameraPosition,ray)/max(.01,dot(ray,ray));
      float radius=length(instanceMatrix[0].xyz);
      if(center.y>3.32 && radius<10. && along<.94 && along>-.16 &&
        distance(center,cameraPosition+along*ray)<radius*.63+.92) transformed=vec3(0.);
      #include <project_vertex>`,
      );

    shader.vertexShader =
      "uniform float breeze;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
transformed.x+=.023*(position.y+.5)*sin(breeze+instanceMatrix[3].x*.5+instanceMatrix[3].z);`,
      );
  };
  for (const mesh of [...r.children, ...trim.children] as T.InstancedMesh[])
    if (
      mesh.geometry === shapes.orb ||
      mesh.geometry === shapes.cone ||
      mesh.geometry === shapes.dot
    )
      mesh.material = foliage;

  const treeBatches = (r.children as T.InstancedMesh[]).filter(
    (m) => m.geometry === shapes.orb,
  );
  return (
    t: number,
    night: number,
    waterTime: number,
    anchor: T.Vector3,
    frame?: Pick<import("./campaign/timeline").Frame, "hour" | "light">,
  ) => {
    for (const mesh of treeBatches) {
      const s = mesh.boundingSphere!;
      mesh.geometry =
        s.center.distanceTo(anchor) - s.radius >
        (state().s.quality === "High" ? 89 : 42)
          ? shapes.dot
          : shapes.orb;
    }
    for (const m of stream.children) {
      const wave = ((m as T.Mesh).material as T.Material).userData.wave;
      if (wave)
        wave.value = waterTime * (state().s.weather === "Rain" ? 5 : 1.6);
    }
    let nearby = "";
    if (!frame && !g.room && !g.ride && !state().menu)
      for (const [x, z, n] of secrets)
        if (Math.hypot(x - p.x, z - p.z) < 5) {
          nearby = n;
          const first = !state().s.found.includes(n);
          if (first) {
            edit({ found: [...state().s.found, n] });
            toast("Discovered · " + n);
          }
          if (first || visited !== n) discoverSecret(n, first);
          break;
        }
    if (!state().menu || state().menu === "Welcome") visited = nearby;
    falls.children.forEach((m, i) => {
      m.position.y = 2.16 - ((waterTime * 3 + i * 0.37) % 1) * 0.55;
      m.position.z = Math.sin(waterTime * 6 + i) * 0.13;
    });
    const riding = g.sit && g.action === "Swing";
    swing.rotation.x = Math.sin(1.4 * t) * (riding ? 0.42 : 0.06);
    if (riding) {
      p.z = -184 - 3.3 * Math.sin(swing.rotation.x);
      p.y = height(118, -184) + 0.36 + 3.3 * (1 - Math.cos(swing.rotation.x));
    }
    for (const m of trim.children as T.InstancedMesh[]) {
      const s = m.boundingSphere!;
      m.visible =
        s.center.distanceTo(anchor) - s.radius <
        (state().s.quality === "Low" ? 16 : 32);
    }
    breeze.value = t * (state().s.weather === "Windy" ? 4 : 1.45);
    flock.forEach((a, i) => {
      a.rotation.y = t * 0.38 + i;
      const u = Math.sin(a.rotation.y) * 0.96,
        v = Math.cos(a.rotation.y) * 0.96;
      if (i < 5)
        a.position.set(
          -4 + i * 0.49 + u * 0.5,
          0.01 + Math.abs(Math.sin(t * 5 + i)) * 0.097,
          -3 + v,
        );
      else if (i < 8)
        a.position.set(
          -10 + i * 1.22 + u,
          -1.78 + 0.063 * Math.sin(t * 3 + i),
          194 + v - (feeding > g.t ? 1.84 : 0),
        );
      else a.position.set(-90 + (i - 8) * 3 + u, 0.62, -54 + v);
    });
    const pointed = lakeCampaign.getCampaignState().puzzles.includes("P05");
    beam.rotation.y = pointed ? -Math.atan2(23, 11) : t * 0.71;
    beam.rotation.z = pointed ? -0.73 : 0;
    beam.visible = night > 0.2 || pointed;
    fire.scale.y = 1 + Math.sin(t * 11) * 0.13;
    for (const o of live.children)
      if (o.name === "plaza") (o as T.PointLight).intensity = night * 16;
    if (
      !lakeCampaign.getCampaignState().active.includes("MQ07") ||
      lakeCampaign.getCampaignState().puzzles.includes("P07")
    )
      mill.rotation.z += Math.min(0.08, Math.max(0, t - millTime)) * 0.58;
    millTime = t;
    car.position.set(139 + 60 * Math.sin(t * 0.16), 0, -1.7);
    stream.position.x = Math.sin(waterTime) * 0.18;
    for (const m of glass.children) {
      const mat = (m as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>)
        .material;
      mat.emissive.set("#ffab41").multiplyScalar(night * 2.6);
    }
    centerSpan.visible =
      !lakeCampaign.hasCompletedCinematic("S06a") ||
      lakeCampaign.getCampaignState().puzzles.includes("P12");
    const stuck =
      lakeCampaign
        .getCampaignState()
        .active.some((id) => id === "MQ09" || id === "MQ10") &&
      !lakeCampaign.hasCompletedCinematic("S06a");
    hands[0].rotation.z =
      (-(stuck || heldClock()
        ? 11 + 47 / 60
        : (frame?.hour ?? state().s.hour)) *
        Math.PI) /
      6;
    hands[1].rotation.z =
      -(stuck || heldClock() ? 11 + 47 / 60 : (frame?.hour ?? state().s.hour)) *
      Math.PI *
      2;
    distant(night);
    fountainLevel.position.y = lakeCampaign
      .getCampaignState()
      .clues.includes("fountainLetter")
      ? 0.63
      : 0.74;
    jets(waterTime);
  };
}
import { enter } from "./rooms";
