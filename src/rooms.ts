import { campaign as c } from "./campaign/controller";
import { keyOwned } from "./campaign/day";
import * as T from "three";
import { part, wood, cream, green, joint, batch } from "./art";
import { g, p, menu, edit, talk, state } from "./state";
import { human } from "./actors";
export const outside = new T.Vector3();
let facing = 0,
  yaw = 0;
export const roomActions: {
  anchor: string;
  x: number;
  z: number;
  label: string;
  run: () => void;
}[] = [];
export function enter(name: string) {
  if (name === "Home" && c.hasCompletedCinematic("S01")) {
    if (!keyOwned(c.getCampaignState())) {
      talk("Home", "The door is locked. Ben at East Station has your key.");
      return;
    }
    c.discoverLocation("home.path");
  }
  outside.copy(p);
  yaw = g.yaw;
  facing = g.face;
  g.room = name;
  p.set(600, 0, 3);
  g.yaw = 0;
  g.face = Math.PI;
}
export function leave() {
  p.copy(outside);
  g.room = "";
  g.yaw = yaw;
  g.face = facing;
  g.sit = false;
}
export function furnish(root: T.Group, name: string) {
  root.traverse((o) => {
    if (o instanceof T.Mesh && o.material.map instanceof T.CanvasTexture) {
      o.material.map.dispose();
      o.material.dispose();
      o.geometry.dispose();
    }
    if (o instanceof T.Mesh && o.material.vertexColors) o.geometry.dispose();
    if (o instanceof T.InstancedMesh) {
      o.dispose();
      o.material.dispose();
    }
  });
  root.clear();
  roomActions.length = 0;
  if (
    !name ||
    name === "Sunken Plaza" ||
    name === "Cloud Islands" ||
    name === "Clock Tower" ||
    name === "Underground Shelter" ||
    name === "Forgotten District" ||
    name === "Heart of Resonance" ||
    name === "Last Train" ||
    name === "Memory Archive"
  )
    return;
  const r = joint(root);
  function use(
    anchor: string,
    x: number,
    z: number,
    label: string,
    run: () => void,
  ) {
    roomActions.push({ anchor, x: x + 600, z, label, run });
  }
  function box(
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    part(r, "box", c, x, y, z, w, h, d);
  }
  for (let i = -10; i < 10; i++)
    box(i % 2 ? "#cd9663" : "#c28a59", 0, -0.1, i * 0.5 + 0.25, 12, 0.2, 0.49);
  box("#fbe2b6", 0, 2.5, -5, 12, 5, 0.21);
  box("#f7e3be", 0, 5, 0, 12, 0.2, 10);
  for (const x of [-5, -2.5, 0, 2.5, 5]) {
    box(wood, x, 4.83, 0, 0.16, 0.33, 10);
    if (x && Math.abs(x) < 5) {
      box(wood, x, 4.26, -1, 0.047, 1.12, 0.047);
      part(r, "cone", "#f3ac5b", x, 3.67, -1, 1.14, 0.52);
      part(r, "round", cream, x, 3.52, -1, 0.57);
    }
  }
  for (const k of [-1, 1]) {
    box(wood, k * 5.78, 2.44, -4.78, 0.26, 5, 0.26);
    box(wood, k * 5.82, 0.27, 0, 0.32, 0.54, 10);
  }
  box(wood, 0, 0.3, -4.83, 12, 0.6, 0.26);
  box(green, 0, 0.01, 0, 6, 0.02, 5);
  for (const k of [-1, 1]) {
    box(cream, k * 6, 2.5, 0, 0.2, 5, 10);
    box(wood, k * 3, 2, -4.88, 3, 3, 0.16);
    box("#aadddd", k * 3, 2, -4.77, 2.7, 2.7, 0.12);
    box(cream, k * 3, 2, -4.66, 0.12, 2.7, 0.12);
    if (name === "Home" && k === 1) continue;
    part(r, "post", wood, k * 5, 0.38, -3, 0.9, 0.76);
    part(r, "orb", green, k * 5, 1.33, -3, 1.29, 1.95, 1.27);
  }
  box(wood, 0, 0.04, 4.5, 2.3, 0.08, 0.87);
  use("exit", 0, 4.5, "Go outside", leave);
  const host = name === "Café" ? "Sora" : name === "Library" ? "Emi" : "";
  if (host) {
    human(root, {
      ...state().s,
      hair: wood,
      coat: name === "Café" ? green : "#ac584a",
      style: "Bun",
    }).root.position.set(602.9, 0.12, -3.36);
    use("host", 2.9, -2.8, host, () =>
      talk(
        host,
        name === "Café"
          ? "I saved you a little cinnamon foam."
          : "There’s a poem tucked inside the green book.",
      ),
    );
  }
  if (
    name !== "Home" &&
    !(name === "Lighthouse" && c.getCampaignState().completed.includes("MQ04"))
  ) {
    box(wood, 2.8, 0.55, -2, 4, 1.1, 1);
    for (let j = 0; j < 5; j++)
      part(r, "post", cream, 1.4 + j * 0.67, 1.22, -2, 0.26, 0.26);
  }
  part(r, "post", "#aa5944", -2, 0.37, 0.62, 2.3, 0.74, 1.1);
  box(cream, -2, 0.83, 0.2, 2.2, 0.74, 0.22);
  use("seat", -2, 0.62, "Take a seat", () => {
    g.sit = true;
    p.set(598, 0.31, 0.62);
    g.face = 0;
    g.yaw = 2.65;
  });
  if (name === "Café") {
    for (const x of [-2, 2]) {
      part(r, "post", wood, x, 0.47, 2, 0.18, 0.94);
      part(r, "post", cream, x, 0.94, 2, 1.56, 0.12);
      part(r, "post", green, x, 1.14, 2, 0.3, 0.29);
    }
    box("#374342", 0, 2.8, -4.8, 2, 1.65, 0.14);
    for (let i = 0; i < 5; i++) {
      box(
        cream,
        -0.29,
        3.3 - i * 0.26,
        -4.71,
        0.81 + (i % 3) * 0.11,
        0.04,
        0.03,
      );
      box(cream, 0.63, 3.3 - i * 0.26, -4.71, 0.23, 0.04, 0.03);
    }
    for (const k of [-1, 1]) {
      box(wood, k * 3.34, 0.36, 2, 0.76, 0.72, 0.82);
      box(wood, k * 3.72, 0.94, 2, 0.13, 0.93, 0.82);
    }
    box("#565459", 4, 1.6, -2, 1, 1, 1);
  }
  if (["Library", "Cabin", "Home"].includes(name)) {
    for (let j = 0; j < 4; j++) {
      box(wood, -3, 1 + j * 0.7, -4, 3.4, 0.14, 0.75);
      for (let i = 0; i < 13; i++)
        box(
          [green, "#c35944", "#e1a534", "#515871"][(i + j) % 4],
          -4.5 + i * 0.25,
          1.34 + j * 0.7,
          -4,
          0.21,
          0.55,
          0.54,
        );
    }
    use("book", -3, -3.25, name === "Cabin" ? "Old diary" : "Read", () =>
      talk(
        name === "Cabin" ? "August 16" : "Between pages",
        "A silver thread of rain / stitches the lake to the sky. / I put my book down.",
      ),
    );
  }
  if (name === "Home" || name === "Cabin") {
    box(wood, -4, 0.32, 2, 2, 0.64, 3.6);
    box("#789caa", -4, 0.72, 2, 2, 0.28, 3.5);
    box(cream, -4, 0.97, 0.69, 1.7, 0.28, 0.76);
    const rest = () =>
      name === "Home" && c.getCampaignState().completed.includes("PQ01");
    use(
      "bed",
      -3,
      2,
      rest() && !c.hasStoryFlag("resetSeen") ? "Rest" : "Sleep until morning",
      () => {
        if (rest() && !c.hasStoryFlag("resetSeen")) {
          c.setStoryFlag("firstNightReady");
          talk(
            "Evening",
            "You settle in for the evening. Something about tonight feels different.",
          );
          return;
        }
        edit({ hour: 8 });
        talk("Morning", "Sunlight has found the foot of your bed.");
      },
    );
    if (name === "Home") {
      if (
        c.hasStoryFlag("resetSeen") &&
        !c.getCampaignState().clues.includes("blueFeather")
      ) {
        const feather = joint(root, 598.95, 1.08, 0.91);
        feather.rotation.z = -0.8;
        for (let i = 0; i < 9; i++)
          for (const side of [-1, 1])
            part(
              feather,
              "orb",
              i % 2 ? "#79eaff" : "#458dea",
              0.044 * side,
              i * 0.043,
              0,
              0.074,
              0.165,
              0.042,
              -side * 0.62,
            );
        part(feather, "post", "#eeffff", 0, 0.14, 0, 0.016, 0.61);
        feather.add(new T.PointLight("#52dcff", 2, 2));
        use("feather", -1.05, 0.91, "Blue feather", () => {
          if (c.collectClue("blueFeather")) {
            feather.visible = false;
            talk(
              "Blue feather",
              "An unfamiliar blue feather. It feels strangely warm. You don't remember bringing it home.",
            );
          }
        });
      }
      box(wood, 2.65, 0.9, -3.65, 3.8, 0.13, 0.97);
      for (const x of [1, 4.2]) box(wood, x, 0.45, -3.65, 0.15, 0.9, 0.74);
      box("#ffdb97", 2.8, 2, -3.78, 2.85, 1.26, 0.07);
      for (const x of [1.36, 2.8, 4.24])
        box(wood, x, 2, -3.71, 0.07, 1.36, 0.08);
      part(r, "post", "#b96f52", 3.95, 1.18, -3.4, 0.42, 0.43);
      for (let i = -2; i <= 2; i++)
        part(
          r,
          "orb",
          green,
          3.95 + 0.106 * i,
          1.56,
          -3.4,
          0.19,
          0.57,
          0.15,
          -i * 0.5,
        );
      box(wood, 1.61, 1.34, -3.34, 1, 0.76, 0.09);
      box("#d9bd95", 1.61, 1.34, -3.28, 0.89, 0.64, 0.04);
      part(r, "orb", "#83695e", 1.53, 1.32, -3.24, 0.2, 0.36, 0.05);
      part(r, "orb", "#83695e", 1.53, 1.51, -3.24, 0.14);
      part(r, "orb", wood, 1.79, 1.18, -3.24, 0.22, 0.15, 0.05);
      box(cream, 4.94, 2.84, -4.61, 1.08, 1.35, 0.05);
      const paper = document.createElement("canvas");
      paper.width = 256;
      paper.height = 320;
      const pen = paper.getContext("2d")!;
      pen.fillStyle = cream;
      pen.fillRect(0, 0, 256, 320);
      pen.textAlign = "center";
      pen.fillStyle = wood;
      pen.font = "bold 38px Georgia";
      pen.fillText("September", 128, 62);
      pen.font = "bold 126px Georgia";
      pen.fillText("17", 128, 216);
      pen.strokeStyle = "#3472ae";
      pen.lineWidth = 7;
      pen.beginPath();
      pen.ellipse(128, 176, 98, 85, -0.15, 0, Math.PI * 2);
      pen.stroke();
      const tex = new T.CanvasTexture(paper);
      tex.colorSpace = T.SRGBColorSpace;
      const sheet = new T.Mesh(
        new T.PlaneGeometry(1.08, 1.35),
        new T.MeshBasicMaterial({ map: tex }),
      );
      sheet.position.set(604.94, 2.84, -4.56);
      root.add(sheet);
      use("photo", 1.6, -3, "Framed photograph", () => {
        const s = c.getCampaignState(),
          changed =
            s.clues.includes("photo") &&
            s.met.filter((n) => n !== "npc.ben").length >= 3;
        if (c.hasCompletedCinematic("S01"))
          c.collectClue(changed ? "changedPhoto" : "photo");
        talk(
          "Photograph",
          changed
            ? "Three people stand beside the fountain. You recognize two of them. Wasn't the third person standing somewhere else before?"
            : "A photograph of this house. Someone stands beside a small animal outside the door. The face is too blurred to recognize.",
        );
      });
      use("calendar", 4.6, -3.8, "Wall calendar", () => {
        if (c.hasCompletedCinematic("S01")) c.collectClue("calendar");
        talk(
          "Calendar",
          "September 17. Someone has circled today's date in blue ink.",
        );
      });

      part(r, "post", wood, -1, 0.17, -2, 1.51, 0.34);
      part(r, "post", cream, -1, 0.36, -2, 1.29, 0.08);
      use("wardrobe", 4, 2, "Change clothes", () => menu("Character"));
      box(wood, 5, 1.44, 2, 1, 2.9, 2);
      part(r, "post", "#c66c46", 2, 0.14, 2, 1.37, 0.28);
      use("lamp", 0, -3, "Switch lamp", () => {
        g.lights = !g.lights;
        light.visible = g.lights;
      });
      part(r, "cone", cream, 0, 2.12, -4, 1, 1);
    }
  }
  if (name === "Bakery" || name === "Flowers") {
    for (let i = 0; i < 8; i++) {
      const x = -4 + (i % 4) * 0.9,
        z = -3 + Math.floor(i / 4) * 1.3;
      part(r, "post", wood, x, 0.46, z, 0.83, 0.92);
      part(
        r,
        "orb",
        name === "Flowers" ? green : "#d58839",
        x,
        1.13,
        z,
        0.83,
        0.53,
        0.76,
      );
      if (name === "Flowers")
        part(r, "orb", i % 2 ? "#ff8bac" : "#fad96b", x, 1.48, z, 0.52);
    }
    use(
      "sample",
      -2,
      -1.4,
      name === "Bakery" ? "Taste a roll" : "Smell the roses",
      () =>
        talk(
          name,
          name === "Bakery"
            ? "Still warm, with a little lemon zest."
            : "They smell faintly of apples.",
        ),
    );
  }
  if (name === "Station") {
    for (const k of [-1, 1])
      for (const z of [1, 2.5]) {
        box("#4b736d", k * 4, 0.41, z, 2.21, 0.82, 0.62);
        box(wood, k * 4, 0.92, z - 0.35, 2.25, 0.66, 0.15);
      }
    for (let i = 0; i < 6; i++)
      box(i % 2 ? wood : cream, 0, 1.64 + i * 0.3, -4.72, 4, 0.29, 0.23);
    use("timetable", 0, -3, "Timetable", () =>
      talk("Last train", "18:15  ·  Spruce Pass     /     21:40  ·  Moon Bay"),
    );
  }
  if (name === "Lighthouse") {
    for (let j = 0; j < 10; j++)
      box(
        wood,
        -4 + Math.sin(j * 0.54),
        j * 0.35,
        -2 + Math.cos(j * 0.54),
        1,
        0.27,
        1,
      );
    use("deck", -3, -1, "Look out to sea", () => {
      leave();
      g.yaw = Math.PI;
      g.pitch = 0.36;
      g.action = "Deck";
      g.timer = g.t + 10;
    });
  }
  batch(r);
  r.position.x = 600;
  const light = new T.PointLight("#ffdfaa", 28, 13);
  light.position.set(600, 3, 0);
  light.visible = name !== "Home" || g.lights;
  root.add(light);
}
