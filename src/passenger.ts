import type * as T from "three";
import { campaign as c } from "./campaign/controller";
import { cinema } from "./campaign/cinema";
import { testSlot } from "./campaign/game";
import {
  trainRoom,
  districtRoom,
  station,
  worlds,
  shadows,
  stamps,
  cases,
  resumeRoom,
  passengerFilms,
  stitch,
  traversable,
} from "./campaign/passenger";
import { Moment } from "./campaign/clock";
import type { Target } from "./campaign/spatial";
import type { Id } from "./campaign/ids";
import type { Frame } from "./campaign/timeline";
import { p, g, state, talk, toast, keys as held } from "./state";
import { enter, leave } from "./rooms";
import { height } from "./layout";
import { fx, railSound } from "./sound";
import { railArt } from "./railArt";
import { save } from "./saves";
const facts = c.getCampaignState,
  has = (id: Id<"clues">) => facts().clues.includes(id),
  done = c.hasCompletedCinematic,
  stage = (q: string) => facts().stage === q,
  known = (id: string) => facts().fired.includes("dialogue." + id);
export const inCar = () => g.room === trainRoom || g.room === districtRoom;
export const passengerStarts = [
  "Start Chapter 6",
  "Enter forgotten district",
  "Test Sora trials",
  "Reveal the observer",
  "Start Chapter 7",
  "Preview midnight station",
  "Enter supernatural train",
  ...worlds.map((w) => "Reality · " + w),
  "Test Eira trials",
  "Test Reality Stitch",
  "Replay Yuna revelation",
  "Preview fountain entrance",
];
export let passengerTest = (_i: number) => false;
export function passengerScene(
  group: T.Group,
  out: Target[],
  echo: () => boolean,
) {
  const inside: Target[] = [],
    keys = new Map<Target, string>();
  let sunrise = 0,
    melody = 0,
    note = 0,
    room = -3,
    step = 0,
    alt = false,
    art: ReturnType<typeof railArt> | undefined,
    artId = "",
    rewind: Moment | undefined,
    preview: Id<"cinematics"> | undefined,
    trainAudio = false;
  const nearStation = () => Math.hypot(p.x - 179, p.z - 89) < 29;
  const midnight = () =>
    inCar() ||
    (!g.room &&
      nearStation() &&
      (stage("MQ15") || (stage("MQ16") && !has("backAtEast"))));
  function place(x: number, z: number) {
    p.set(x, height(x, z), z);
    g.yaw = 0;
    g.face = Math.PI;
    g.pitch = 0.28;
    g.vy = 0;
    g.sit = false;
    g.way = null;
    held.clear();
  }
  function reset() {
    step = 0;
    alt = false;
    rewind = undefined;
    preview = undefined;
    g.railPet = null;
  }
  function go(n: number) {
    reset();
    room = n;
    if (n === -3) {
      if (inCar()) leave();
      place(station.x, station.z);
    } else {
      const name = n < 0 ? districtRoom : trainRoom;
      if (!g.room) enter(name);
      g.room = name;
      place(1100, 8);
      if (n === -2)
        step = facts().guardians.includes("sora")
          ? 4
          : has("wolfShelter")
            ? 3
            : 0;
      if (n === -1 && has("lossProof")) step = 7;
      if (n === 8 && has("horizon")) step = 5;
      if (n === 4) {
        g.railPet = -5;
        g.railArrived = false;
        g.railStart = true;
      }
      toast(
        worlds[n] ??
          (n < 0 ? "Follow the hooded lamps" : "Follow the split ticket"),
      );
    }
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      document
        .querySelector("canvas")
        ?.animate([{ opacity: 0.32 }, { opacity: 1 }], { duration: 620 });
    save();
  }
  function clue(id: Id<"clues">, msg = "") {
    c.collectClue(id);
    save();
    if (msg) toast(msg);
    fx(490);
  }
  function use(
    n: number,
    x: number,
    z: number,
    label: string,
    run: () => void,
    ok = () => true,
    key = "E",
  ) {
    const target: Target = {
      space: n === -3 ? "" : n < 0 ? districtRoom : trainRoom,
      point: { x: n === -3 ? x : 1100 + x, y: n === -3 ? height(x, z) : 0, z },
      kind: "object",
      label: key === "E" ? label : key + " · " + label,
      priority: 5,
      range: 2.3,
      id: "rail." + n + "." + label,
      enabled: () => room === n && ok(),
      run,
    };
    keys.set(target, "Key" + key);
    (n === -3 ? out : inside).push(target);
  }
  function advance(msg: string) {
    step++;
    fx(370 + 40 * step);
    toast(msg);
  }
  function jump(x: number, z: number, expected: number) {
    if (
      !facts().guardians.includes("sora") ||
      room === -3 ||
      step !== expected ||
      !traversable(room, step + 1, x, z)
    )
      return;
    place(1100 + x, z);
    advance("The shadow holds. Look for the next mark.");
    c.mark("tutorials", "shadowstep");
  }
  function turn() {
    if (!rewind) {
      rewind = new Moment(8, (t) => t / 3, 3);
      rewind.reverse(3);
      fx(240);
    }
  }
  function replay(id: Id<"cinematics">) {
    if (!cinema.play(id)) toast("Stand still to listen.");
  }
  const traces = [
    "A second set of footprints stops where mine begins.",
    "My reflection has a visor. It moves one breath too late.",
    "Two punches, the same seat. The second ticket points east.",
  ];
  for (const [i, [x, z]] of [
    [173, 89],
    [179, 95],
    [185, 94],
  ].entries())
    use(
      -3,
      x,
      z,
      ["Examine prints", "Check reflection", "Read punched stub"][i],
      () => clue(shadows[i], traces[i]),
      () => stage("MQ13") && !has(shadows[i]),
    );
  use(
    -3,
    187,
    90,
    "Enter forgotten district",
    () => {
      clue("districtDoor");
      go(resumeRoom(facts()));
    },
    () => stage("MQ14") || (stage("MQ13") && shadows.every(has)),
  );
  for (let n = -2; n <= 10; n++) {
    use(n, 0, 10, "Return to station", () => {
      if (n === 10 && has("lastWarning")) clue("backAtEast");
      go(-3);
      if (has("backAtEast")) {
        g.way = [0, 3];
        toast("Yuna · Could we make a memory before we go?");
      }
    });
    if (n < 10) use(n, 4, 8, "Reset carriage", () => go(n));
  }
  for (const [i, [x, z]] of [
    [-3, 5],
    [3, 3],
    [0, 0],
  ].entries())
    use(
      -2,
      x,
      z,
      ["Turn wall lamp", "Turn track lamp", "Lower hood"][i],
      () => {
        if (step !== i)
          return toast(
            [
              "Point the west lamp at the wall.",
              "Turn the east lamp toward the tracks.",
              "Lower the centre hood.",
            ][step],
          );
        advance(
          [
            "The wolf moves. Turn the east lamp.",
            "Lower the hood by the wolf.",
            "Invite the wolf into cover.",
          ][i],
        );
        if (step === 3) {
          clue("wolfShelter");
          c.encounterGuardian("sora");
        }
      },
      () => step <= i,
    );
  use(
    -2,
    0,
    0,
    "Shelter Sora",
    () => {
      c.bondGuardian("sora");
      advance("Shadowstep · Press X on the pale seam.");
      save();
    },
    () => step === 3,
  );
  use(
    -2,
    0,
    0,
    "First shade",
    () => jump(-3, -4, 4),
    () => step === 4,
    "X",
  );
  use(
    -2,
    -3,
    -4,
    "Second shade",
    () => jump(0, -8, 5),
    () => step === 5,
    "X",
  );
  use(
    -2,
    0,
    -8,
    "Light return lamp",
    () => {
      c.markPuzzleSolved("P20");
      clue("shadeChain");
      go(-1);
    },
    () => step === 6,
  );
  use(
    -1,
    0,
    6,
    "Shelf 001",
    () => jump(3, 2, 0),
    () => step === 0,
    "X",
  );
  use(
    -1,
    3,
    2,
    "Shelf 142",
    () => jump(-3, -2, 1),
    () => step === 1,
    "X",
  );
  use(
    -1,
    -3,
    -2,
    "Shelf 327",
    () => {
      advance("Seven words → three. Recover four missing words.");
      talk(
        "Impression 001",
        "We promised to meet beside the river.    /    327 · We promised to …    /    Fuel +4.",
      );
    },
    () => step === 2,
    "Y",
  );
  const words = ["river", "meet", "the", "beside"],
    order = [1, 3, 2, 0];
  words.forEach((word, i) =>
    use(
      -1,
      (i - 1.5) * 2.6,
      -5,
      word,
      () => {
        if (order[step - 3] !== i) {
          step = 3;
          toast("Read it again · meet beside the river.");
          return;
        }
        advance(
          step === 6
            ? "Four words became fuel. Was this extraction or translation?"
            : "The fuel column rises by one.",
        );
      },
      () => step >= 3 && step < 7,
    ),
  );
  use(
    -1,
    3,
    -8,
    "Translation",
    () =>
      toast("Translations preserve meaning. Here four words fed the meter."),
    () => step === 7 && !has("lossProof"),
  );
  use(
    -1,
    -3,
    -8,
    "Extraction",
    () => {
      c.markPuzzleSolved("P21");
      clue("lossProof", "The observer waits by the mirror.");
    },
    () => step === 7 && !has("lossProof"),
  );
  use(
    -1,
    0,
    -6,
    "Lift visor",
    () => replay("S08"),
    () => has("lossProof") && !done("S08"),
  );
  for (const side of [-1, 1])
    use(
      -1,
      side * 3,
      -8,
      side < 0 ? "Offer my seat" : "Let Yuna invite",
      () => {
        c.recordChoice({ key: "invite", option: side < 0 ? "player" : "yuna" });
        clue("comparisonKey");
        go(-3);
        toast("Return to East Station at midnight. Ben is waiting.");
      },
      () => done("S08"),
    );
  use(
    -3,
    187,
    90,
    "Midnight platform",
    () => {
      clue("nightPlatform");
      replay("S09");
    },
    () => stage("MQ15") && known("lastService") && !done("S09"),
  );
  use(
    -3,
    187,
    90,
    "Board last train",
    () => {
      clue("boarded");
      go(resumeRoom(facts()));
    },
    () => done("S09") && !has("backAtEast"),
  );
  const hints = [
    [
      "The bakery repeats the same handoff. Check the east clock.",
      "11:47 again. Which ticket repeats that time?",
      "The very same train. Stamp the north door.",
    ],
    [
      "A bowl is still warm. Follow the lit footsteps east.",
      "There was a shopkeeper here. Follow their last trace.",
      "A torn menu in your pocket. Take it to the door.",
    ],
    [
      "G · Ride the current at the east signal.",
      "The centre bridge holds. Seal it at the far rail.",
      "The crossing is stable.",
    ],
    [
      "No matter which way the house tilts, listen for brass.",
      "The glass moved. Which detail stayed the same?",
      "One bell keeps the same note.",
    ],
    [
      "The paw prints lead into the empty house.",
      "An old collar still smells like home. Take it to the hearth.",
      "Your companion kept a place beside you.",
    ],
    [
      "My hand signs the order before I read it. Compare the east window.",
      "Who sat beside me in the square, but never came here?",
      "You left room for someone the town forgot.",
    ],
    [
      "The doorway lacks steps. Switch at the east window.",
      "Only the stairs survive. Follow them to the far landing.",
      "Two halves of one room.",
    ],
    [
      "Z · Restore the east beam.",
      "Switch at the seam to find the other half.",
      "The missing span holds.",
    ],
    [
      "G · Carry the water east.",
      "X · Take the shadow in the centre.",
      "Y · Wake the discarded ticket.",
    ],
  ];
  const keysets = [
    "EEE",
    "EEE",
    "ZGE",
    "EEE",
    "EYE",
    "EEE",
    "EEE",
    "EZE",
    "RGX",
  ];
  for (let n = 0; n <= 8; n++) {
    if (n === 6)
      use(
        n,
        0,
        5,
        "Offer split ticket",
        () => replay("S09b"),
        () => !done("S09b"),
      );
    for (let i = 0; i < 3; i++) {
      const x = i === 0 ? -3 : i === 1 && n !== 4 ? 3 : 0,
        z =
          i === 0
            ? 5
            : i === 1
              ? n === 4
                ? -4
                : 3
              : n === 2 || n === 4 || n === 6
                ? -7
                : -1;
      const key = keysets[n][i];
      use(
        n,
        x,
        z,
        cases[n][i],
        () => {
          if (n === 4 && i === 1 && !g.railArrived)
            return toast("Wait for your companion to reach the door.");
          if (
            (n === 1 || (n === 4 && i === 0) || (n === 7 && i === 0)) &&
            !echo()
          )
            return toast("Q · Read the traces in Echo Vision.");
          if (key === "Z") return turn();
          if (key === "X") return jump(0, -5, 2);
          if ((i === 1 && [3, 5, 6].includes(n)) || (n === 7 && i === 2))
            alt = true;
          if (n === 4 && i === 1)
            talk(
              "A worn collar",
              "The leather has softened around the clasp. Your companion turns at the sound of a name you never taught them.",
            );
          advance(hints[n][i]);
        },
        () => step === i && (n !== 6 || done("S09b")),
        key,
      );
    }
    if ([0, 3, 5].includes(n))
      use(
        n,
        4,
        -1,
        [
          "Tomorrow’s ticket",
          "",
          "",
          "Compare the glass",
          "",
          "Sign the repair",
        ][n],
        () =>
          toast(
            [
              "Look for 11:47.",
              "",
              "",
              "The glass moved. Listen to the bell.",
              "",
              "The lever erases the empty seat. Leave it open.",
            ][n],
          ),
        () => step === 2,
      );
    if ([3, 5, 6, 7].includes(n))
      use(
        n,
        -4,
        -1,
        "Compare versions",
        () => {
          alt = !alt;
          toast(alt ? "Second impression" : "First impression");
        },
        () => step >= (n === 7 ? 3 : 2),
      );
    if (n < 8)
      use(n, 0, -10, "Next carriage", () => {
        if (step !== 3 || ([3, 5, 6, 7].includes(n) && !alt))
          return toast(
            step < 3
              ? cases[n][step]
              : "Restore the second version at the west mirror.",
          );
        if (n < 6) c.markPuzzleSolved(stamps[n]);
        else clue(n === 6 ? "twoRooms" : "lostSpan");
        go(n + 1);
      });
  }
  use(
    8,
    0,
    -5,
    "Wake ticket",
    () => advance("Join the notched edge to its twin on the left."),
    () => step === 3,
    "Y",
  );
  use(
    8,
    3,
    -8,
    "Smooth edge",
    () => toast("The perforations don’t match. Try the notched half."),
    () => step === 4,
  );
  use(
    8,
    -3,
    -8,
    "Notched edge",
    () => {
      advance("Eira accepts both halves.");
      clue("horizon");
    },
    () => step === 4,
  );
  use(
    8,
    0,
    -9,
    "Bond with Eira",
    () => {
      c.bondGuardian("eira");
      go(9);
      toast("Reality Stitch · U previews, E confirms, X cancels.");
    },
    () => step === 5,
  );
  function seam(basin: boolean) {
    const n = basin ? -3 : 9,
      z = basin ? 3.4 : 0;
    const ok = () =>
      facts().guardians.includes("eira") &&
      (!basin || (has("sevenMarks") && !has("heartDoor")));
    function apply(action: "preview" | "confirm" | "cancel" | "undo") {
      const result = stitch(
        basin ? "basin" : "ticket",
        step,
        action,
        p.x - (basin ? 0 : 1100),
        p.z,
      );
      if (result === step) return toast("Return to the near side of the seam.");
      step = result;
      fx(350 + 120 * step);
      if (step === 2 && basin) {
        c.mark("unlocked", "heart");
        clue("heartDoor", "The entrance beneath the fountain is open.");
        talk(
          "Fountain Square",
          "Komorebi was meant to remember. Somehow, it learned to live.",
        );
      } else
        toast(
          [
            "Stitch released.",
            "E · Confirm the gold join. X · Cancel.",
            "Cross the joined ticket. X on the near side undoes it.",
          ][step],
        );
    }
    use(
      n,
      0,
      z,
      "Preview stitch",
      () => apply("preview"),
      () => ok() && !step,
      "U",
    );
    use(
      n,
      0,
      z,
      "Confirm stitch",
      () => apply("confirm"),
      () => ok() && step === 1,
    );

    if (!basin)
      use(
        n,
        0,
        z,
        "Undo stitch",
        () => apply("undo"),
        () => ok() && step === 2 && p.z >= 0,
        "X",
      );
  }
  seam(false);
  seam(true);
  use(
    9,
    0,
    -8,
    "Join manifest",
    () => {
      c.mark("tutorials", "realityStitch");
      c.markPuzzleSolved("P28");
      clue("stitched");
      go(10);
    },
    () => step === 2,
  );
  use(
    10,
    -3,
    5,
    "Search for Yuna",
    () =>
      clue(
        "blankSeat",
        "No record. Was it erased? Ask Nemu at the east window.",
      ),
    () => !has("blankSeat"),
  );
  use(
    10,
    3,
    3,
    "Read source",
    () => {
      clue("sourceCheck");
      talk(
        "Nemu",
        "No historical consciousness source. The first trace of Yuna appears long after the disaster.",
      );
    },
    () => has("blankSeat") && !has("sourceCheck"),
    "Y",
  );
  use(
    10,
    0,
    -4,
    "Yuna’s memories",
    () => replay("S10"),
    () => has("sourceCheck") && !done("S10"),
  );
  use(
    10,
    0,
    -4,
    "Answer Yuna",
    () => talk("Yuna", "What do you think?"),
    () => done("S10") && !known("ownLife"),
  );
  use(
    10,
    0,
    -4,
    "Sit with Yuna",
    () => replay("S10b"),
    () => known("ownLife") && !done("S10b"),
  );
  use(
    10,
    -3,
    -7,
    "Seven responses",
    () => {
      clue("sevenLines");
      talk(
        "Manifest",
        "Seven independent answers. Stopping the machine puts these lives at risk. Repairing it consumes the villagers’ memories.",
      );
    },
    () => done("S10b") && !has("sevenLines"),
  );
  use(
    10,
    3,
    -7,
    "Hear 327",
    () => {
      clue("lastWarning");
      talk(
        "327",
        "I was wrong about one thing. I thought everyone here was only an echo. But she was never copied. She is someone new. We’re still losing words. Before we decide, find out how a new memory begins.",
      );
    },
    () => has("sevenLines"),
  );
  use(
    -3,
    0,
    3.4,
    "Study basin",
    () =>
      echo()
        ? clue(
            "sevenMarks",
            "Seven marks for seven guardians. U · Join the rim.",
          )
        : toast("Q · Reveal the seven marks."),
    () => has("backAtEast") && !has("sevenMarks"),
  );

  for (const [x, z, id, label, msg] of [
    [
      182,
      91,
      "dawnTogether",
      "Watch sunrise",
      "I used to think morning was the sky remembering. This one feels new.",
    ],
    [
      60,
      94,
      "kaisSong",
      "Listen with Yuna",
      "Kai left a rest in the melody. I put our train whistle there.",
    ],
    [
      -4,
      1,
      "waterWish",
      "Share a wish",
      "I wish we could see where this water goes tomorrow.",
    ],
    [
      4,
      2,
      "petJoy",
      "Play together",
      "Look! We invented a game with no rules except coming back.",
    ],
  ] as const)
    use(
      -3,
      x,
      z,
      label,
      () => {
        if (c.createNewMemory(id)) {
          if (id === "dawnTogether") sunrise = g.t + 16;
          if (id === "kaisSong") {
            fx(392);
            melody = 3;
          }
          if (id === "petJoy") {
            g.action = "Pet";
            g.timer = g.t + 2;
          }
          fx(523);
          save();
          talk("Yuna", msg);
        }
      },
      () => has("backAtEast") && !facts().memories.includes(id),
    );
  const off = [
    ...passengerFilms.map((f) => cinema.register(f)),
    c.bus.on("CAMPAIGN_LOADED", () => {
      room = -3;
      sunrise = melody = 0;
      reset();
    }),
  ];
  passengerTest = (i) => {
    if (!testSlot || cinema.active()) return false;
    go(-3);
    if (i === 0) {
      place(173, 91);
      return true;
    }
    for (const id of shadows) c.collectClue(id);
    c.collectClue("districtDoor");
    if (i < 3) {
      go(-2);
      return true;
    }
    c.collectClue("wolfShelter");
    c.encounterGuardian("sora");
    c.bondGuardian("sora");
    c.markPuzzleSolved("P20");
    c.collectClue("shadeChain");
    c.markPuzzleSolved("P21");
    c.collectClue("lossProof");
    if (i === 3) {
      go(-1);
      preview = "S08";
      return true;
    }
    c.markCinematicCompleted("S08");
    c.collectClue("comparisonKey");
    if (i === 4) {
      save();
      return true;
    }
    c.finishDialogue("lastService");
    c.bus.emit("DIALOGUE_COMPLETED", "lastService");
    c.collectClue("nightPlatform");
    if (i === 5) {
      place(187, 91);
      preview = "S09";
      return true;
    }
    c.markCinematicCompleted("S09");
    c.collectClue("boarded");
    for (const id of stamps.slice(0, Math.max(0, i - 7)))
      c.markPuzzleSolved(id);
    if (i >= 14) {
      c.markCinematicCompleted("S09b");
      for (const k of ["twoRooms", "lostSpan", "horizon"] as const)
        c.collectClue(k);
      c.bondGuardian("eira");
    }
    if (i >= 15) {
      c.mark("tutorials", "realityStitch");
      c.markPuzzleSolved("P28");
      for (const k of ["stitched", "blankSeat", "sourceCheck"] as const)
        c.collectClue(k);
    }
    if (i === 16) {
      c.markCinematicCompleted("S10");
      c.finishDialogue("ownLife");
      c.bus.emit("DIALOGUE_COMPLETED", "ownLife");
      c.markCinematicCompleted("S10b");
      for (const k of ["sevenLines", "lastWarning", "backAtEast"] as const)
        c.collectClue(k);
      place(0, 5);
      save();
      return true;
    }
    go(resumeRoom(facts()));
    if (i === 15) preview = "S10";
    return true;
  };
  return {
    keys,
    inside,
    midnight,
    dawn: () => g.t < sunrise && !g.room && nearStation(),
    cancel(target: Target) {
      if (step !== 1 || target.label !== "Confirm stitch") return false;
      step = stitch(
        room === -3 ? "basin" : "ticket",
        step,
        "cancel",
        p.x - (room === -3 ? 0 : 1100),
        p.z,
      );
      toast("Stitch released.");
      return true;
    },
    floor: (z: number) =>
      room === 6 && alt
        ? 0.155 * Math.max(0, 4 - Math.abs(Math.round((z + 4) * 2)))
        : 0,
    free: (x: number, z: number) =>
      traversable(
        room,
        (room === 6 || room === 7) && !alt ? 0 : step,
        x - 1100,
        z,
      ),
    camera(distance: number, dir: T.Vector3) {
      for (const [u, v, limit] of [
        [p.x - 1100, dir.x, 6.35],
        [p.z, dir.z, 12.25],
      ])
        if (Math.abs(v) > 0.001)
          distance = Math.min(
            distance,
            Math.max(0.65, (limit - Math.sign(v) * u) / Math.abs(v)),
          );
      return distance;
    },
    update(dt: number, f?: Frame) {
      g.serviceClock = midnight()
        ? done("S09")
          ? "00:00"
          : "23:59"
        : g.t < sunrise && nearStation() && !g.room
          ? "06:10"
          : "";
      if (melody > 0 && g.t >= note) {
        note = g.t + 0.45;
        fx([784, 523, 494][--melody]);
      }
      if (!inCar() && room !== -3) {
        room = -3;
        reset();
      }
      const id = inCar()
        ? String(room)
        : !g.room &&
            nearStation() &&
            (stage("MQ13") || stage("MQ14") || midnight() || has("backAtEast"))
          ? "station"
          : !g.room && has("backAtEast") && Math.hypot(p.x, p.z) < 32
            ? "square"
            : "";
      if (artId !== id) {
        art?.dispose();
        art = undefined;
        artId = id;
        if (id) art = railArt(group, id);
      }
      if (preview) {
        const scene = preview;
        preview = undefined;
        replay(scene);
      }
      if (rewind) {
        rewind.tick(dt);
        if (!rewind.reversing) {
          rewind = undefined;
          advance(hints[room][step]);
        }
      }
      if ((g.room === trainRoom && !f && room < 6) || f?.scene === "S09") {
        railSound(g.t);
        trainAudio = true;
      } else if (trainAudio) {
        railSound(-1);
        trainAudio = false;
      }
      art?.update(dt, f, step, alt, echo(), rewind?.value ?? 1);
    },
    dispose() {
      off.forEach((fn) => fn());
      art?.dispose();
      if (trainAudio) railSound(-1);
      passengerTest = () => false;
      g.serviceClock = "";
      g.railPet = null;
    },
  };
}
