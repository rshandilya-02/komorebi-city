import * as T from "three";
import { joint, part } from "./art";
import { g, p, state, talk, toast } from "./state";
import { height } from "./layout";
import { enter, leave } from "./rooms";
import { save } from "./saves";
import { fx } from "./sound";
import { campaign as c } from "./campaign/controller";
import { cinema } from "./campaign/cinema";
import type { Frame } from "./campaign/timeline";
import type { Id } from "./campaign/ids";
import type { Target } from "./campaign/spatial";
import {
  lakeFilms,
  deep,
  passage,
  notes,
  song,
  reservoir,
} from "./campaign/lake";
import { sunken, plate, ghost, arch, halo, releaseWater } from "./waterArt";
const s = c.getCampaignState,
  has = (id: Id<"clues">) => s().clues.includes(id),
  bond = () => s().guardians.includes("mizu"),
  mizu = () => s().encounters.includes("mizu"),
  seen = (id: string) => s().fired.includes("dialogue." + id);
const light = "Lighthouse",
  gold = "#ffbf59",
  aqua = "#8bfff1";
export function descend() {
  if (!c.hasCompletedCinematic("S04a") || g.room) return false;
  p.set(-52, height(-52, 186), 186);
  enter(deep);
  p.set(700, 0, 21);
  g.vy = 0;
  g.pitch = 0.34;
  c.collectClue("drowned");
  toast("Drowned Street · A bubble of warm air surrounds you both.");
  save();
  return true;
}
export function lake(
  group: T.Group,
  outdoor: Target[],
  vision: () => boolean,
  gl: T.WebGLRenderer,
) {
  const root = joint(group),
    shore = joint(root),
    tower = joint(root, 600),
    gate = joint(shore, -52, height(-52, 188), 188);
  const b = reservoir(),
    inside: Target[] = [],
    powers = new Set<Target>();
  let district: ReturnType<typeof sunken> | undefined,
    room = "",
    film = "",
    time = 0,
    lastEcho = false,
    echoTime = 0;
  arch(gate, 0, 0);
  const portal = halo(gate, 0, 1.85, 0, 1.68);
  portal.rotation.x = 0;
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++)
      part(
        gate,
        "dot",
        i % 2 ? gold : aqua,
        side * 2.2,
        0.96 + i * 0.6,
        -0.405,
        0.28,
        0.39,
        0.12,
      );
  const rings = [0, 1, 2].map((i) =>
    halo(shore, -52, -1.15, 194 + i * 4, 2 + i),
  );
  const dock = joint(shore, 0, -1.47, 198),
    keeper = ghost(dock, 1, 1);
  part(dock, "cone", gold, 1.6, 1.55, 1, 0.61, 0.81);
  for (let i = 0; i < 8; i++)
    part(dock, "orb", aqua, (i % 2) * 0.33, 0.07, -i * 0.59, 0.23, 0.06, 0.39);
  const wakes = notes.map((_, i) => halo(dock, 0, 0.15, 4, 1 + i));
  const stone = part(shore, "post", "#749993", 43, -1, 7, 2.3, 0.5),
    rune = halo(shore, 42, 0.06, 7, 1),
    letter = halo(shore, 0, 0.06, 3, 1);
  const dial = joint(tower, 0, 1.96, -3.6);
  for (let j = 0; j < 10; j++)
    part(
      dial,
      "post",
      j % 2 ? gold : aqua,
      0,
      j * 0.1,
      0,
      1.38 - Math.abs(j - 5) * 0.1,
      0.09,
    );
  part(dial, "box", gold, 0, 0.5, 0.78, 0.16, 1.34, 0.22);
  const marks = plate(tower, 2.26, 2.46, -3.85, "SE   ·   III   ·   ◇", 3.4);
  const controls = ["Lens", "Timing", "Mirror"].map((label, i) => {
    const x = (i - 1) * 2.65;
    part(tower, "box", "#8e533c", x, 0.61, -3.6, 2.5, 1.2, 1.56);
    part(tower, "box", "#403441", x, 1.17, -3.6, 2.55, 0.14, 1.59);
    const a = halo(tower, x, 1.52, -3.1, 0.44, gold);
    a.rotation.x = -0.38;
    const hand = part(tower, "box", gold, x, 1.52, -3.05, 0.1, 0.85, 0.1);
    plate(tower, x, 0.71, -2.78, label, 1.66);
    return { a, hand };
  });
  for (let i = 0; i < 4; i++) {
    part(tower, "box", gold, 3.7 + i * 0.46, 2.74, -4.78, 0.44, 0.69, 0.1);
    part(tower, "box", "#5f4250", 3.7 + i * 0.46, 2.74, -4.71, 0.38, 0.62, 0.1);
    part(
      tower,
      "gable",
      "#cfaf88",
      3.7 + i * 0.46,
      2.66,
      -4.65,
      0.32,
      0.24,
      0.06,
    );
  }
  part(tower, "box", "#76432c", 3.8, 0.56, 1, 1.56, 1.12, 1.56);
  part(tower, "box", "#fce4b3", 3.8, 1.21, 1, 1.22, 0.15, 0.81);
  plate(tower, 3.8, 1.85, 1, "Logbook", 1.72);
  const enabled = () =>
    s().active.includes("MQ05") || s().completed.includes("MQ05");
  const signal = () => s().puzzles.includes("P05"),
    bells = () => s().puzzles.includes("P06");
  const grant = (id: Id<"clues">, message: string) => {
    if (c.collectClue(id)) {
      fx(764);
      toast(message);
      save();
    }
  };
  function use(
    space: string,
    x: number,
    z: number,
    label: string,
    when: () => boolean,
    run: () => void,
    power = false,
    range = 2.25,
  ) {
    const t: Target = {
      space,
      id: "lake." + label,
      label: (power ? "R · " : "") + label,
      kind: "object",
      priority: 1,
      point: { x, y: height(x, z), z },
      enabled: () => enabled() && when(),
      range,
      run,
    };
    if (power) powers.add(t);
    (space ? inside : outdoor).push(t);
  }
  const here = (
    x: number,
    z: number,
    l: string,
    w: () => boolean,
    r: () => void,
    power = false,
  ) => use(deep, 700 + x, z, l, w, r, power);
  const ready = () => has("lakeLog") && seen("reiBell") && !signal();
  const words = [
    ["North", "East", "South-east"],
    ["One", "Three", "Two"],
    ["Round", "Square", "Diamond"],
  ];
  use(
    light,
    603.8,
    1,
    "Keeper's log",
    () => true,
    () => {
      c.collectClue("lakeLog");
      talk(
        "Keeper's log",
        "Aim southeast. One flash per note. Find the mirror mark above the lens with Q. The call is " +
          song +
          ".",
      );
    },
  );
  words.forEach((list, i) =>
    use(
      light,
      600 + (i - 1) * 2.65,
      -3,
      "Turn " + ["lens", "timing", "mirror"][i],
      ready,
      () => {
        const n = (b.signal[i] = (b.signal[i] + 1) % 3);
        fx(282 + n * 86);
        toast(
          list[n] + " · " + b.signal.map((v, k) => words[k][v]).join(" / "),
        );
        if (b.lit) {
          c.markPuzzleSolved("P05");
          toast("Signal aligned · Send from the central lens");
          save();
        }
      },
    ),
  );
  use(
    light,
    600,
    -3,
    "Send signal",
    () => signal() && !c.hasCompletedCinematic("S04a"),
    () => {
      leave();
      g.vy = 0;
      cinema.play("S04a");
    },
  );
  use(light, 596, 2, "Reset signal", ready, () => {
    b.reset();
    toast("Southeast · Three flashes · Diamond");
  });
  plate(tower, -4, 1.3, 2, "Reset", 1.3);
  part(tower, "post", gold, -4, 0.44, 2, 0.56, 0.88);
  use(
    "",
    0,
    198,
    "Remember the keeper",
    () => vision() && !has("dockBell"),
    () => {
      c.collectClue("dockBell");
      c.recoverMemory("bell");
      talk(
        "Pier · years ago",
        "A woman pulls the rope three times. Across the water, kitchen windows light up one by one. Supper is ready.",
      );
    },
  );
  use("", -52, 188, "Descend", () => c.hasCompletedCinematic("S04a"), descend);
  use(
    "",
    42,
    7,
    "Lift stepping stone",
    () => bond() && !has("riverStone"),
    () =>
      grant("riverStone", "A child's initials are cut into the river stone."),
    true,
    1.65,
  );
  use(
    "",
    0,
    3,
    "Lower fountain",
    () => bond() && !has("fountainLetter"),
    () =>
      grant(
        "fountainLetter",
        "Beneath the water · Keep a light on for the ferry.",
      ),
    true,
  );
  here(
    0,
    23,
    "Surface",
    () => true,
    () => {
      leave();
      g.vy = 0;
      g.yaw = 0;
      if (has("newspaper")) {
        grant("surface", "The bakery is open. Rei is back at the river.");
        if (s().active.includes("MQ06")) g.way = [39, 7];
      }
      save();
    },
  );
  const reset = () => {
    b.reset();
    toast("Mechanisms reset · Completed paths stay open");
  };
  here(-5, 19, "Reset valves", () => !has("lowWater"), reset);
  here(0, 5, "Reset channels", () => has("lowWater") && !has("basins"), reset);
  here(
    0,
    -17.5,
    "Remember the call",
    () => !bond() && (!mizu() || has("tide")),
    () => {
      b.reset();
      toast("Rei's call · " + song);
    },
  );
  notes.forEach((note, i) => {
    const x = (i - 1) * 4;
    here(
      x,
      14,
      "Valve " + (i + 1),
      () => !has("lowWater"),
      () => {
        b.valves[i] = !b.valves[i];
        fx(311);
        toast("Water level " + b.level + " / 6 · Drain to II");
        if (b.level === 2) grant("lowWater", "The path to the plaza is clear");
      },
    );
    const ring = (final: boolean) => {
      if (final && !b.flow[i])
        return toast("Feed this bell from its channel first");
      fx([392, 523, 294][i]);
      if (b.ring(i, final)) {
        b.reset();
        if (final) {
          if (c.bondGuardian("mizu")) {
            toast("Water Resonance · Press R at the east seal in the plaza");
            save();
          }
        } else {
          c.markPuzzleSolved("P06");
          toast("Listen beneath the middle bell");
          save();
        }
      } else
        toast(
          b.beat
            ? note + " · " + b.beat + " / 3"
            : "A broken phrase. Begin again · " + song,
        );
    };
    here(
      x,
      -20,
      "Ring " + note,
      () => has("basins") && !bells(),
      () => ring(false),
    );
    here(
      x,
      -15,
      "Open tide gate " + (i + 1),
      () => mizu() && !has("tide") && !b.gates[i],
      () => {
        b.gates[i] = true;
        fx(438);
        if (b.gates.every(Boolean))
          grant("tide", "The stepping stones rise. Follow the echo north.");
      },
    );
    here(
      x,
      -28.7,
      "Trace " + note,
      () => has("tide") && !has("stream"),
      () => {
        if (vision() && i === 1)
          grant("stream", "Restore each current, then play " + song);
        else toast("Q · Look for the keeper who remains.");
      },
    );
    here(
      x,
      -28.7,
      "Feed " + note,
      () => has("stream") && !bond() && !b.flow[i],
      () => {
        b.flow[i] = true;
        fx(565);
        toast(note + " · current restored");
      },
    );
    here(
      x,
      -34,
      "Sound " + note,
      () => has("stream") && !bond(),
      () => ring(true),
    );
  });
  [-4, 4].forEach((x, i) =>
    here(
      x,
      3,
      "Turn " + (i ? "east" : "west") + " channel",
      () => has("lowWater") && !has("basins"),
      () => {
        b.channels[i] = (b.channels[i] + 1) % 4;
        fx(398);
        toast(
          ["North", "East", "South", "West"][b.channels[i]] +
            " · Route out to the basins",
        );
        if (b.filled)
          grant("basins", "Two full bowls · The northern bridge rises");
      },
    ),
  );
  here(
    0,
    -20,
    "Listen to the water",
    () => bells() && !mizu(),
    () => cinema.play("S04"),
  );
  here(
    6,
    0,
    "Open archive",
    () => bond() && !has("press"),
    () => {
      c.mark("tutorials", "waterResonance");
      grant("press", "The east sluice drains and the press rises.");
    },
    true,
  );
  const print = document.createElement("div");
  print.className = "archivePrint";
  document.body.append(print);
  const paper = document.createElement("dialog");
  paper.className = "gazette";

  paper.innerHTML =
    '<small>VALLEY GAZETTE　 ·　 September 18　 /　 38 years ago</small><h2>KOMOREBI VALLEY DISASTER</h2><strong>Search for survivors continues after catastrophic dam collapse.</strong><div class="printPhoto"></div><em>Komorebi, before the flood</em><p>The mountain dam failed at approximately 11:47 PM on September 17. Officials confirmed widespread flooding throughout the valley.</p><p>Several residents remain unaccounted for. An experimental research facility near the mountain was also affected.</p><button>Compare photograph · E</button>';
  let unlock: undefined | (() => void);
  const close = () => {
    paper.close();
    paper.remove();
    unlock?.();
    unlock = undefined;
  };
  function read() {
    close();
    if (!has("newspaper")) cinema.play("S04b");
  }
  paper.querySelector("button")!.onclick = read;
  paper.onkeydown = (e) => {
    e.stopPropagation();
    if (!e.repeat && e.code === "KeyE") read();
  };
  paper.oncancel = close;
  here(
    15,
    0,
    "Read newspaper",
    () => has("press"),
    () => {
      if (g.vy || !district) return;
      print.style.backgroundImage = (
        paper.querySelector(".printPhoto") as HTMLElement
      ).style.backgroundImage =
        "url(" + district.photo(gl, group.parent as T.Scene) + ")";
      unlock = restrict({
        activity: "CINEMATIC",
        block: ["move", "camera", "interact", "vehicle"],
      });
      document.body.append(paper);
      paper.showModal();
    },
  );
  const resetAll = () => {
    b.reset();
    close();
    print.style.backgroundImage = "";
  };
  const off = [
    ...lakeFilms.map((f) => cinema.register(f)),
    c.bus.on("CAMPAIGN_LOADED", () => {
      resetAll();
      if (s().active.includes("MQ06")) {
        if (has("newspaper") && !g.room) c.collectClue("surface");
        g.way = has("surface") ? [39, 7] : [-52, 188];
      } else if (s().active.includes("MQ05") && seen("reiBell"))
        g.way = [-63, 170];
    }),
    c.bus.on("CAMPAIGN_RESET", resetAll),
    c.bus.on("DIALOGUE_COMPLETED", (id) => {
      if (id === "reiBell") g.way = [-63, 170];
    }),
    c.bus.on("QUEST_STARTED", (id) => {
      if (id === "MQ06") g.way = [-52, 188];
      if (id === "MQ07") {
        g.way = null;
        toast("Something beneath Komorebi remembers.");
      }
    }),
  ];
  return {
    inside,
    powers,
    free: (x: number, z: number) => passage(x, z, has),
    update(dt: number, f: Frame | undefined) {
      if (g.room !== room) {
        room = g.room;
        if (
          (room === light && g.way?.[0] === -63) ||
          (room === deep && g.way?.[0] === -52)
        )
          g.way = null;
        if (room === deep) {
          b.reset();
          district = sunken(group, state().s.quality === "Low");
        } else {
          district?.dispose();
          district = undefined;
        }
      }
      root.visible = enabled() && !district;
      tower.visible = room === light;
      shore.visible = !room;
      if (film !== (f?.scene ?? "")) {
        if (film === "S04b") document.body.style.removeProperty("--print");
        film = f?.scene ?? "";
        time = 0;
      }
      if (!enabled()) return;
      if (film === "S04b" && f && district) {
        if (!print.style.backgroundImage)
          print.style.backgroundImage =
            "url(" + district.photo(gl, group.parent as T.Scene) + ")";
        document.body.style.setProperty(
          "--print",
          String(Math.sin((Math.PI * f.time) / 10)),
        );
      }
      if (film === "S04a")
        for (const [i, hz] of [294, 392, 523].entries()) {
          const cue = 4.5 + i;
          if (time < cue && time + dt >= cue) fx(hz);
        }
      if (film === "S04c" && time < 2.6 && time + dt >= 2.6) fx(294);
      time += dt;
      if (
        !room &&
        !f &&
        seen("reiFlood") &&
        !c.hasCompletedCinematic("S04c") &&
        !state().menu &&
        !g.ride &&
        Math.hypot(p.x - 39, p.z - 7) < 9
      )
        cinema.play("S04c");
      if (district) {
        district.update(g.t, dt, f, b, has, vision(), mizu(), bond());
        return;
      }
      if (room === light) {
        dial.rotation.y = g.t * 0.72;
        marks.visible = vision();
        controls.forEach(({ a, hand }, i) => {
          const good = signal() || b.signal[i] === [2, 1, 2][i];
          a.material.color.set(good ? aqua : gold);
          hand.rotation.z = -(signal() ? [2, 1, 2][i] : b.signal[i]) * 1.05;
        });
      } else if (!room) {
        const rising = f?.scene === "S04a";
        portal.material.opacity = 0.58 + 0.33 * Math.sin(g.t * 2);
        gate.visible = rising || c.hasCompletedCinematic("S04a");
        gate.position.y =
          height(-52, 188) -
          (rising ? 5 * (1 - T.MathUtils.smoothstep(f.time, 4, 8)) : 0);
        rings.forEach((m, i) => {
          m.visible = gate.visible;
          m.scale.setScalar(1.8 + i * 0.6 + 0.22 * Math.sin(g.t * 2 + i));
        });
        dock.visible = vision();
        if (vision() && !lastEcho) echoTime = g.t;
        lastEcho = vision();
        keeper.children[5].rotation.z = -0.7 + Math.sin(g.t * 3) * 0.7;
        wakes.forEach((m, i) => {
          const t = g.t - echoTime - i * 0.55;
          m.visible = t > 0 && t < 5;
          m.scale.setScalar(1 + t * 0.62);
          m.material.opacity = Math.max(0, 1 - t / 5);
        });
        rune.visible = bond() && !has("riverStone");
        letter.visible = bond() && !has("fountainLetter");
        stone.position.y = T.MathUtils.damp(
          stone.position.y,
          has("riverStone") ? -0.24 : -1.7,
          4,
          dt,
        );
      }
    },
    dispose() {
      close();
      print.remove();
      document.body.style.removeProperty("--print");
      off.forEach((fn) => fn());
      district?.dispose();
      releaseWater(root);
    },
  };
}
import { restrict } from "./campaign/modes";
