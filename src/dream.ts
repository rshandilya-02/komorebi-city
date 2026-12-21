import type * as T from "three";
import { campaign as c } from "./campaign/controller";
import { cinema } from "./campaign/cinema";
import { testSlot } from "./campaign/game";
import { Moment, refuge } from "./campaign/clock";
import {
  archive,
  anchors,
  intro,
  revelation,
  memories,
  sequence,
  tasks,
  seasons,
  evidence,
} from "./campaign/dream";
import type { Id } from "./campaign/ids";
import type { Target } from "./campaign/spatial";
import type { Frame } from "./campaign/timeline";
import { state, p, g, toast, talk } from "./state";
import { leave, enter } from "./rooms";
import { save } from "./saves";
import { fx } from "./sound";
import { dreamArt } from "./dreamArt";
type Clue = Id<"clues">;
const facts = c.getCampaignState,
  has = (id: Clue) => facts().clues.includes(id),
  done = c.hasCompletedCinematic,
  bond = () => facts().guardians.includes("nemu");
export let dreamTest = (_i: number) => false;
export function dreamScene(group: T.Group, echo: () => boolean) {
  const inside: Target[] = [],
    keys = new Map<Target, string>();
  let level = -1,
    art: ReturnType<typeof dreamArt> | undefined,
    unregister: (() => void) | undefined;
  let stage = 0,
    carry = -1,
    matched = 0,
    order = sequence([]),
    moment: Moment | undefined,
    finish = () => {},
    beat = 0,
    notes: number[] = [],
    timer = 0;
  const trial = () => (!has("paired") ? 5 : !has("folded") ? 6 : 7);
  function reset() {
    stage = matched = 0;
    carry = -1;
    moment = undefined;
    notes = [];
    order = sequence(
      memories[level]?.order ?? (level === 7 || level === 9 ? [2, 0, 1] : [0]),
    );
  }
  function change(n: number) {
    art?.dispose();
    art = undefined;
    level = n;
    reset();
    if (!g.room) enter(archive);
    g.room = archive;
    p.set(1000, 0, 6.6);
    g.face = Math.PI;
    g.yaw = 0;
    g.pitch = n >= 0 && n <= 4 ? 0.21 : 0.39;
    g.vy = 0;
    g.sit = false;
    g.way = null;
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      document
        .querySelector("canvas")
        ?.animate([{ opacity: 0.25 }, { opacity: 1 }], { duration: 650 });
    save();
  }
  function clue(id: Clue, msg: string) {
    c.collectClue(id);
    fx(523);
    save();
    toast(msg);
  }
  function reverse(fn: () => void) {
    if (moment) return;
    moment = new Moment(8, (t) => t / 4, 4);
    moment.reverse(4);
    finish = fn;
    fx(240);
  }
  function use(
    n: number,
    x: number,
    z: number,
    label: string,
    run: () => void,
    key = "E",
    ok = () => true,
  ) {
    const a: Target = {
      space: n === -2 ? refuge : archive,
      point: { x: (n === -2 ? 900 : 1000) + x, y: 0, z },
      label: key === "E" ? label : key + " · " + label,
      id: "dream." + n + "." + label,
      kind: "object",
      priority: 4,
      range: 2.35,
      enabled: () => (n === -2 ? done("S06b") : level === n) && ok(),
      run,
    };
    keys.set(a, "Key" + key);
    inside.push(a);
  }
  use(-2, 0, -10, "Inspect archive", () => {
    change(-1);
    clue(
      "archiveDoor",
      "Power flows west to east, then inward. Q reveals the broken wire.",
    );
  });
  use(
    -1,
    -4,
    5,
    "Trace wiring",
    () =>
      echo()
        ? clue("wiring", "Copper restored. R · Send coolant from the east.")
        : toast("Q · Reveal the copper path first."),
    "E",
    () => !has("wiring"),
  );
  use(
    -1,
    4,
    5,
    "Divert coolant",
    () =>
      has("wiring")
        ? clue("coolant", "Coolant flowing. Z · Restore the central rotor.")
        : toast("No signal. Trace the west wire with Q and E."),
    "R",
    () => !has("coolant"),
  );
  use(
    -1,
    0,
    4,
    "Restore rotor",
    () =>
      has("coolant")
        ? reverse(() =>
            clue("conductor", "The extraction capsule is breathing."),
          )
        : toast("Trace the west wire and feed the east coolant first."),
    "Z",
    () => !has("conductor"),
  );
  use(
    -1,
    0,
    -4,
    "Open capsule",
    () => cinema.play("S06c"),
    "E",
    () => has("conductor") && !done("S06c"),
  );
  use(
    -1,
    0,
    -4,
    "Enter trial",
    () => {
      change(trial());
      toast(
        [
          "Q · Match the spoon and bow to the north tables.",
          "Z · Restore the doors. G · Ride the wind north.",
          "Read the south desk. Plant a life from seed to farewell.",
        ][level - 5],
      );
    },
    "E",
    () => done("S06c") && !bond(),
  );
  use(
    -1,
    0,
    -4,
    "Research record",
    () => change(has("record") ? 8 : 9),
    "E",
    () => memories.every((m) => facts().memories.includes(m.id)),
  );
  function surface() {
    leave();
    g.vy = 0;
    if (has("observer") && !has("returned")) {
      c.collectClue("returned");
      save();
      talk(
        "Memory Archive",
        "Your memories were never entirely your own. Someone else has been walking this path.",
      );
    } else save();
  }
  use(-1, 0, 10, "Surface", surface);
  use(-1, 4, 9, "Reset current attempt", () => {
    reset();
    toast("Repairs preserved. West wiring → east coolant → central rotor.");
  });
  use(-1, -4, 9, "Read schematic", () =>
    talk(
      "Extraction chamber",
      bond()
        ? "Y at the cup first, then each glowing invitation. South takes you back. Bring all five accounts to Nemu."
        : "The western wire carries the signal. Cool the eastern line before rewinding the rotor. The north capsule will open.",
    ),
  );
  for (let n = 0; n <= 10; n++) {
    use(n, 0, 10, "Return to archive", () => {
      change(-1);
      if (n === 10 && has("firstDream")) {
        c.mark("tutorials", "dreamwalking");
        save();
        toast("Y · Five invitations are lit. Choose any order.");
      }
    });
    if (n !== 8 && n !== 6)
      use(n, 4, 9, "Reset attempt", () => {
        reset();
        toast("Only this attempt has been cleared.");
      });
  }
  for (const i of [0, 1]) {
    const x = i ? 4 : -4;
    use(
      5,
      x,
      4,
      i ? "Bow" : "Spoon",
      () => {
        if (!echo()) return toast("Q · See where the keepsakes belong.");
        carry = i;
        toast(
          i
            ? "A string trembles across the room."
            : "A warm smell across the room.",
        );
      },
      "E",
      () => !(matched & (1 << i)),
    );
    use(5, -x, -4, i ? "Violin" : "Soup", () => {
      if (carry !== i) return toast("Check the keepsakes in the south with Q.");
      matched |= 1 << i;
      carry = -1;
      fx(523);
      if (matched === 3) {
        clue("paired", "Both memories are home.");
        change(6);
      }
    });
  }
  use(6, 1.8, 8, "Reset doors", () => {
    reset();
    toast("The corridor folds shut.");
  });
  use(
    6,
    0,
    4,
    "Rewind doors",
    () =>
      reverse(() => {
        stage = 1;
        toast("G · Catch the wind beyond the seam.");
      }),
    "Z",
    () => !stage,
  );
  use(
    6,
    0,
    -3,
    "Unfold passage",
    () => {
      clue("folded", "The garden remembers a life from seed to farewell.");
      change(7);
    },
    "G",
    () => stage === 1,
  );
  function touch(i: number) {
    const complete = order.touch(i);
    fx(order.step ? 330 + order.step * 80 : 165);
    toast(
      complete
        ? "Path restored · Continue north"
        : order.step
          ? "In place · " + order.step
          : "The thread slipped. Read the south desk and try again.",
    );
  }
  for (let i = 0; i < 3; i++) {
    use(
      7,
      (i - 1) * 4,
      0,
      seasons[i],
      () => touch(i),
      "E",
      () => order.step < 3,
    );
    use(
      9,
      (i - 1) * 4,
      0,
      evidence[i],
      () => touch(i),
      "E",
      () => order.step < 3,
    );
  }
  use(7, -4, 6, "Read seasons", () =>
    toast(
      "A seed takes root, opens its first bloom, then scatters on the wind.",
    ),
  );
  use(
    7,
    0,
    -6,
    "Bond with Nemu",
    () => {
      c.markPuzzleSolved("P13");
      c.bondGuardian("nemu");
      change(-1);
      toast("Dreamwalking · Y at the sleeping anchor in the centre.");
    },
    "E",
    () => order.step === 3,
  );
  use(
    -1,
    0,
    0,
    "Sleeping anchor",
    () => {
      change(10);
      toast("E · Recall the little cup. Return through the south gate.");
    },
    "Y",
    () => bond() && !facts().tutorials.includes("dreamwalking"),
  );
  use(10, 0, 0, "Recall cup", () =>
    clue(
      "firstDream",
      "A warm cup between two hands. E at the south gate to wake.",
    ),
  );
  memories.forEach((m, n) => {
    const [a, b, d, e, last] = tasks[n];
    use(
      -1,
      anchors[n][0],
      anchors[n][1],
      "Enter " + m.name,
      () => {
        change(n);
        toast(m.owner + " · Start on the west side. " + b + ".");
      },
      "Y",
      () => facts().tutorials.includes("dreamwalking"),
    );
    use(
      n,
      -4,
      5,
      b,
      () => {
        stage = 1;
        notes = [392, 494, 587];
        toast(
          [
            "Steam reaches the ovens.",
            "Moon → Star → Sun. Align the east stage.",
            "‘Perfect Copies’ contradicts ‘Missing Leaves’. Q exposes the originals.",
            "Current reversed. Raise the east crossing.",
            "Birth letter · 1979. Find the school photograph.",
          ][n],
        );
      },
      a,
      () => !stage,
    );
    use(
      n,
      4,
      5,
      e,
      () => {
        if (!stage) return toast("Start on the west side · " + b);
        const ready = () => {
          stage = 2;
          notes = [392, 494, 587];
          toast(m.hint);
        };
        if (d === "Z") reverse(ready);
        else ready();
      },
      d,
      () => stage < 2,
    );
    use(n, -4, 8, "Read evidence", () =>
      talk(
        m.owner + " · invitation",
        m.hint +
          " Start west, then east. Place the three fragments in order, then go north.",
      ),
    );
    m.items.forEach((item, i) =>
      use(
        n,
        (i - 1) * 4,
        0,
        item,
        () => {
          if (stage < 2)
            return toast(stage ? e + " in the east." : b + " in the west.");
          if (n === 2 && !echo())
            return toast("Q · Look for the original index.");
          touch(i);
          if (n === 1 || n === 3 || n === 4)
            notes = [392, 494, 587].slice(
              Math.max(0, order.step - 1),
              order.step,
            );
        },
        "E",
        () => order.step < 3,
      ),
    );
    use(
      n,
      0,
      -6,
      last,
      () => {
        if (n < 4)
          c.markPuzzleSolved((["P14", "P15", "P16", "P17"] as const)[n]);
        c.recoverMemory(m.id);
        stage = 3;
        save();
        talk(m.owner + " · memory", m.ending + "   ◆   Return south to wake.");
      },
      "E",
      () => order.step === 3 && stage !== 3,
    );
  });
  for (const [n, id, label, line] of [
    [
      4,
      "drawing",
      "Childhood drawing",
      "Two chairs under a kitchen clock. The smaller one has wings.",
    ],
    [
      2,
      "lostMail",
      "Unsent letter",
      "Dear researcher, please leave one copy of my mistakes. They are mine, too.",
    ],
    [1, "encore", "Encore", "Kai left the fourth beat empty for you."],
  ] as const)
    use(n, 5, -5, label, () => {
      if (n === 1)
        notes = facts().memories.includes("song")
          ? [392, 494, 587, 784]
          : [392, 494, 587];
      clue(id, line);
    });
  use(9, -4, 6, "Compare accounts", () =>
    talk(
      "Research notes",
      "Kai broadcast the warning. Mio fed those evacuated. Only afterward did Emi archive their stories.",
    ),
  );
  use(
    9,
    0,
    -6,
    "Assemble record",
    () => {
      c.markPuzzleSolved("P18");
      clue(
        "record",
        "The five accounts point to one laboratory. Enter through the iris.",
      );
    },
    "E",
    () => order.step === 3 && !has("record"),
  );
  use(
    9,
    0,
    -6,
    "Enter laboratory",
    () => change(8),
    "E",
    () => has("record"),
  );
  function play() {
    if (!echo())
      return toast("Q · Match your reflection to the operator signature.");
    if (stage !== 3 && !facts().puzzles.includes("P19"))
      return toast("Follow the wax imprint. Turn twice, then pull.");
    c.markPuzzleSolved("P19");
    save();
    unregister?.();
    unregister = cinema.register(revelation(state().s.name));
    cinema.play("S07");
  }
  const authenticated = () => stage === 3 || facts().puzzles.includes("P19");
  use(
    8,
    0,
    -4,
    "Turn dial",
    () => {
      if (!echo()) return toast("Q · Reveal the repair gesture on the wax.");
      stage = stage === 2 ? 0 : stage + 1;
      fx(330 + stage * 110);
      toast(
        stage === 2
          ? "Two loops. Pull the brass lever on your right."
          : stage
            ? "One more clockwise turn."
            : "The cord slipped. Try two turns.",
      );
    },
    "E",
    () => !authenticated(),
  );
  use(
    8,
    2.6,
    -4,
    "Pull lever",
    () => {
      stage = stage === 2 ? 3 : 0;
      fx(stage ? 659 : 196);
      toast(
        stage
          ? "Operator imprint ready · Touch the centre plate."
          : "The wax shows two loops, then a pull.",
      );
    },
    "E",
    () => !authenticated(),
  );
  use(
    8,
    0,
    -4,
    "Authenticate",
    play,
    "E",
    () => !done("S07") && authenticated(),
  );
  use(
    8,
    5,
    -7,
    "Inspect reflection",
    () =>
      clue(
        "observer",
        "Cold glass. Two shadows on the log. Return south through the archive.",
      ),
    "E",
    () => done("S07"),
  );
  use(8, -4, -6, "Read diagrams", () =>
    talk(
      "Field notes",
      "The blue feather marks the observatory. Seven guardian sockets circle the town clock. My house photograph is pinned beside the same pet.",
    ),
  );
  const off = [
    cinema.register(intro),
    c.bus.on("CAMPAIGN_LOADED", () => {
      level = -1;
      reset();
      art?.dispose();
      art = undefined;
    }),
    ...(["CINEMATIC_COMPLETED", "CINEMATIC_SKIPPED"] as const).map((e) =>
      c.bus.on(e, (id) => {
        if (id === "S06c" || id === "S07") save();
      }),
    ),
  ];
  let preview = false;
  dreamTest = (i) => {
    if (!testSlot || cinema.active() || state().menu || g.ride) return false;
    if (i === 12) {
      if (!has("archiveDoor")) return false;
      if (g.room) leave();
      if (!g.room) {
        p.set(62, 0, 2);
        g.yaw = 0;
      }
      change(-1);
      return true;
    }
    c.markCinematicCompleted("S06b");
    if (i) {
      c.collectClue("archiveDoor");
      if (i >= 3)
        for (const k of ["wiring", "coolant", "conductor"] as const)
          c.collectClue(k);
      if (i >= 4) c.markCinematicCompleted("S06c");
      if (i >= 5) {
        c.collectClue("paired");
        c.collectClue("folded");
        c.markPuzzleSolved("P13");
        c.bondGuardian("nemu");
      }
      if (i >= 6) c.mark("tutorials", "dreamwalking");
      if (i === 11 || i === 13) {
        for (const id of ["P14", "P15", "P16", "P17"] as const)
          c.markPuzzleSolved(id);
        for (const m of memories) c.recoverMemory(m.id);
        c.markPuzzleSolved("P18");
        c.collectClue("record");
      }
      if (i === 13) {
        c.collectClue("labDoor");
        c.markPuzzleSolved("P19");
        c.markCinematicCompleted("S07");
        c.collectClue("observer");
        c.collectClue("returned");
        preview = false;
        leave();
        return true;
      }
      change(i === 11 ? 8 : i >= 6 ? i - 6 : i === 4 ? 5 : -1);
      preview = i === 3 || i === 11;
    }
    save();
    return true;
  };
  return {
    inside,
    keys,
    gravity() {
      return level === 2 && Math.abs(p.x - 1000) > 2 ? 4 : 17;
    },
    camera(zoom: number, dir: T.Vector3) {
      // Clip the orbit against the inside of the circular stacks, away from the camera-facing walls.
      const x = p.x - 1000,
        z = p.z,
        r = level === 2 ? 10.7 : 11.25;
      const d = dir.x * dir.x + dir.z * dir.z,
        b = x * dir.x + z * dir.z;
      if (d < 0.001) return zoom;
      return Math.min(
        zoom,
        Math.max(
          0.68,
          (Math.sqrt(Math.max(0, b * b + d * (r * r - x * x - z * z))) - b) / d,
        ),
      );
    },
    free(x: number, z: number) {
      const u = Math.abs(x - 1000);
      if (level === 6)
        return u < 2.5 && Math.abs(z) < 11 && (stage > 0 || z > 0);
      if ((level === 7 || level === 3) && order.step < 3 && z < -2)
        return false;
      if (level === 2 && z < -2 && stage < 2) return false;
      if (level === 1 && z < 3 && stage < 2) return false;
      if (level === 3 && stage < 2 && z < 2.2) return false;
      if (
        level >= 0 &&
        level < 5 &&
        Math.hypot(
          Math.max(0, u - 5),
          Math.min(Math.abs(z), Math.abs(z - 6), Math.abs(z + 6)),
        ) > 4.3
      )
        return false;
      return u < 9.6 && Math.abs(z) < 11 && Math.hypot(u, z) < 10.65;
    },
    update(dt: number, f?: Frame) {
      if (g.room !== archive) {
        if (art) {
          art.dispose();
          art = undefined;
          level = -1;
          reset();
        }
        return;
      }
      if (level === 8 && !has("labDoor")) {
        clue("labDoor", "Q · Follow the wax imprint. Turn twice and pull.");
      }
      if (!art) art = dreamArt(group, level);
      if (preview) {
        preview = false;
        if (level === 8) {
          c.markPuzzleSolved("P19");
          unregister?.();
          unregister = cinema.register(revelation(state().s.name));
          cinema.play("S07");
        } else cinema.play("S06c");
      }
      if (moment) {
        moment.tick(dt);
        if (!moment.reversing) {
          moment = undefined;
          finish();
        }
      }
      if ((timer -= dt) <= 0 && notes.length) {
        fx(notes.shift()!);
        timer = 0.42;
      }
      if (level === -1 && has("conductor") && !f && (beat -= dt) <= 0) {
        fx(82);
        beat = 2.3;
      }
      art.update(dt, f, stage, order.step, moment?.value ?? 1, echo(), matched);
    },
    dispose() {
      art?.dispose();
      off.forEach((fn) => fn());
      unregister?.();
      dreamTest = () => false;
    },
  };
}
