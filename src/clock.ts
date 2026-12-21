import * as T from "three";
import { campaign as c } from "./campaign/controller";
import {
  clockFilms,
  works,
  Moment,
  tower,
  refuge,
  floors,
  marks,
} from "./campaign/clock";
import type { Id } from "./campaign/ids";
import type { Target } from "./campaign/spatial";
import type { Frame } from "./campaign/timeline";
import { cinema } from "./campaign/cinema";
import { forestGuide } from "./campaign/guide";
import { p, g, state, toast, talk, pressed } from "./state";
import { enter, leave } from "./rooms";
import { save } from "./saves";
import { fx } from "./sound";
import { breach, chamber } from "./clockArt";
const s = c.getCampaignState,
  has = (id: Id<"clues">) => s().clues.includes(id),
  solved = (id: Id<"puzzles">) => s().puzzles.includes(id),
  bond = () => s().guardians.includes("kiro"),
  met = () => s().encounters.includes("kiro"),
  known = () => s().fired.includes("dialogue.keeper"),
  done = c.hasCompletedCinematic;
export const collapse = () => done("S06a") && !has("sheltered");
function place(x: number, z: number) {
  p.set(x, 0, z);
  g.face = Math.PI;
  g.yaw = 0;
  g.pitch = 0.24;
  g.vy = 0;
  g.sit = false;
}
export function clockEntry(shelter = false) {
  if (g.room) leave();
  place(shelter ? 62 : 5, shelter ? 2 : -16);
  enter(shelter ? refuge : tower);
  place(900, shelter ? 4 : 8);
  c.collectClue(shelter ? "sheltered" : "towerKey");
  g.way = null;
  save();
}
function broken() {
  const a = new Moment(
    12,
    (t) => -Math.max(0, Math.min(1, (t - 3) / 4)) * 3,
    9,
  );
  a.speed = 0;
  return a;
}
export function clockScene(
  parent: T.Group,
  out: Target[],
  echo: () => boolean,
) {
  const inside: Target[] = [],
    keys = new Map<Target, string>();
  let n = 0,
    t = 0,
    b = works(),
    view: ReturnType<typeof chamber> | undefined,
    exterior: ReturnType<typeof breach> | undefined,
    tries = 0,
    pass = false,
    preview = false,
    locked = false,
    bridge = new Moment(6, (t) => -2 + 2 * Math.cos((t * Math.PI) / 3), 3),
    gear = broken(),
    practice = broken(),
    river = broken(),
    watch = broken(),
    box = broken();
  const live = () => s().completed.includes("MQ08");
  const floor = (k: number) => {
    n = k;
    t = 0;
    tries = 0;
    locked = pass = preview = false;
    b = works();
    bridge = new Moment(6, (t) => -2 + 2 * Math.cos((t * Math.PI) / 3), 3);
    view?.dispose();
    view = chamber(parent, k);
    place(900, k === 6 ? 4 : k === 5 && has("falling") ? -5 : 8);
    toast(k === 6 ? refuge : floors[k - 1]);
    fx(262 + k * 35);
  };
  const reset = () => {
    view?.dispose();
    view = undefined;
    n = 0;
    gear = broken();
    practice = broken();
    river = broken();
    watch = broken();
    box = broken();
    forestGuide.target = undefined;
  };
  function clue(id: Id<"clues">, msg: string) {
    if (c.collectClue(id)) {
      if (id === "escapeWind" || id === "floodgate") {
        const x = id === "escapeWind" ? 12 : 38;
        g.way = [x === 12 ? 38 : 41, 0];
        c.createCheckpoint("refuge", {
          x,
          z: 0,
          yaw: -Math.PI / 2,
          face: Math.PI / 2,
        });
      }
      fx(592);
      toast(msg);
      save();
    }
  }
  function use(
    k: number,
    x: number,
    z: number,
    label: string,
    ok: () => boolean,
    run: () => void,
    key = "E",
  ) {
    const a: Target = {
      space: k === 6 ? refuge : k ? tower : "",
      point: { x: k ? 900 + x : x, y: 0, z },
      id: "clock." + label,
      kind: label === "Ren" ? "npc" : "object",
      priority: 3,
      range: 2.36,
      label: key === "E" ? label : key + " · " + label,
      enabled: () => live() && (!k || k === n) && ok(),
      run,
    };
    keys.set(a, "Key" + key);
    (k ? inside : out).push(a);
  }
  use(
    0,
    5,
    -17,
    "Inspect clock",
    () => !has("stillDial"),
    () => clue("stillDial", "11:47 · The second hand keeps slipping back."),
  );
  use(
    0,
    2,
    -10,
    "Ren",
    () => !collapse(),
    () =>
      talk(
        "Ren",
        known()
          ? "Still have my key? Moon, Star, Sun. Listen for the pause between ticks."
          : "The clock is quiet today.",
      ),
  );
  use(
    0,
    5,
    -17,
    "Enter tower",
    () => known() && has("stillDial") && !collapse(),
    () => clockEntry(),
  );
  for (let i = 1; i <= 6; i++)
    use(
      i,
      0,
      9,
      "Leave",
      () => true,
      () => {
        leave();
        g.vy = 0;
      },
    );
  function up(k: number, ok: () => boolean) {
    use(k, 0, -9, "Upstairs", ok, () => floor(k + 1));
  }
  use(
    1,
    0,
    1,
    "Read diagram",
    () => true,
    () => {
      clue("shaft", "A tooth is missing.");
      talk(
        "Keeper's diagram",
        "Moon · Star · Sun. Set the wheels and visit the doors in this order. When the floor moves, wait for blue.",
      );
    },
  );
  up(1, () => has("shaft"));
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 4;
    use(
      2,
      x,
      3,
      "Rotate wheel " + (i + 1),
      () => !solved("P10"),
      () => {
        b.gears[i] = (b.gears[i] + 1) % 3;
        fx(318 + i * 50);
        if (b.linked) {
          c.markPuzzleSolved("P10");
          save();
          toast("Teeth engaged · Clockwise, reverse, clockwise");
        } else
          toast(
            b.gears.map((j) => marks[j]).join(" · ") +
              (++tries > 5 ? " → Moon, Star, Sun" : ""),
          );
      },
    );
    use(
      4,
      x,
      -2,
      "Door " + (i + 1),
      () => !has("gallery"),
      () => {
        if (!echo()) return toast("Use Q to see the earlier moment");
        if (b.door(i)) {
          clue("gallery", "The corridor unfolds · Replay the crossing");
          return;
        }
        place(900, 3);
        fx(b.index ? 550 : 190);
        toast(
          b.index
            ? b.index + " of 3 · " + marks[i]
            : ++tries > 1
              ? "Moon · Star · Sun"
              : "The minute repeats. Read the diagram.",
        );
      },
    );
    use(
      5,
      x,
      5,
      "Study dial " + (i + 1),
      () => met() && !has("seconds"),
      () => {
        if (echo() && i === 2)
          clue("seconds", "Cross when the blue circle appears");
        else toast("Q · Only one shadow still moves");
      },
    );
    use(
      5,
      x,
      -6,
      "Adjust clock " + (i + 1),
      () => has("falling") && !bond(),
      () => {
        b.rates[i] = (b.rates[i] % 3) + 1;
        fx(340 * b.rates[i]);
        toast("Match one beat · " + b.rates.join(" / "));
        if (b.rates.every((r) => r === 1) && c.bondGuardian("kiro")) {
          toast("Rewind unlocked · Z at the practice wheel");
          save();
        }
      },
    );
  }
  use(
    2,
    5,
    7,
    "Reset wheels",
    () => !solved("P10"),
    () => {
      b.reset();
      toast("Moon · Star · Sun");
    },
  );
  up(2, () => solved("P10"));
  up(3, () => has("swing"));
  use(
    5,
    5,
    8,
    "Reset trial",
    () => !bond() && met() && !has("falling"),
    () => {
      t = 0;
      place(900, 6);
      toast("Wait for blue, then walk north");
    },
  );
  use(
    5,
    5,
    -8,
    "Reset rates",
    () => has("falling") && !bond(),
    () => {
      b.reset();
      toast("Slow every clock to one beat");
    },
  );
  use(
    3,
    4,
    7,
    "Reset pendulum",
    () => !has("swing"),
    () => {
      t = 0;
      place(900, 6);
      toast("Two ticks until blue");
    },
  );
  use(
    4,
    0,
    5,
    "Reset gallery",
    () => !has("gallery"),
    () => {
      b.reset();
      toast("Moon · Star · Sun");
    },
  );
  use(
    4,
    0,
    -3,
    "Replay span",
    () => has("gallery") && !has("moment") && !preview,
    () => {
      bridge = new Moment(6, (t) => -2 + 2 * Math.cos((t * Math.PI) / 3), 3);
      bridge.zone(0.67, 9);
      preview = true;
      toast("Press E when the circle turns blue");
    },
  );
  use(
    4,
    0,
    -3,
    "Pin span",
    () => preview && !has("moment"),
    () => {
      if (bridge.value > -0.24)
        clue("moment", "Moment held · Cross to the stairs");
      else {
        preview = false;
        toast(
          ++tries > 1
            ? "Wait until the gold span turns level · about 4 seconds"
            : "Too far from level · Replay again",
        );
      }
    },
  );
  up(4, () => has("moment"));
  use(
    5,
    0,
    5,
    "Touch feather",
    () => !met(),
    () => {
      fx(659);
      cinema.play("S05c");
    },
  );
  function rewind(
    k: number,
    x: number,
    z: number,
    label: string,
    a: () => Moment,
    ok: () => boolean,
  ) {
    use(
      k,
      x,
      z,
      label,
      () => bond() && ok() && a().time > 3 && !a().reversing,
      () => {
        a().reverse(6);
        fx(240);
        toast("Rewind  ◀  −6 s  ━━━━━━  now");
      },
      "Z",
    );
  }
  rewind(
    5,
    -4,
    -9,
    "Practice · −6 s",
    () => practice,
    () => !has("lesson"),
  );
  use(
    5,
    0,
    -9,
    "Scan clock",
    () => has("lesson") && !has("blueprint") && echo(),
    () => clue("blueprint", "Missing tooth at twelve · Cool the shaft"),
  );
  use(
    5,
    4,
    -9,
    "Cool shaft",
    () => has("blueprint") && !has("cool"),
    () => clue("cool", "Turn the regulator at the center"),
    "R",
  );
  use(
    5,
    0,
    -9,
    "Move regulator",
    () => has("cool") && !has("regulate"),
    () => clue("regulate", "Reverse the broken wheel"),
    "G",
  );
  rewind(
    5,
    0,
    -9,
    "Restore tooth",
    () => gear,
    () => has("regulate") && !solved("P11"),
  );
  use(
    5,
    0,
    -9,
    "Synchronize",
    () => solved("P11") && !done("S06a"),
    () => cinema.play("S06a"),
  );
  use(
    0,
    11,
    -3,
    "Open wind lane",
    () => done("S06") && !has("escapeWind"),
    () => clue("escapeWind", "Follow the moving lights east"),
    "G",
  );
  use(
    0,
    38,
    0,
    "Drain bank",
    () => has("escapeWind") && !has("floodgate"),
    () => clue("floodgate", "Restore the river span"),
    "R",
  );
  rewind(
    0,
    41,
    0,
    "Restore bridge",
    () => river,
    () => has("floodgate") && !solved("P12"),
  );
  use(
    0,
    62,
    0,
    "Enter shelter",
    () => solved("P12"),
    () => clockEntry(true),
  );
  use(
    6,
    0,
    -10,
    "Memory Archive",
    () => !done("S06b"),
    () =>
      done("S06b") ? toast("Memory Archive · Locked") : cinema.play("S06b"),
  );
  rewind(
    0,
    -2,
    -9,
    "Pocket watch",
    () => watch,
    () => !has("oldWatch"),
  );
  rewind(
    6,
    -4,
    -7,
    "Music box",
    () => box,
    () => !has("musicBox"),
  );
  use(
    6,
    4,
    -7,
    "Read letter",
    () => echo() && !has("keeperNote"),
    () => {
      clue("keeperNote", "Ren's unsent letter");
      talk(
        "Ren",
        "I wound the alarm early, every night after that. I kept hoping someone would hear it.",
      );
    },
  );
  const off = [
    ...clockFilms.map((f) => cinema.register(f)),
    c.bus.on("CAMPAIGN_RESET", reset),
    c.bus.on("CAMPAIGN_LOADED", reset),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((e) =>
      c.bus.on(e, (id) => {
        if (id === "S06a") {
          if (g.room) leave();
          place(5, -16);
          g.yaw = Math.PI;
          save();
        }
        if (id === "S06") {
          c.createCheckpoint("refuge", { x: 5, z: -16, yaw: Math.PI, face: 0 });
          g.way = [11, -3];
          save();
        }
        if (id === "S06b") {
          g.way = null;
          save();
        }
      }),
    ),
  ];
  let guiding = false;
  return {
    keys,
    inside,
    free(x: number, z: number) {
      if (!n) return true;
      if (n === 2 && Math.abs(x - 900) > 2.43 && z < 1 && z > -7) return false;
      const u = Math.abs(x - 900);
      if (u > (n === 6 ? 5.3 : 7.45) || z > 10 || z < -10.4) return false;
      if (n === 1 && Math.hypot(u, z) < 1.2) return false;
      if (n === 4 && z < -3.55 && z > -7.5) return has("moment") && u < 1.45;
      if ((n === 3 || n === 5) && Math.abs(z) < 3.7)
        return u < 1.75 && (n === 3 || has("seconds"));
      return true;
    },
    update(dt: number, f?: Frame) {
      if (!live()) {
        if (exterior) exterior.root.visible = false;
        return;
      }
      if (!exterior) exterior = breach(parent);
      const active = collapse();
      if (
        !g.room &&
        active &&
        !done("S06") &&
        !cinema.active() &&
        !state().menu
      )
        cinema.play("S06");
      if (g.room === tower && !n)
        floor(
          has("moment")
            ? 5
            : has("swing")
              ? 4
              : solved("P10")
                ? 3
                : has("shaft")
                  ? 2
                  : 1,
        );
      if (g.room === refuge && n !== 6) {
        floor(6);
      }
      if (n && g.room !== tower && g.room !== refuge) {
        n = 0;
        view?.dispose();
        view = undefined;
      }

      exterior.root.visible = !g.room;
      exterior.update(
        g.t,
        f,
        active,
        has("sheltered"),
        solved("P12") ? 0 : river.value,
        has("floodgate"),
        watch.time,
      );
      if (!dt || state().menu) return;
      if (f?.scene !== "S05c") t += dt;
      if (preview) bridge.tick(dt);
      if (n === 2 && !b.linked && solved("P10")) b.gears.splice(0, 3, 1, 2, 0);
      if (n === 5 && b.rates[1] !== 1 && bond()) b.rates.fill(1);
      for (const a of [practice, gear, river, watch, box]) a.tick(dt);
      if (practice.time === 3 && !has("lesson")) {
        c.mark("tutorials", "rewind");
        clue("lesson", "Q · Scan the large clock");
      }
      if (gear.time === 3 && !solved("P11")) {
        c.markPuzzleSolved("P11");
        save();
        toast("Tooth seated · Synchronize");
      }
      if (river.time === 3 && !solved("P12")) {
        c.markPuzzleSolved("P12");
        g.way = [62, 0];
        save();
        toast("Cross now · The span will hold");
      }
      if (watch.time === 3 && !has("oldWatch"))
        clue("oldWatch", "Two names engraved inside. One was scratched out.");
      if (box.time === 3 && !has("musicBox")) {
        fx(880);
        clue("musicBox", "The last bar is the lullaby from the mill.");
      }
      if (n === 3 || n === 5) {
        const final = n === 5,
          cleared = has(final ? "falling" : "swing");
        const window = t % 6 > 2 && t % 6 < 5;
        if (!cleared && !f) {
          if (p.z >= 3.7) locked = false;
          else if (!locked && p.z > -4) {
            if (window) locked = true;
            else {
              place(900, 5.7);
              toast(
                ++tries > 1
                  ? "Wait at the circle for blue, then walk north"
                  : "The platform slipped · Try on blue",
              );
            }
          }
          if (locked && p.z < -3.8)
            clue(
              final ? "falling" : "swing",
              final
                ? "Set all three clocks to one beat"
                : "Across safely · Take the stairs",
            );
        }
        pass = cleared || locked || window;
      }
      if (n && view)
        view.update(
          t,
          f,
          b,
          echo(),
          pass,
          has("moment") ? 0 : preview ? bridge.value : -4,
          solved("P11") ? 0 : gear.value,
          has("lesson") ? 0 : practice.value,
          met(),
          done("S06a"),
          has("cool"),
          has("regulate"),
          practice.reversing ? 1 : gear.reversing ? 2 : 0,
          box.time,
        );
      if (active && !g.room && !f && done("S06")) {
        const x = has("escapeWind")
            ? has("floodgate")
              ? solved("P12")
                ? 62
                : 41
              : 38
            : 11,
          z = x === 11 ? -3 : 0;
        forestGuide.target = { x, z };
        guiding = true;
        if (
          !g.ride &&
          has("escapeWind") &&
          p.x > 12 &&
          p.x < 35 &&
          Math.abs(p.z) < 1.5 &&
          (pressed("KeyD") || pressed("KeyW")) &&
          Math.sin(g.face) > 0.6
        )
          p.x += dt * 2.2;
        if (
          !g.ride &&
          !solved("P12") &&
          p.x > 42 &&
          p.x < 55 &&
          Math.abs(p.z) < 4
        ) {
          place(39, 0);
          toast("The bridge gave way · Restore it from this bank");
        }
      } else if (guiding) {
        guiding = false;
        forestGuide.target = undefined;
      }
    },
    dispose() {
      off.forEach((fn) => fn());
      reset();
      exterior?.dispose();
    },
  };
}
