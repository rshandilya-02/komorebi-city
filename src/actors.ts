import { guide, lead, guideForest } from "./campaign/guide";
import { campaign } from "./campaign/controller";
import { noticing } from "./campaign/hints";
import { events } from "./campaign/game";
import { footShadow } from "./gardens";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import * as T from "three";
import { part, joint, ink, cream, wood } from "./art";
import { defaults, g, state, p } from "./state";
import { height, people } from "./layout";
const stitched = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.86,
});
// Combine rigid pieces at each joint without baking the animation.
function stitch(group: T.Group) {
  const parts = group.children.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> =>
      o instanceof T.Mesh,
  );
  if (parts.length < 2) return;
  const geos = parts.map((m) => {
    m.updateMatrix();
    const geo = m.geometry.index
      ? m.geometry.toNonIndexed()
      : m.geometry.clone();
    geo.applyMatrix4(m.matrix);
    const colors = new Float32Array(geo.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3)
      m.material.color.toArray(colors, i);
    geo.setAttribute("color", new T.BufferAttribute(colors, 3));
    return geo;
  });
  const mesh = new T.Mesh(mergeGeometries(geos), stitched);
  mesh.receiveShadow = mesh.castShadow = true;
  group.remove(...parts);
  group.add(mesh);
}
export function human(parent: T.Group, a = defaults) {
  const root = joint(parent),
    body = joint(root, 0, 0.712),
    head = joint(body, 0, 0.696),
    pack = joint(body, 0, 0.178, -0.212);
  head.scale.set(0.904, 0.932, 0.925);
  part(body, "knit", a.coat, 0, 0.153, 0, 0.525, 0.615, 0.406);
  part(body, "round", cream, 0, 0.412, 0, 0.409, 0.11, 0.383);
  part(body, "round", a.skin, 0, 0.515, 0, 0.219, 0.23, 0.204);
  part(pack, "knit", a.bag, 0, 0, 0, 0.44, 0.513, 0.242);
  part(pack, "knit", wood, 0, -0.069, -0.109, 0.344, 0.233, 0.104);
  part(pack, "knit", a.bag, 0, -0.053, -0.13, 0.318, 0.182, 0.091);
  part(pack, "knit", a.bag, 0, 0.106, -0.103, 0.428, 0.163, 0.109);
  part(pack, "box", wood, 0, 0.05, -0.167, 0.068, 0.122, 0.035);
  part(pack, "box", "#ffca69", 0, 0.05, -0.19, 0.073, 0.052, 0.016);
  part(pack, "round", cream, -0.087, -0.038, -0.182, 0.057, 0.064, 0.019);
  part(pack, "round", "#f6aa45", -0.087, -0.038, -0.191, 0.025, 0.027, 0.014);
  part(head, "round", a.skin, 0, 0, 0, 0.73, 0.7, 0.69);
  part(head, "round", a.hair, 0, 0.115, -0.065, 0.81, 0.68, 0.76);
  if (a.style === "Bob")
    part(head, "round", a.hair, 0, -0.03, -0.13, 0.82, 0.72, 0.65);
  if (a.style === "Bun") part(head, "round", a.hair, 0, 0.41, -0.17, 0.36);
  if (a.gender === "Girl")
    part(body, "cone", a.coat, 0, 0.15, 0, 0.626, 0.502, 0.489);
  const eyes: T.Object3D[] = [],
    legs: T.Object3D[] = [],
    arms: T.Object3D[] = [],
    knees: T.Group[] = [],
    feet: T.Group[] = [];
  const hairLight =
    "#" + new T.Color(a.hair).multiplyScalar(1.28).getHexString();
  for (const i of [-1, 1]) {
    part(
      body,
      "knit",
      a.bag,
      i * 0.192,
      0.27,
      0.121,
      0.061,
      0.34,
      0.119,
      -i * 0.21,
    );
    part(
      body,
      "round",
      cream,
      0.095 * i,
      0.378,
      0.158,
      0.17,
      0.136,
      0.087,
      i * 0.3,
    );
    if (a.style === "Bob") {
      part(
        head,
        "round",
        hairLight,
        i * 0.323,
        -0.018,
        -0.052,
        0.192,
        0.516,
        0.454,
        -i * 0.16,
      );
      part(
        head,
        "round",
        a.hair,
        i * 0.193,
        -0.078,
        -0.284,
        0.325,
        0.486,
        0.277,
        i * 0.27,
      );
    }
    part(
      head,
      "round",
      a.hair,
      i * 0.148,
      0.106,
      0.319,
      0.086,
      0.019,
      0.022,
      -i * 0.12,
    );
    part(
      head,
      "round",
      a.hair,
      0.215 * i,
      0.214,
      0.216,
      0.405,
      0.25,
      0.225,
      -i * 0.49,
    );
    part(head, "round", a.skin, 0.35 * i, -0.04, 0, 0.13, 0.18, 0.12);
    const eye = joint(head, i * 0.142, -0.036, 0.312);
    eyes.push(eye);
    part(eye, "round", "#38202a", 0, 0, 0, 0.067, 0.106, 0.045);
    part(eye, "round", "#fffbeb", -0.011, 0.019, 0.022, 0.022, 0.028, 0.014);
    stitch(eye);
    part(
      head,
      "round",
      "#fa9272",
      0.211 * i,
      -0.108,
      0.264,
      0.095,
      0.043,
      0.036,
    );
    const arm = joint(body, i * 0.278, 0.33);
    arms.push(arm);
    part(arm, "round", a.coat, 0, -0.117, 0, 0.19, 0.32, 0.22);
    part(arm, "round", a.skin, 0, -0.315, 0, 0.131, 0.28, 0.15);
    const leg = joint(body, i * 0.132, -0.024),
      knee = joint(leg, 0, -0.301, 0),
      foot = joint(knee, 0, -0.295, 0.026);
    legs.push(leg);
    knees.push(knee);
    feet.push(foot);
    part(leg, "knit", "#3d5264", 0, -0.139, 0, 0.226, 0.405, 0.234);
    part(knee, "knit", "#394b61", 0, -0.088, 0, 0.19, 0.319, 0.211);
    part(knee, "knit", "#53697a", 0, -0.19, 0, 0.201, 0.071, 0.23);
    part(knee, "round", cream, 0, -0.226, 0, 0.16, 0.131, 0.156);
    part(foot, "round", a.coat, 0, 0.009, 0.022, 0.231, 0.193, 0.332);
    part(foot, "round", cream, 0, -0.041, 0.021, 0.239, 0.114, 0.353);
    part(foot, "round", cream, 0, 0.012, 0.136, 0.202, 0.124, 0.162);
    for (const h of [0, 0.043])
      part(
        foot,
        "round",
        cream,
        0,
        0.088 - h * 0.2,
        0.049 + h,
        0.141,
        0.021,
        0.018,
      );
    stitch(arm);
    stitch(knee);
    stitch(foot);
  }
  for (const i of [-1, 1])
    part(
      head,
      "round",
      wood,
      0.017 * i,
      -0.14,
      0.317,
      0.045,
      0.015,
      0.017,
      0.32 * i,
    );
  stitch(head);
  stitch(body);
  stitch(pack);
  let stride = 0,
    last = 0,
    blend = 0,
    lastJump = false,
    land = 0;
  return {
    root,
    body,
    pack,
    head,
    move(t: number, v: number, pose = "", sleep = 0, turn = 0) {
      const dt = Math.min(0.08, t - last);
      last = t;
      const sit = pose === "Sit",
        ride = pose === "Bike",
        jump = pose === "Jump",
        run = Math.min(1, Math.max(0, (v - 4) / 3));
      blend = T.MathUtils.damp(blend, Math.min(v / 3, 1), 14, dt);
      stride += dt * (ride ? Math.min(11, v * 1.5) : 7.8 + run * 4.2);
      const b = Math.sin(stride) * blend;
      if (lastJump && !jump) land = 1;
      land *= Math.exp(-dt * 13);
      lastJump = jump;
      body.position.y =
        0.712 +
        Math.sin(t * 2.8) * 0.006 -
        (sit ? 0.27 : 0) +
        (ride ? 0.21 : 0) -
        0.064 * land -
        (0.038 - 0.026 * Math.cos(stride * 2)) * blend;
      body.rotation.x = T.MathUtils.damp(
        body.rotation.x,
        pose === "Pet" ? 0.78 : ride ? 0.23 : 0.04 * blend + 0.09 * run,
        14,
        dt,
      );
      body.rotation.z = 0.036 * b;
      body.rotation.y = -0.102 * b;
      pack.position.y = 0.175 + 0.023 * blend * Math.sin(stride * 2 - 0.47);
      head.rotation.y =
        turn + 0.14 * Math.sin(t * 1.37) * (1 - blend) + 0.095 * b;
      head.rotation.x =
        0.45 * sleep - body.rotation.x * 0.57 + 0.031 * Math.sin(t * 2.19);
      head.rotation.z = -0.038 * b + 0.031 * Math.sin(t * 1.75);
      eyes.forEach((e, i) => {
        e.scale.y =
          sleep > 0.45
            ? 0.05
            : 1 - 0.94 * Math.max(0, 1 - Math.abs((t % 4) - 0.19) / 0.09);
        const k = i ? 1 : -1,
          swing = Math.max(0, k * Math.cos(stride)) * blend;
        const bend = sit
          ? 1.46
          : ride
            ? 0.81 - 0.43 * k * Math.cos(stride)
            : jump
              ? 0.81
              : swing * (0.84 + run * 0.47) + 0.24 * land;
        const thigh = sit
          ? -1.47
          : ride
            ? -0.99 + k * Math.sin(stride) * 0.52
            : jump
              ? -0.95 + i * 0.79
              : b * k * (0.52 + 0.23 * run) - bend * 0.47;
        legs[i].rotation.x = T.MathUtils.damp(
          legs[i].rotation.x,
          thigh,
          32,
          dt,
        );
        knees[i].rotation.x = T.MathUtils.damp(
          knees[i].rotation.x,
          bend,
          32,
          dt,
        );
        feet[i].rotation.x =
          -knees[i].rotation.x - legs[i].rotation.x + 0.48 * swing;
        arms[i].rotation.x =
          pose === "Read"
            ? -1.14
            : pose === "Fish"
              ? -1.27
              : ride
                ? -0.98
                : pose === "Pet"
                  ? -0.8 + Math.sin(t * 8) * 0.22
                  : -k * b * 0.65;
        arms[i].rotation.z =
          pose === "Wave" && i
            ? 2.4 + 0.32 * Math.sin(t * 12)
            : pose === "Jump"
              ? k * 1.32
              : k * 0.13;
      });
    },
  };
}
export function pet(parent: T.Group, type: string) {
  const dog = !type.includes("cat"),
    c = type.startsWith("Black")
      ? ink
      : type.startsWith("White")
        ? cream
        : type.startsWith("Small")
          ? wood
          : type.startsWith("Golden")
            ? "#e5ac52"
            : "#e88c39";
  const root = joint(parent),
    body = joint(root, 0, 0.29),
    head = joint(body, 0, 0.19, 0.245);
  part(body, "round", c, 0, 0, 0, 0.37, 0.41, 0.67);
  part(head, "round", c, 0, 0, 0, 0.5, 0.48, 0.49);
  part(head, "round", cream, 0, -0.081, 0.193, 0.255, 0.18, 0.18);
  part(head, "round", ink, 0, -0.046, 0.278, 0.062);
  const feet: T.Object3D[] = [],
    eyes: T.Object3D[] = [];
  for (const i of [-1, 1]) {
    eyes.push(
      part(
        head,
        "round",
        c === ink ? "#ffda73" : ink,
        i * 0.105,
        0.02,
        0.223,
        0.049,
        0.064,
        0.043,
      ),
    );
    part(
      head,
      dog && !type.includes("Shiba") ? "round" : "cone",
      c,
      0.167 * i,
      0.18,
      0,
      0.18,
      0.26,
      0.18,
      -i * 0.29,
    );
    for (const j of [-1, 1])
      feet.push(
        part(
          body,
          "round",
          cream,
          0.108 * i,
          -0.16,
          0.165 * j,
          0.125,
          0.25,
          0.145,
        ),
      );
  }
  const tail = joint(body, 0, 0.03, -0.25);
  part(tail, "round", c, 0, 0.157, -0.111, 0.118, 0.48, 0.135, 0, -0.6);
  return {
    root,
    move(t: number, mode: string) {
      const moving = ["Follow", "Run"].includes(mode);
      body.position.y =
        mode === "Sleep"
          ? 0.14
          : mode === "Sit"
            ? 0.22
            : 0.29 +
              (moving ? 0.047 * Math.sin(t * 15) : 0.01 * Math.sin(t * 3));
      eyes.forEach(
        (e) =>
          (e.scale.y =
            mode === "Sleep" || mode === "Pet" || t % 3 < 0.14 ? 0.006 : 0.064),
      );
      feet.forEach(
        (e, i) =>
          (e.rotation.x = moving
            ? Math.sin(t * 15) * (i === 0 || i === 3 ? 1 : -1) * 0.61
            : 0),
      );
      head.rotation.y = 0.33 * Math.sin(t * 2);
      head.rotation.z = mode === "Pet" ? 0.42 : 0;
      tail.rotation.z = Math.sin(t * (mode === "Pet" ? 19 : 6)) * 0.74;
    },
  };
}
export function cast(root: T.Group, free: (x: number, z: number) => boolean) {
  let lastBehavior = "";
  let hero = human(root),
    friend = pet(root, "Orange cat"),
    style = "",
    idle = 0,
    stuck = 0;
  const heroShade = footShadow(root, 1.46),
    petShade = footShadow(root, 0.97);
  const npcs = people.map(([x, z], i) => {
    const n = human(root, {
      ...defaults,
      coat:
        i === 12
          ? "#192f50"
          : ["#469188", "#d35345", "#df9c45", "#778fc9", "#995f91"][i % 5],
      hair: i === 12 ? "#dddcd4" : [wood, ink, "#e4d0ad"][i % 3],
      style: i % 2 ? "Bun" : "Short",
    });
    n.root.position.set(x, height(x, z), z);
    if (i === 12) {
      n.pack.visible = false;
      const navy = "#192c46",
        brass = "#efbe59";
      part(n.head, "post", navy, 0, 0.317, 0, 0.77, 0.16);
      part(n.head, "post", brass, 0, 0.26, 0, 0.78, 0.025);
      part(n.head, "round", navy, 0, 0.232, 0.29, 0.63, 0.059, 0.46);
      part(n.head, "orb", brass, 0, 0.33, 0.39, 0.09);
      for (const s of [-1, 1]) {
        part(
          n.head,
          "round",
          "#e6e1d5",
          s * 0.135,
          0.052,
          0.318,
          0.14,
          0.035,
          0.04,
          s * 0.13,
        );
        part(
          n.head,
          "round",
          "#dedbd5",
          s * 0.05,
          -0.139,
          0.323,
          0.123,
          0.061,
          0.04,
          -s * 0.27,
        );
      }
      part(n.body, "box", brass, 0.118, 0.29, 0.18, 0.13, 0.058, 0.035);
      for (let j = 0; j < 3; j++)
        part(n.body, "orb", brass, 0, 0.24 - j * 0.093, 0.211, 0.036);
    }
    if (i === 2 || i === 0) {
      part(
        n.body,
        "box",
        i ? "#bd603f" : "#367764",
        0,
        0.24,
        0.45,
        0.45,
        0.31,
        0.073,
        0,
        -0.3,
      );
      part(n.body, "box", cream, 0, 0.27, 0.424, 0.39, 0.27, 0.061, 0, -0.3);
    }
    if (i === 9) {
      part(n.body, "post", wood, 0, 0.98, 1.34, 0.044, 2.87, 0.044, 0, 0.86);
      part(n.body, "post", cream, 0, 0.01, 2.41, 0.014, 3.72);
    }
    if (i === 11) {
      part(n.body, "box", ink, 0, 0.23, 0.37, 0.41, 0.26, 0.22);
      part(
        n.body,
        "post",
        cream,
        0,
        0.23,
        0.51,
        0.2,
        0.19,
        0.2,
        0,
        Math.PI / 2,
      );
    }
    return n;
  });
  const castState = {
    npcs,
    get companion() {
      return friend.root.position;
    },
  };
  let savedPet: { point: T.Vector3; face: number } | undefined;
  return (
    dt: number,
    v: number,
    npcTime: number,
    anchor: T.Vector3,
    frame?: import("./campaign/timeline").Frame,
  ) => {
    const a = state().s,
      key = [a.gender, a.skin, a.coat, a.hair, a.bag, a.style, a.pet].join();
    if (style !== key) {
      hero.root.traverse((m) => {
        if (m instanceof T.Mesh && m.material === stitched)
          m.geometry.dispose();
      });
      root.remove(hero.root, friend.root);
      hero = human(root, a);
      friend = pet(root, a.pet);
      friend.root.position.copy(p);
      friend.root.position.x += 1.1;
      style = key;
    }
    const t = g.t,
      photo = state().menu === "Photo";
    hero.root.visible = friend.root.visible = state().menu !== "Welcome";
    hero.root.position.copy(p);
    hero.root.rotation.y = frame?.player?.face ?? g.face;
    if (frame?.player) hero.root.position.set(...frame.player.point);
    hero.move(
      t,
      frame?.player?.speed ?? v,
      frame
        ? ""
        : photo
          ? g.pose
          : g.sit
            ? "Sit"
            : g.ride === "Bike"
              ? "Bike"
              : g.timer > t
                ? g.action
                : Math.abs(g.vy) > 0.5 && p.y > height(p.x, p.z) + 0.09
                  ? "Jump"
                  : "",
    );
    const pos = friend.root.position;
    let mode = "Idle";
    const forestStep =
      !frame && !guide.active && !savedPet
        ? guideForest(pos, dt, free)
        : undefined;
    if (frame && frame.scene !== "S06") {
      savedPet ??= { point: pos.clone(), face: friend.root.rotation.y };
      if (frame.pet) {
        pos.set(...frame.pet.point);
        friend.root.rotation.y = frame.pet.face;
        mode = frame.pet.speed > 0 ? "Follow" : "Idle";
      }
      if (frame.scene === "S10b" && frame.time >= 8) mode = "Pet";
      if (frame.scene === "S07" && frame.time >= 29) mode = "Pet";
      if (frame.scene === "S04b") {
        friend.root.rotation.y = -Math.PI / 2;
        mode = "Sit";
      }
      if (frame.scene === "S03b") {
        friend.root.rotation.y = Math.atan2(-11.5 - pos.x, -202.8 - pos.z);
        mode = "Pet";
      }
    } else if (guide.active) {
      savedPet = undefined;
      const step = lead(pos, dt, free);
      friend.root.rotation.y = step.face;
      mode = step.moving
        ? "Follow"
        : guide.girl
          ? "Pet"
          : guide.time < 4
            ? "Pet"
            : "Sit";
    } else if (g.railPet !== null) {
      savedPet = undefined;
      const dest = g.railPet;
      if (g.railStart || Math.abs(pos.x - 1100) > 9) {
        pos.set(1100, 0, 8);
        g.railStart = false;
      }
      pos.x = 1100;
      pos.y = 0;
      pos.z = Math.max(dest, pos.z - dt * 2.15);
      g.railArrived = pos.z === dest;
      friend.root.rotation.y = Math.PI;
      mode = pos.z > dest ? "Follow" : "Sit";
    } else if (forestStep) {
      friend.root.rotation.y = forestStep.face;
      mode = forestStep.moving ? "Follow" : "Sit";
    } else if (noticing() && pos.distanceTo(p) < 4) {
      mode = "Sit";
      friend.root.rotation.y = Math.atan2(p.x + 2 - pos.x, p.z - 1.7 - pos.z);
    } else {
      if (savedPet) {
        pos.copy(savedPet.point);
        friend.root.rotation.y = savedPet.face;
        savedPet = undefined;
      }
      idle = v > 0.2 ? 0 : idle + dt;
      if (g.action === "Pet" && g.timer > t && !g.ride) {
        pos.copy(p);
        const tx = p.x + 0.78 * Math.sin(g.face),
          tz = p.z + 0.78 * Math.cos(g.face);
        if (g.room !== "Sunken Plaza" || free(tx, tz)) pos.set(tx, p.y, tz);
        friend.root.rotation.y = g.face + Math.PI;
      }
      const dx = p.x - pos.x,
        dz = p.z - pos.z,
        dist = Math.hypot(dx, dz);
      mode = g.ride
        ? "Vehicle"
        : g.timer > t && g.action === "Pet"
          ? "Pet"
          : dist > 3
            ? "Run"
            : dist > 1.24
              ? "Follow"
              : idle > 24
                ? "Sleep"
                : idle > 5
                  ? "Sit"
                  : "Idle";
      if (g.ride) {
        pos.copy(p);
        pos.x += g.ride === "Bike" ? 0.68 * Math.sin(g.face) : 0.6;
        pos.z += g.ride === "Bike" ? 0.68 * Math.cos(g.face) : 0;
        pos.y += g.ride === "Bike" ? 1 : 0;
        friend.root.rotation.y = g.face;
      } else {
        if (idle > 7 && idle < 12 && mode === "Sit") {
          mode = "Explore";
          friend.root.rotation.y += dt;
          pos.y = height(pos.x, pos.z);
        } else if (dist > 1.24 || dist < 0.68) {
          const angle =
            Math.atan2(dx, dz) + (dist < 0.68 ? Math.PI : 0.14 * Math.sin(t));
          friend.root.rotation.y = angle;
          const step = dt * (mode === "Run" ? 9 : Math.max(3, v + 0.3)),
            x = pos.x + step * Math.sin(angle),
            z = pos.z + step * Math.cos(angle);
          if (free(x, z)) {
            pos.set(x, height(x, z), z);
            stuck = 0;
          } else stuck += dt;
          if (dist > 9 || stuck > 1.2) {
            pos.copy(p);
            if (free(p.x + 1, p.z)) pos.x += 1;
            stuck = 0;
          }
        } else stuck = 0;
        pos.y = height(pos.x, pos.z);
      }
      if (state().menu === "Character") {
        pos.copy(p);
        pos.x += 0.89 * Math.cos(g.face);
        pos.z -= 0.89 * Math.sin(g.face);
        friend.root.rotation.y = g.face;
      }
    }
    if (g.room === "Cloud Islands" && p.z < -32 && p.z > -51 && g.vy) {
      pos.copy(p);
      pos.y += 0.74;
      pos.x += 0.52;
      mode = "Sit";
    }
    const hp = hero.root.position;
    heroShade(hp.x, hp.y, hp.z);
    petShade(pos.x, pos.y, pos.z);
    if (!frame && !photo && !state().menu && lastBehavior !== mode) {
      lastBehavior = mode;
      events.emit("PET_BEHAVIOR_CHANGED", mode);
    }
    friend.root.rotation.z = noticing() ? 0.13 * Math.sin(t * 3) : 0;
    if (
      !guide.active &&
      g.room === "Home" &&
      campaign.hasStoryFlag("resetSeen") &&
      t % 14 < 2 &&
      v === 0
    )
      friend.root.rotation.y = Math.atan2(603 - pos.x, -4 - pos.z);
    friend.move(t, photo ? g.petPose : mode);
    npcs.forEach((n, i) => {
      const t = npcTime;
      if (guide.frozen || frame?.freeze.npc) {
        n.root.visible = n.root.position.distanceToSquared(anchor) < 2500;
        return;
      }
      const [x, z] = people[i],
        walk =
          campaign.getCampaignState().ending === "D" && (i === 0 || i === 10)
            ? a.hour > 5 && a.hour < 22
            : i % 2 && i !== 9 && i !== 11 && a.hour > 6 && a.hour < 20;
      n.root.position.x = x + (walk ? Math.sin(t * 0.45 + i) * 2 : 0);
      n.root.position.y = height(n.root.position.x, z);
      n.root.rotation.y =
        n.root.position.distanceTo(hp) < 3
          ? Math.atan2(hp.x - n.root.position.x, hp.z - z)
          : walk
            ? Math.sign(Math.cos(t * 0.45 + i)) * 1.57
            : -0.6;
      n.root.visible =
        !g.room && n.root.position.distanceToSquared(anchor) < 2500;
      if (i === 9) n.root.rotation.y = 1.57;
      n.move(
        t + i,
        walk ? 1.6 : 0,
        i === 9
          ? "Fish"
          : i === 2 || i === 0 || i === 11
            ? "Read"
            : i === 4 && t % 9 < 2
              ? "Wave"
              : "",
      );
    });
    if (frame?.scene === "S02") hero.head.rotation.x = -0.54;
    if (guide.frozen) return castState;
    const ben = npcs[12];
    ben.head.rotation.y +=
      0.53 * Math.pow(Math.max(0, Math.sin(npcTime * 0.62)), 7);
    return castState;
  };
}
