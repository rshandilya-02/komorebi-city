import * as T from "three";
import { campaign as c } from "./campaign/controller";
import {
  upper,
  ascent,
  thermal,
  sink,
  sample,
  films,
  mechanism,
} from "./campaign/wind";
import { cinema } from "./campaign/cinema";
import type { Frame } from "./campaign/timeline";
import type { Target } from "./campaign/spatial";
import type { Id } from "./campaign/ids";
import { hill, islands } from "./windArt";
import { g, p, pressed, state, toast } from "./state";
import { height } from "./layout";
import { enter, leave } from "./rooms";
import { fx } from "./sound";
import { save } from "./saves";
const s = c.getCampaignState,
  has = (id: Id<"clues">) => s().clues.includes(id),
  bond = () => s().guardians.includes("zephi"),
  met = () => s().encounters.includes("zephi"),
  mill = () => s().puzzles.includes("P07"),
  song = () => s().puzzles.includes("P08");
function move(x: number, z: number) {
  p.set(x, height(x, z), z);
  g.vy = 0;
  g.yaw = 0;
  g.face = Math.PI;
  g.pitch = 0.26;
}
export function moor(z = 62) {
  if (!has("launch")) return;
  g.ride = "";
  g.land = false;
  move(151, -161);
  enter(upper);
  move(800, z);
  c.collectClue("moored");
  g.way = null;
  save();
}
export function wind(
  group: T.Group,
  out: Target[],
  echo: () => boolean,
  travel: { recall: () => void; toggle: () => void },
) {
  const land = hill(group),
    inside: Target[] = [],
    controls = new Map<Target, string>();
  let sky: ReturnType<typeof islands> | undefined,
    b = mechanism(),
    angle = 2,
    tries = 0,
    turned = [false, false, false],
    flight = false,
    ring = false,
    lift = false,
    glide = false,
    air = 0,
    melody = -1;
  const live = () => s().completed.includes("MQ06");
  const reset = () => {
    b = mechanism();
    angle = 2;
    turned = [false, false, false];
    glide = flight = ring = lift = false;
    melody = -1;
    air = tries = 0;
  };
  const off = [
    ...films.map((f) => cinema.register(f)),
    c.bus.on("CAMPAIGN_RESET", reset),
    c.bus.on("CAMPAIGN_LOADED", reset),
    c.bus.on("QUEST_STARTED", (q) => {
      if (q === "MQ08" || q === "MQ07") g.way = null;
      if (q === "MQ09") {
        if (g.room === upper) leave();
        move(151, -161);
        g.way = [5, -19];
        toast("Something is following your path.");
        queueMicrotask(save);
      }
    }),
  ];
  function use(
    x: number,
    z: number,
    label: string,
    ok: () => boolean,
    run: () => void,
    key = "E",
  ) {
    const high = x > 700,
      t: Target = {
        space: high ? upper : "",
        id: "wind." + label,
        point: { x, y: height(x, z), z },
        kind: "object",
        priority: 2,
        range: 2.32,
        label: key === "E" ? label : key + " · " + label,
        enabled: () => live() && ok(),
        run,
      };
    controls.set(t, "Key" + key);
    (high ? inside : out).push(t);
  }
  function grant(id: Id<"clues">, msg: string) {
    if (c.collectClue(id)) {
      toast(msg);
      fx(716);
      save();
    }
  }
  function replay() {
    melody = g.t;
    toast("Long · Short · Middle");
    fx(330);
  }
  const workshop = () => !mill() && s().fired.includes("dialogue.millKeeper");
  use(
    -109,
    -78,
    "Release brake",
    () => workshop() && b.brake,
    () => {
      b.brake = false;
      fx(196);
      toast("Follow the eastward ribbons");
    },
  );
  use(-101, -78, "Reset mill", workshop, () => {
    b = mechanism();
    toast("Brake set · Start again");
  });
  for (let i = 0; i < 3; i++)
    use(-109 + i * 4, -81, "Turn vane " + (i + 1), workshop, () => {
      if (b.brake) return toast("Release the red brake first");
      b.vanes[i] = (b.vanes[i] + 1) % 4;
      fx(330 + i * 80);
      toast(
        b.aligned
          ? "All east · Mesh the gears"
          : b.vanes
              .map((n) => ["North", "East", "South", "West"][n])
              .join(" · "),
      );
    });
  use(-105, -78, "Mesh gears", workshop, () => {
    if (!b.aligned)
      return toast(
        b.brake
          ? "Release the red brake"
          : ++tries > 1
            ? "Turn all three vanes to East"
            : "Match the ribbons",
      );
    c.markPuzzleSolved("P07");
    g.way = [148, -158];
    replay();
    save();
  });
  use(
    148,
    -158,
    "Light beacon",
    () => mill() && !has("launch"),
    () => {
      grant("launch", "Board to fly north · L returns");
      travel.recall();
    },
  );
  use(
    151,
    -161,
    "Ride north wind",
    () => has("launch"),
    () => {
      if (has("moored")) {
        moor(
          has("glided")
            ? -54
            : bond()
              ? -32
              : has("skyLift")
                ? -24
                : has("fragments")
                  ? -19.5
                  : met()
                    ? 6
                    : has("skyBridge")
                      ? 18
                      : has("gardenWind")
                        ? 38
                        : 62,
        );
        return;
      }
      travel.recall();
      move(151, -161);
      travel.toggle();
      flight = true;
      toast("W north · Steer through the rings · L return");
    },
  );
  use(
    800,
    58,
    "Turn garden vane",
    () => !has("gardenWind"),
    () => {
      angle = (angle + 1) % 4;
      fx(460);
      if (!angle) grant("gardenWind", "Follow the current north");
      else toast("West · Point north to the broken path");
    },
  );
  use(
    800,
    35,
    "Raise lost path",
    () => echo() && !has("skyBridge"),
    () => grant("skyBridge", "The stones remember their height"),
    "R",
  );
  use(
    800,
    21,
    "Replay pipes",
    () => !song(),
    () => {
      b = mechanism();
      replay();
    },
  );
  for (let i = 0; i < 3; i++)
    use(
      797 + 3 * i,
      17,
      ["Long", "Middle", "Short"][i],
      () => !song(),
      () => {
        fx([330, 440, 660][i]);
        if (b.strike(i)) {
          c.markPuzzleSolved("P08");
          toast("Follow the hoofprint");
          save();
        } else toast(b.beat ? b.beat + " / 3" : "Try Long · Short · Middle");
      },
    );
  use(
    800,
    14,
    "Meet Zephi",
    () => song() && !met(),
    () => cinema.play("S05"),
  );
  for (let i = 0; i < 2; i++)
    use(
      797 + i * 6,
      5,
      "Open vane " + (i + 1),
      () => met() && !has("breath") && !turned[i],
      () => {
        turned[i] = true;
        fx(532);
        if (turned[0] && turned[1])
          grant("breath", "Walk north into the current");
      },
    );
  use(
    800,
    -20,
    "Raise sluice",
    () => has("fragments") && echo() && !has("skyLift"),
    () => grant("skyLift", "The latch is within reach"),
    "R",
  );
  use(
    798,
    -27,
    "Release latch",
    () => has("skyLift") && !bond() && !turned[2],
    () => {
      turned[2] = true;
      toast("Ring the golden bell");
    },
  );
  use(
    802,
    -29,
    "Ring horizon bell",
    () => turned[2] && !bond(),
    () => {
      if (c.bondGuardian("zephi")) {
        toast("Wind Whisper · G at the arch");
        fx(880);
        save();
      }
    },
  );
  use(
    800,
    -33,
    "Wind Whisper",
    () => bond() && !has("draft"),
    () => {
      grant("draft", "Hold W + Space · Your pet rides the wind with you");
      c.mark("tutorials", "windWhisper");
    },
    "G",
  );
  use(
    800,
    -56,
    "Enter observatory",
    () => has("glided") && !has("dome"),
    () => grant("dome", "Q · Watch the two figures"),
  );
  use(
    800,
    -61.6,
    "Play recording",
    () => echo() && has("dome") && !c.hasCompletedCinematic("S05b"),
    () => cinema.play("S05b"),
  );
  use(
    145,
    -146,
    "Clear fallen leaves",
    () => bond() && !has("windLeaves"),
    () => grant("windLeaves", "A trail inscription · We flew here together"),
    "G",
  );
  use(
    148,
    -158,
    "Restore weather vane",
    () => bond() && !has("weatherVane"),
    () => grant("weatherVane", "The needle points home"),
    "G",
  );
  use(
    -105,
    -78,
    "Wake wind chimes",
    () => bond() && !has("windSong"),
    () => {
      grant("windSong", "The mill sings again");
      replay();
    },
    "G",
  );
  function free(x: number, z: number) {
    const u = x - 800;
    if (z < -56 && !has("dome")) return false;
    if (z < -56)
      return Math.hypot(u, z + 63) < 7.3 && Math.hypot(u, z + 63) > 1.76;
    if (z < -36 && z > -49) return has("draft") && Math.abs(u) < 8;
    for (const [a, r] of [
      [60, 7],
      [38, 7],
      [18, 7],
      [5, 5],
      [-10, 5],
      [-25, 5],
      [-33, 4],
      [-54, 6],
    ])
      if (Math.hypot(u, z - a) < r - 0.15) return true;
    if (z < -14 && z >= -20.3) return has("breath") && Math.abs(u) < 3;
    return (
      Math.abs(u) < 1.55 &&
      z > -35 &&
      z < 60 &&
      (z > 38
        ? has("gardenWind")
        : z > 18
          ? has("skyBridge")
          : z > 5
            ? met()
            : z > -10
              ? has("breath")
              : z > -25
                ? has("skyLift")
                : bond())
    );
  }
  function retry(z: number, msg: string) {
    move(800, z);
    air = 0;
    glide = ring = lift = false;
    toast(msg);
  }
  return {
    inside,
    controls,
    free,
    exit() {
      if (g.room === upper) {
        leave();
        g.vy = 0;
        return true;
      }
      return false;
    },
    balloon() {
      if (!flight || g.ride !== "Balloon" || g.land) {
        flight = false;
        return;
      }
      if (p.z < -189 && Math.abs(p.x - 151) < 9 && p.y > 46) {
        flight = false;
        travel.recall();
        moor();
        return;
      }
      if (p.z < -195) toast("Return to the north rings · L to recover");
      return sample(ascent, p.x, p.z, g.t);
    },
    step(dt: number) {
      if (g.room !== upper) {
        if (
          !g.room &&
          !g.ride &&
          bond() &&
          has("draft") &&
          pressed("Space") &&
          g.vy < 0 &&
          p.y > height(p.x, p.z) + 0.16
        ) {
          glide = true;
          const breeze = sample(ascent, p.x, p.z, g.t);

          g.vy = T.MathUtils.damp(g.vy, -1.1 + breeze[1] * 0.38, 9, dt);
          p.y = Math.max(height(p.x, p.z), Math.min(69, p.y + dt * g.vy));
          return true;
        }
        glide = false;
        return false;
      }
      if (has("breath") && p.z < 1 && p.z > -6 && pressed("KeyW"))
        p.z -= dt * 2;
      if (p.z < -13 && p.z > -20 && !has("fragments")) {
        const i = Math.round((-p.z - 14) / 2);
        if (
          i >= 0 &&
          i < 3 &&
          Math.abs(p.z + 14 + i * 2) < 0.48 &&
          (!echo() || Math.abs(p.x - 800 - (i % 2 ? 1.25 : -1.25)) > 1.18)
        ) {
          retry(-10, "Follow the silver stones · left, right, left");
          return true;
        }
        if (p.z < -19) grant("fragments", "Raise the water seal");
      }
      if (p.z >= -30 || !has("draft")) return false;
      const gap = p.z < -36 && p.z > -49;
      if (!gap && p.y <= 0 && g.vy === 0) {
        air = 0;
        glide = false;
        return false;
      }
      air += dt;
      glide = pressed("Space") && air > 0.22 && g.vy < 2;
      if (glide) {
        const up = sample(thermal, p.x, p.z, g.t),
          down = sample(sink, p.x, p.z, g.t);
        g.vy = T.MathUtils.damp(g.vy, -1.05 + up[1] + down[1], 12, dt);
        if (
          Math.abs(p.z + 40) < 0.55 &&
          Math.hypot(p.x - 800, p.y - 0.4) < 2.15 &&
          !ring
        ) {
          ring = true;
          fx(550);
          toast("Ring · Catch the rising air");
        }
        if (ring && up[1] > 3 && !lift) {
          lift = true;
          fx(740);
          toast("Release Space above the grass");
        }
      } else g.vy -= 17 * dt;
      p.y += g.vy * dt;
      if (p.y > 8) p.y = 8;
      if (gap && p.y < -3) {
        retry(-33, "Try again · Hold W and Space together");
        return true;
      }
      if (!gap && p.y <= 0) {
        p.y = g.vy = air = 0;
        glide = false;
        if (p.z <= -49 && !has("glided")) {
          if (lift) grant("glided", "Welcome to the observatory");
          else retry(-33, "Cross the ring and catch the updraft");
        }
      }
      return true;
    },
    update(f?: Frame) {
      if (melody >= 0 && g.t - melody > 0.5) {
        fx(660);
        melody = -2 - g.t;
      } else if (melody < -1 && g.t + melody + 2 > 0.5) {
        fx(440);
        melody = -1;
      }
      land.root.visible = live() && !g.room;
      if (g.room === upper) {
        sky ??= islands(group);
        sky.update(g.t, f, has, echo(), angle, turned, b.beat, glide, met());
        return;
      }
      if (sky) {
        sky.dispose();
        sky = undefined;
        glide = lift = ring = false;
        air = 0;
      }
      if (!land.root.visible) return;
      land.glider.visible = glide && !g.ride;
      land.glider.position.set(p.x, p.y + 1.62, p.z);
      land.glider.rotation.y = g.face;
      land.beacon.rotation.y = has("weatherVane") ? g.t * 0.7 : 0;
      land.leaves.visible = !has("windLeaves");
      land.winds.visible = mill();
      land.brake.rotation.z = mill() || !b.brake ? 1.4 : 0;
      land.vanes.forEach(
        (a, i) => (a.rotation.y = (-(mill() ? 1 : b.vanes[i]) * Math.PI) / 2),
      );
      land.gears.forEach(
        (a, i) =>
          (a.rotation.z = (i ? 1 : -1) * (mill() ? g.t : b.vanes[i] * 0.3)),
      );
      land.ribbons.forEach(
        (a, i) => (a.rotation.z = Math.sin(g.t * (mill() ? 6 : 2) + i) * 0.17),
      );
    },
    dispose() {
      sky?.dispose();
      land.dispose();
      off.forEach((fn) => fn());
    },
  };
}
