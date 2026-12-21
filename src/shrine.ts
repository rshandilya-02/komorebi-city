import * as T from "three";
import { joint, part, batch, shapes } from "./art";
import { height } from "./layout";
import { p, g, state, talk, toast } from "./state";
import { fx } from "./sound";
import { campaign as c } from "./campaign/controller";
import { cinema } from "./campaign/cinema";
import {
  markTrial,
  challenge,
  lit,
  align,
  directions,
  trail,
  bridge,
  runes,
  investigated,
  look,
  recording,
} from "./campaign/forest";
import { type Target } from "./campaign/spatial";
import type { Frame } from "./campaign/timeline";
import { fox } from "./luma";
import { forestGuide } from "./campaign/guide";
import { save } from "./saves";
import { leave } from "./rooms";

const mirrors = [
    [-4, -191],
    [-4, -195],
    [4, -195],
  ],
  lengths = [4, 8, 4];
const stone = "#657080",
  base = "#41465a",
  moss = "#689778",
  gold = "#ffbf59",
  aqua = "#82faff",
  white = "#fff0bc";
const near = (x: number, z: number, r: number) =>
  Math.hypot(x - p.x, z - p.z) < r;
export function shrine(parent: T.Group, targets: Target[]) {
  const root = joint(parent),
    fixed = joint(root),
    hidden = joint(root),
    past = joint(root),
    town = joint(parent);
  const mats = new Map<string, T.MeshBasicMaterial>();
  function glow(
    r: T.Object3D,
    x: number,
    y: number,
    z: number,
    color: string,
    size: number,
  ) {
    if (!mats.has(color)) mats.set(color, new T.MeshBasicMaterial({ color }));
    const m = new T.Mesh(shapes.orb, mats.get(color));
    r.add(m);
    m.position.set(x, y, z);
    m.scale.setScalar(size);
    return m;
  }
  const block = (
    r: T.Group,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => part(r, "box", color, x, y, z, w, h, d);
  function pillar(x: number, z: number, h: number) {
    const y = height(x, z);
    block(fixed, base, x, y + 0.19, z, 1.25, 0.45, 1.25);
    block(fixed, stone, x, y + h / 2, z, 0.8, h, 0.82);
    for (const k of [0.54, h - 0.42, h])
      block(fixed, k === h ? moss : base, x, y + k, z, 1.06, 0.17, 1.06);
    part(fixed, "dot", gold, x, y + h * 0.67, z + 0.42, 0.3, 0.61, 0.095);
  }
  const textures: T.CanvasTexture[] = [];
  function plaque(x: number, y: number, z: number, text: string, w = 2.6) {
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 110;
    const pen = canvas.getContext("2d")!;
    pen.fillStyle = "#183343";
    pen.fillRect(0, 0, 512, 110);
    pen.strokeStyle = gold;
    pen.lineWidth = 5;
    pen.strokeRect(6, 6, 500, 98);
    pen.fillStyle = white;
    pen.font = "bold 58px Georgia";
    pen.textAlign = "center";
    pen.fillText(text, 256, 74, 470);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    textures.push(tex);
    const sign = new T.Mesh(
      new T.PlaneGeometry(w, w * 0.216),
      new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide }),
    );
    sign.position.set(x, y, z);
    root.add(sign);
  }
  function paw(
    r: T.Group,
    x: number,
    z: number,
    color: string,
    angle = 0,
    scale = 1,
  ) {
    const pad = joint(r, x, height(x, z) + 0.094, z);
    pad.rotation.y = angle;
    pad.scale.setScalar(scale);
    glow(pad, 0, 0, 0.062, color, 0.26).scale.set(0.26, 0.036, 0.21);
    for (let i = -1; i <= 1; i++)
      glow(pad, i * 0.108, 0, -0.115 + 0.04 * Math.abs(i), color, 0.093);
    return pad;
  }
  const foxSpirit = fox(root),
    shadow = fox(root);
  shadow.root.position.set(-9, 31, -211);
  shadow.root.scale.setScalar(0.58);
  const gate = joint(root, 0, 31, -197);
  for (const s of [-1, 1]) {
    pillar(s * 2.4, -197, 4);
    for (let i = 0; i < 4; i++)
      block(gate, base, s * (0.27 + i * 0.5), 1.83, 0, 0.43, 3.65, 0.22);
    for (const y of [0.6, 2.9])
      block(gate, gold, s * 1.03, y, 0.13, 2, 0.08, 0.1);
    for (let i = 0; i < 8; i++)
      block(fixed, stone, s * (3.4 + i * 0.92), 31.62, -197, 0.89, 1.44, 0.74);
    for (let i = 0; i < 17; i++) {
      const x = s * (15 + Math.sin(i) * 1.7),
        z = -186 - i * 1.72,
        y = height(x, z);
      part(fixed, "post", "#553e42", x, y + 2, z, 0.45, 5);
      for (let j = 0; j < 3; j++)
        part(
          fixed,
          "cone",
          j === 2 ? "#487c79" : "#295456",
          x,
          y + 3.6 + j * 1.28,
          z,
          3.8 - j * 0.57,
          4.2,
        );
    }
  }
  for (let i = 0; i < 3; i++)
    block(
      fixed,
      [base, moss, base][i],
      0,
      34.84 + i * 0.19,
      -197,
      6.5 + i * 0.54,
      0.22,
      1.58 + i * 0.28,
    );
  for (let i = -4; i <= 4; i++)
    part(
      fixed,
      "dot",
      gold,
      i * 0.55,
      34.46 + 0.019 * i * i,
      -196.52,
      0.14,
      0.34,
      0.11,
    );
  for (let j = 0; j < 10; j++)
    for (let i = -7; i <= 7; i++)
      block(
        fixed,
        (i + j) % 3 ? stone : "#767f88",
        i * 0.98,
        height(i * 0.98, -187 - j) + 0.002,
        -187 - j,
        0.94,
        0.14,
        0.94,
      );
  for (let i = 0; i < 80; i++) {
    const x = (i % 2 ? 1 : -1) * (6.8 + Math.sin(i * 8) * 1.7),
      z = -187 - (i % 27),
      y = height(x, z);
    part(fixed, "post", white, x, y + 0.14, z, 0.075, 0.29);
    part(
      fixed,
      "round",
      i % 3 ? aqua : "#97a9ff",
      x,
      y + 0.3,
      z,
      0.34,
      0.25,
      0.34,
    );
  }
  for (let i = 0; i < 10; i++)
    paw(root, 0.29 * (i % 2 ? 1 : -1), -184 - i * 0.5, aqua);
  const lanternLights = mirrors.map(([x, z], i) => {
    const l = new T.PointLight("#ffd580", 0, 6);
    l.position.set(
      x + (directions[align[i]][0] * lengths[i]) / 2,
      33,
      z + (directions[align[i]][1] * lengths[i]) / 2,
    );
    root.add(l);
    return l;
  });
  const engines = mirrors.map(([x, z], i) => {
    const y = height(x, z);
    pillar(x, z, 1);
    const disk = joint(root, x, y + 1.45, z);
    part(disk, "post", gold, 0, 0, 0, 1.03, 0.18, 1.03, 0, Math.PI / 2);
    const glass = part(
      disk,
      "post",
      "#b6f5ff",
      0,
      0,
      0,
      0.86,
      0.21,
      0.86,
      0,
      Math.PI / 2,
    );
    const beam = glow(disk, 0, 0, 0.5, aqua, 0.1);
    const [dx, dz] = directions[align[i]],
      lx = x + (dx * lengths[i]) / 2,
      lz = z + (dz * lengths[i]) / 2;
    pillar(lx, lz, 0.84);
    const bulb = glow(root, lx, y + 1.38, lz, gold, 0.78);
    part(fixed, "roof", base, lx, y + 1.97, lz, 1.22, 0.44, 1.22);
    part(fixed, "orb", gold, lx, y + 2.25, lz, 0.2);
    return { disk, beam, bulb, glass };
  });
  glow(root, -4, 32.38, -189, gold, 1).scale.set(0.11, 0.11, 4);
  const arches = Array.from({ length: 3 }, (_, i) => {
    const z = -201 - 4 * i;
    for (const x of [-4, 0, 4]) pillar(x, z, 2.7);
    block(fixed, base, 0, 33.83, z, 9, 0.35, 1);
    return [-2, 2].map((x) => {
      const mark = joint(root, x, 33.3, z + 0.12);
      glow(mark, 0, 0, 0, white, 0.47);
      for (const s of [-1, 1])
        part(
          mark,
          "cone",
          gold,
          s * 0.18,
          0.19,
          0,
          0.26,
          0.46,
          0.22,
          -s * 0.38,
        );
      const wall = joint(root, x, 31, z);
      for (let j = -1; j <= 1; j++)
        part(wall, "cone", "#284f54", j * 1.1, 1.13, 0, 1.61, 2.7);
      return { mark, wall };
    });
  });
  const escape = joint(root);
  for (let j = 0; j < 10; j++)
    paw(escape, j % 2 ? 0.25 : -0.25, -196 - 0.4 * j, gold);
  const tracks = trail.map(([x, z], i) => [
    paw(root, x, z, gold, -2.4, 2),
    paw(root, x - 2.5, z, aqua, 1, 2),
  ]);
  const pads = bridge.map(([x, z], i) => {
    const pad = joint(root, x, height(x, z) + 0.1, z);
    block(pad, base, 0, 0, 0, 2, 0.18, 2.1);
    glow(pad, 0, 0.14, 0, gold, 0.6).scale.set(0.64, 0.08, 0.64);
    return pad;
  });
  block(fixed, "#20485e", 10, 30.94, -193, 5, 0.12, 10);
  for (let i = 0; i < 3; i++) {
    const x = 7 + i * 3;
    pillar(x, -186, 1.43);
    plaque(x, height(x, -186) + 1.18, -185.55, runes[i], 1.5);
  }
  plaque(10, 33.54, -186, "Read the pool in reverse", 5);
  const pool = joint(root, 10, 30.64, -184.1);
  block(pool, base, 0, 0, 0, 7.9, 0.18, 2.4);
  block(pool, "#277787", 0, 0.109, 0, 7.6, 0.05, 2.15);
  function emblem(r: T.Group, i: number) {
    if (i === 0) {
      glow(r, 0, 0, 0, white, 0.57);
      part(r, "round", "#246375", 0.104, 0.067, 0.06, 0.48);
    }
    if (i === 1) {
      for (let k = 0; k < 2; k++)
        part(r, "cone", "#8fffce", 0, k * 0.19, 0, 0.64 - 0.18 * k, 0.58);
    }
    if (i === 2) {
      glow(r, 0, 0, 0, gold, 0.41);
      for (let j = 0; j < 8; j++)
        glow(
          r,
          0.31 * Math.cos(j * 0.785),
          0.31 * Math.sin(j * 0.785),
          0,
          gold,
          0.1,
        );
    }
  }
  for (let i = 0; i < 3; i++) {
    const icon = joint(root, 7 + i * 3, height(7 + i * 3, -186) + 1.92, -186);
    emblem(icon, i);
    const reflected = joint(pool, 2.5 * (i - 1), 0.57, 0);
    reflected.rotation.x = -1.24;
    emblem(reflected, [1, 0, 2][i]);
  }
  // The chamber opens onto the courtyard through a luminous western trail.
  for (const x of [-13, -7]) pillar(x, -205, 3.45);
  block(fixed, base, -10, 32.45, -205, 6, 3.4, 0.4);
  for (let i = 0; i < 3; i++)
    block(
      fixed,
      stone,
      -10,
      34.23 + i * 0.17,
      -205,
      6.3 + i * 0.51,
      0.2,
      1 + i * 0.16,
    );
  block(fixed, "#634845", -10, 31.45, -203, 4, 0.9, 1);
  for (let i = 0; i < 5; i++)
    block(fixed, white, -11.5 + i * 0.73, 33, -204.74, 0.57, 0.69, 0.04);
  for (const x of [-11, -9]) part(fixed, "post", base, x, 32, -203, 0.76, 0.34);
  block(fixed, stone, -10, 32.19, -203, 1.1, 0.52, 0.6);
  for (let i = 0; i < 12; i++)
    paw(hidden, -4 - i * 0.5, -198 - i * 0.41, aqua, 1);
  for (let i = 0; i < 9; i++)
    glow(hidden, -11 + i * 0.23, 32.57 + 0.3 * Math.sin(i), -203, aqua, 0.2);
  const crystal = glow(hidden, -10, 33, -203, aqua, 0.85);
  crystal.scale.set(0.44, 1.14, 0.44);
  const silhouette = (r: T.Group, x: number, y: number, z: number) => {
    const o = joint(r, x, y, z);
    glow(o, 0, 1.48, 0, "#659bad", 0.47);
    glow(o, 0, 0.84, 0, "#659bad", 1).scale.set(0.54, 1.04, 0.49);
    for (const s of [-1, 1])
      glow(o, s * 0.14, 0.33, 0, "#659bad", 1).scale.set(0.19, 0.8, 0.22);
    return o;
  };
  const researcher = silhouette(past, -11.48, 30.82, -202.12),
    stranger = silhouette(past, -8.45, 31, -203.75);
  const arm = glow(researcher, 0.32, 1.13, -0.18, "#659bad", 1);
  arm.scale.set(0.76, 0.18, 0.18);
  for (const x of [-12.9, -7.1]) {
    block(fixed, stone, x, 32.13, -203.1, 0.28, 2.64, 3.7);
    block(fixed, moss, x, 33.51, -203.1, 0.52, 0.19, 3.83);
    for (let i = 0; i < 4; i++)
      block(fixed, base, x, 31.38 + i * 0.65, -201.35, 0.55, 0.61, 0.53);
  }
  for (let i = 0; i < 5; i++) {
    const x = -11.5 + i * 0.73;
    block(fixed, "#898477", x, 33.04, -204.71, 0.5, 0.53, 0.04);
    for (let j = 0; j < 1 + (i % 3); j++) {
      const a = x - 0.12 + 0.12 * j;
      part(fixed, "orb", "#464553", a, 33.04, -204.65, 0.12, 0.13, 0.08);
      block(fixed, "#585366", a, 32.9, -204.65, 0.105, 0.21, 0.08);
    }
  }
  for (const x of [-11, -9]) {
    part(fixed, "post", base, x, 32.24, -203, 0.65, 0.06);
    part(fixed, "post", stone, x, 32.29, -203, 0.22, 0.06);
    for (let i = 0; i < 3; i++)
      part(
        fixed,
        "post",
        "#35333a",
        x + 0.21 * Math.cos(i * 2.094),
        32.29,
        -203 + 0.21 * Math.sin(i * 2.094),
        0.11,
        0.04,
      );
  }
  block(fixed, base, -10, 32.18, -202.68, 0.87, 0.36, 0.05);
  for (let i = 0; i < 6; i++)
    glow(hidden, -10.32 + i * 0.13, 32.17, -202.64, gold, 0.067);
  for (let i = 0; i < 9; i++)
    part(
      fixed,
      "dot",
      "#5898a9",
      -11.81 + i * 0.4,
      31.96,
      -202.57,
      0.13,
      0.34,
      0.12,
      0.35 * i,
    );
  for (let i = 0; i < 8; i++)
    block(
      hidden,
      aqua,
      -5.2 - i * 0.52,
      31.12,
      -198.4 - i * 0.48,
      1.2,
      0.09,
      0.36,
    );
  silhouette(hidden, -7.3, 31, -201.6);
  const motes = joint(root);
  for (let i = 0; i < 22; i++)
    glow(
      motes,
      Math.sin(i * 3.1) * 1.32,
      0.25 + ((i * 0.63) % 2),
      Math.cos(i * 1.41) * 1.26,
      i % 2 ? gold : aqua,
      0.052,
    );
  for (const x of [-2.4, 2.4])
    for (let j = 0; j < 3; j++)
      glow(hidden, x, 32.1 + j * 0.67, -196.56, aqua, 0.25).scale.y = 0.46;

  for (let i = -2; i <= 2; i++)
    block(past, "#cc5938", i * 1.24, 35, -197, 1.24, 0.58, 2.36);
  for (let i = 0; i < 6; i++) paw(town, 178, 88 - i * 0.31, aqua);
  silhouette(town, -22, 0, -10);
  for (let i = 0; i < 7; i++) glow(town, -1.5 + i * 0.5, 1, 2.4, aqua, 0.12);
  pillar(4, -190, 1);
  batch(fixed);
  const mist = new T.Points(
    new T.BufferGeometry(),
    new T.PointsMaterial({
      size: 0.077,
      color: "#b1ffff",
      transparent: true,
      depthWrite: false,
      opacity: 0.83,
    }),
  );
  const seeds = new Float32Array(540);
  mist.geometry.setAttribute("position", new T.BufferAttribute(seeds, 3));
  mist.frustumCulled = false;
  root.add(mist);
  const haze = new T.MeshBasicMaterial({
    color: "#7bb9ff",
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const banks = Array.from({ length: 7 }, (_, i) => {
    const m = new T.Mesh(shapes.round, haze);
    m.scale.set(16, 1.6, 6);
    root.add(m);
    return m;
  });
  const moon = new T.PointLight("#7cfbff", 27, 17);
  root.add(moon);
  const veil = document.createElement("div");
  veil.id = "vision";
  document.body.append(veil);
  let puzzle = challenge(),
    echo = false,
    lift = 0,
    hint = 0,
    next = 0,
    nearGate = false;
  const s = c.getCampaignState;
  const solved = (id: "P02" | "P03" | "P04") => s().puzzles.includes(id);
  const bonded = () => s().guardians.includes("luma");
  const chapter = () => s().active.includes("MQ03");
  const reset = () => {
    veil.removeAttribute("data-walk");
    echo = false;
    veil.classList.remove("lit");
    forestGuide.target = undefined;
    puzzle = challenge();
    lift = hint = next = 0;
    nearGate = false;
  };
  function toggle() {
    if (!bonded() || state().menu || cinema.active() || g.ride) return;
    echo = !echo;
    veil.classList.toggle("lit", echo);
    fx(echo ? 694 : 352);
    if (echo) c.mark("tutorials", "echoVision");
    toast(
      echo
        ? chapter()
          ? "Echo Vision · Follow the blue tracks"
          : "Echo Vision · Look for traces of the past"
        : "Echo Vision faded",
    );
  }
  function use(
    id: string,
    x: number,
    z: number,
    label: string,
    enabled: () => boolean,
    run: () => void,
  ) {
    targets.push({
      id: "shrine." + id,
      kind: "object",
      space: "",
      point: { x, y: height(x, z), z },
      label,
      range: 2.35,
      enabled,
      run,
    });
  }
  use(
    "prints",
    0,
    -188,
    "Inspect luminous tracks",
    () => chapter() && !solved("P02"),
    () => {
      if (!investigated(s())) {
        toast("Ask Mio, Aki and Jun about the feather first.");
        return;
      }
      c.markPuzzleSolved("P02");
      talk(
        "Paw prints",
        "One trail shines even in shadow. Turn the mirrors from the sun source, through each lantern, to the gate.",
      );
    },
  );
  mirrors.forEach(([x, z], i) =>
    use(
      "sun" + i,
      x,
      z,
      "Turn mirror " + (i + 1),
      () => solved("P02") && !solved("P03"),
      () => {
        const before = lit(puzzle.angles).filter(Boolean).length;
        if (puzzle.rotate(i)) {
          c.markPuzzleSolved("P03");
          fx(880);
          toast("All three lamps sing. Follow the silver fox arches.");
        } else {
          const n = lit(puzzle.angles).filter(Boolean).length;
          fx(n > before ? 642 : 320);
          toast(
            "Lanterns " +
              n +
              " / 3 · " +
              ["North", "East", "South", "West"][puzzle.angles[i]],
          );
        }
      },
    ),
  );
  use(
    "reset",
    4,
    -190,
    "Reset light puzzle",
    () => solved("P02") && !solved("P03"),
    () => {
      puzzle.reset();
      toast("Mirrors reset. Start at the southwest stone.");
    },
  );
  use(
    "help",
    -2,
    -189,
    "Read shrine inscription",
    () => chapter(),
    () =>
      talk(
        "Stone inscription",
        solved("P03")
          ? "Pass beneath the fox faces. In the sanctuary, read the mirror from right to left."
          : [
              "Begin with the mirror nearest the golden ray.",
              "The first ray must travel north. Send the next across the courtyard.",
              "North, east, then north.",
            ][Math.min(hint++, 2)],
      ),
  );
  use(
    "retry",
    0,
    -198,
    "Reset forest path",
    () => solved("P03") && !solved("P04"),
    () => {
      puzzle.reset();
      toast("Follow the silver masks, not the dark pines.");
    },
  );
  use(
    "call",
    0,
    -211,
    "Call the winged fox",
    () => solved("P04") && !c.hasCompletedCinematic("S03"),
    () => cinema.play("S03"),
  );
  runes.forEach((name, i) =>
    use(
      name,
      7 + i * 3,
      -186,
      "Touch " + name,
      () => s().events.includes("starBridge") && !bonded(),
      () => {
        if (puzzle.touch(i)) {
          c.bondGuardian("luma");
          fx(892);
          talk(
            "New Ability Unlocked — Echo Vision",
            "Some things were never truly hidden. You simply couldn't see them before. Press Q to reveal a path behind the shrine.",
          );
        } else {
          fx(325 + 140 * puzzle.rune);
          toast(
            puzzle.rune
              ? "Seal " + puzzle.rune + " / 3"
              : "Read the reflected inscription backwards.",
          );
        }
      },
    ),
  );
  use(
    "device",
    -10,
    -203,
    "Reconstruct recording",
    () => echo && bonded() && !s().memories.includes("experiment"),
    () => cinema.play("S03b"),
  );
  for (const [id, x, z, text] of [
    ["eastTracks", 178, 88, "Two sets of prints. Only one leads away."],
    ["homeShadow", -22, -10, "The window remembers a person standing here."],
    ["fountainScript", 0, 3.3, "Seven lights, one reflection."],
  ] as const)
    use(
      id,
      x,
      z,
      "Read echo",
      () => echo && !s().clues.includes(id),
      () => {
        c.collectClue(id);
        talk("Echo", text);
      },
    );
  const register = [
    c.bus.on("PUZZLE_SOLVED", (id) => {
      if (id === "P03" || id === "P04") save();
    }),
    cinema.register(look),
    cinema.register(recording),
    c.bus.on("CAMPAIGN_LOADED", reset),
    c.bus.on("CAMPAIGN_RESET", reset),
    c.bus.on("QUEST_STARTED", (id) => {
      if (id === "MQ05") {
        toggleOff();
        toast("Memory recovered · Resonance 001");
        queueMicrotask(save);
      }
    }),
    c.bus.on("ABILITY_UNLOCKED", (a) => {
      if (a === "echoVision") {
        forestGuide.target = undefined;
        save();
      }
    }),
  ];
  function toggleOff() {
    veil.removeAttribute("data-walk");
    if (echo) {
      echo = false;
      veil.classList.remove("lit");
    }
  }
  function back(x: number, z: number, text: string) {
    p.set(x, height(x, z), z);
    g.vy = 0;
    toast(text);
    fx(224);
  }
  function advance() {
    if (!chapter() || g.room || g.ride || g.sit) return;
    if (!solved("P02") && !investigated(s())) return;
    if (!solved("P02")) {
      if (!nearGate) {
        g.way = [0, -183];
        nearGate = true;
        toast("Nobody remembers her. Your companion turns north.");
      }
      if (near(0, -183, 7) || near(0, -192, 9))
        c.discoverLocation("ridge.gate");
      if (near(0, -192, 8)) {
        c.discoverLocation("forest.shrine");
        g.way = null;
      }
    }
    if (!solved("P03")) return;
    if (!solved("P04")) {
      const row = puzzle.row;
      if (
        Math.abs(p.z + 201 + row * 4) < 0.8 &&
        Math.abs(p.x) < 4 &&
        Math.abs(p.x) > 0.62
      ) {
        const side = p.x < 0 ? -2 : 2;
        if (!puzzle.cross(side)) {
          back(
            0,
            -198.5,
            puzzle.misses > 1
              ? "Follow " +
                  puzzle.lanes.map((a) => (a < 0 ? "west" : "east")).join(", ")
              : "The trees shift. Look for the silver fox.",
          );
          return;
        }
        fx(490 + row * 125);
        if (puzzle.row === 3) {
          c.markPuzzleSolved("P04");
          toast("A fox waits by the northern stone.");
        } else toast("Fox arch " + puzzle.row + " / 3");
      }
    } else if (!c.hasCompletedCinematic("S03")) {
      if (near(0, -211, 1.5) && !g.vy) cinema.play("S03");
    } else if (!s().events.includes("foxTrail")) {
      const [x, z] = trail[puzzle.prints] ?? trail[0];
      if (near(x, z, 1.02)) {
        if (puzzle.track(true)) {
          markTrial(c, "foxTrail");
          toast("Cross the stars. Step only on lit stones.");
        } else toast("Sun prints " + puzzle.prints + " / 4");
        fx(625);
      } else if (near(x - 2.5, z, 0.84)) {
        puzzle.track(false);
        back(2, -211, "Blue is a reflection. Follow gold.");
      }
    } else if (!s().events.includes("starBridge")) {
      const i = bridge.findIndex(([x, z]) => near(x, z, 1));
      if (i === puzzle.steps) {
        if (puzzle.step(i)) {
          markTrial(c, "starBridge");
          toast("Read the reflection backwards.");
        }
        fx(480 + i * 75);
      } else if (
        Math.abs(p.x - 10) < 2.5 &&
        p.z > -197 &&
        p.z < -188.5 &&
        !bridge.some(
          ([x, z], j) =>
            j >= puzzle.steps - 1 &&
            j <= puzzle.steps + 1 &&
            Math.abs(p.x - x) < 1.05 &&
            Math.abs(p.z - z) < 1.08,
        )
      ) {
        puzzle.fall();
        back(10, -198.55, "Return to the gold star.");
      }
    }
  }
  return {
    vision: () => echo,
    toggle,
    dispose() {
      register.forEach((f) => f());
      reset();
      veil.remove();
      foxSpirit.dispose();
      shadow.dispose();
      mist.geometry.dispose();
      mist.material.dispose();
      haze.dispose();
      mats.forEach((m) => m.dispose());
      textures.forEach((t) => t.dispose());
      fixed.children.forEach((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      root.removeFromParent();
      town.removeFromParent();
    },
    free(x: number, z: number) {
      if (z > -184 || Math.abs(x) > 16 || !s().flags.includes("resetSeen"))
        return true;
      if (
        Math.abs(z + 197) < 0.5 &&
        Math.abs(x) < 10 &&
        (!solved("P03") || Math.abs(x) > 2.05)
      )
        return false;
      if (
        solved("P03") &&
        !solved("P04") &&
        Math.abs(x) < 5 &&
        [-201, -205, -209].some((row) => Math.abs(z - row) < 0.55) &&
        (Math.abs(x) < 0.64 || Math.abs(x) > 3.36)
      )
        return false;
      if (
        (Math.abs(z + 197) < 0.68 && Math.abs(Math.abs(x) - 2.4) < 0.65) ||
        mirrors.some(([a, b]) => Math.hypot(x - a, z - b) < 0.65)
      )
        return false;
      return !(
        (Math.abs(x + 10) < 3.1 && Math.abs(z + 205) < 0.45) ||
        (Math.abs(Math.abs(x + 10) - 2.9) < 0.47 &&
          Math.abs(z + 203.1) < 2.1) ||
        (Math.abs(x + 10) < 2.2 && Math.abs(z + 203) < 0.63)
      );
    },
    update(t: number, dt: number, f?: Frame) {
      const memory = f?.scene === "S03b",
        show = f?.scene === "S03";
      const awake = s().flags.includes("resetSeen");
      root.visible = awake && !g.room && (near(0, -198, 77) || memory || show);
      town.visible = echo && !g.room;
      if (!awake) return;
      if (!f && !state().menu && !g.ride && !g.room) {
        if (g.t > next) {
          next = g.t + 0.15;
          forestGuide.target =
            chapter() && !solved("P02") && investigated(s()) && p.z > -187
              ? { x: 0, z: p.z > -145 ? -145 : -188 }
              : undefined;
        }
        advance();
      } else forestGuide.target = undefined;
      if (!root.visible) return;
      if (memory && f.time >= 8 && f.time < 16)
        veil.setAttribute("data-walk", "WASD / arrows · Explore the memory");
      else veil.removeAttribute("data-walk");
      const complete = solved("P03"),
        litNow = lit(complete ? align : puzzle.angles);
      lift = Math.min(1, lift + (complete ? dt * 0.55 : 0));
      gate.position.y = 31 - lift * 4;
      gate.visible = lift < 1;
      escape.visible = complete && !solved("P04");
      hidden.visible = echo || memory;
      past.visible = memory;
      researcher.rotation.z = 0.1 * Math.sin(t * 2);
      arm.rotation.z = 0.35 * Math.sin(t * 3);
      stranger.visible = memory && f.time > 17;
      crystal.rotation.y = t;
      engines.forEach(({ disk, beam, bulb }, i) => {
        const dir = complete ? align[i] : puzzle.angles[i];
        disk.rotation.y = Math.PI - (dir * Math.PI) / 2;
        const length = litNow[i] ? lengths[i] : 2.6;
        beam.scale.set(0.105, 0.105, length);
        beam.position.z = length / 2;
        beam.visible = i === 0 || litNow[i - 1];
        bulb.visible = litNow[i];
        lanternLights[i].intensity = litNow[i] ? 9 + Math.sin(t * 2 + i) : 0;
      });
      arches.forEach((pair, i) =>
        pair.forEach(({ mark, wall }, j) => {
          mark.visible = complete && puzzle.lanes[i] === (j ? 2 : -2);
          wall.visible = !mark.visible && !solved("P04");
        }),
      );
      tracks.forEach((pair, i) =>
        pair.forEach(
          (m) =>
            (m.visible =
              c.hasCompletedCinematic("S03") &&
              !s().events.includes("foxTrail") &&
              i >= puzzle.prints),
        ),
      );
      pads.forEach((m, i) => {
        m.visible =
          memory ||
          echo ||
          s().events.includes("starBridge") ||
          (s().events.includes("foxTrail") &&
            i >= puzzle.steps - 1 &&
            i <= puzzle.steps + 1);
        m.position.y =
          height(m.position.x, m.position.z) + 0.1 + 0.04 * Math.sin(t * 2 + i);
      });
      const a = mist.geometry.attributes.position;
      for (let i = 0; i < a.count; i++)
        a.setXYZ(
          i,
          12 * Math.sin(i * 13 + t * 0.09),
          31 + ((i * 0.43 + t * 0.3) % 5),
          -199 + 13 * Math.cos(i * 27 + t * 0.09),
        );
      a.needsUpdate = true;
      banks.forEach((m, i) =>
        m.position.set(
          6 * Math.sin(i * 15 + t * 0.16),
          31 + lift * 1.6 + 0.3 * Math.cos(t + i),
          -188 - i * 4,
        ),
      );
      moon.position.set(4 * Math.sin(t * 0.32), 34, -194);
      moon.color.set(memory ? gold : aqua);
      shadow.root.visible = complete && !solved("P04");
      shadow.update(t);
      const l = foxSpirit.root;
      l.visible = show || (c.hasCompletedCinematic("S03") && !bonded());
      motes.visible = l.visible;
      if (l.visible) {
        const u = show ? f.time : 16,
          b = T.MathUtils.smoothstep(u, 10.3, 13);
        l.position.set(
          u < 3 ? -2.6 - u * 0.65 : 0.86 * b,
          u < 3 ? 31 : 35.25 - 4.25 * b + 2 * Math.sin(b * Math.PI),
          u < 3 ? -197.6 : -197 + 3 * b,
        );
        if (!show) {
          const [x, z] = s().events.includes("starBridge")
            ? [10, -187]
            : s().events.includes("foxTrail")
              ? [10, -189]
              : trail[Math.min(3, puzzle.prints)];
          l.position.set(
            x + 1,
            height(x + 1, z) + 0.22 * Math.sin(t * 2),
            z - 1,
          );
          l.rotation.y = Math.atan2(p.x - x - 1, p.z - z + 1);
        } else l.rotation.y = u < 3 ? -1.57 : 0.14;
        motes.position.copy(l.position);
        motes.rotation.y = t * 0.47;
        foxSpirit.update(t, u < 3);
      }
    },
  };
}
