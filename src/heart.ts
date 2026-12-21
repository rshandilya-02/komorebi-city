import type * as T from "three";
import { campaign as c } from "./campaign/controller";
import { cinema } from "./campaign/cinema";
import { testSlot } from "./campaign/game";
import { Moment } from "./campaign/clock";
import {
  heart,
  rooms,
  films,
  titles,
  locks,
  seals,
  memories,
  nextRoom,
  finishVisit,
  canStand,
  bridgeOpen,
} from "./campaign/heart";
import { enoughMemories } from "./campaign/model";
import { endings } from "./campaign/ids";
import type { Target } from "./campaign/spatial";
import type { Frame } from "./campaign/timeline";
import { p, g, keys as held, edit, state, talk, toast } from "./state";
import { enter, leave } from "./rooms";
import { height } from "./layout";
import { save } from "./saves";
import { fx } from "./sound";
import { heartArt } from "./heartArt";
const facts = c.getCampaignState;
export const heartStarts = [
  "Start final dungeon",
  ...rooms.slice(0, 7),
  "Test Keeper",
  ...titles.map((t) => "Preview · " + t),
  "Test eligibility",
  "Enter post-game",
];
export let heartTest = (_i: number) => false;
export const below = () => g.room === heart;
const hints = [
  "Q reveals the bridge. Touch the names in order of the inscription: Mio, Kai, Rei.",
  "R at the west drain. Retrieve the tablet in the middle. R at the east lock to float it.",
  "Point the east vane into the west wind. Fit the reed on the left. G from the centre.",
  "Watch the gold span fall. Z at the centre winds it back. Lock the west brake within eight seconds.",
  "Y at the lantern. Set an extra place on the right. Leave the private bowl covered on the left.",
  "Hood the west lamp. X from the right to the wall, then X again to the far bank.",
  "U at the centre shows both halves. Join the listening ear on the left to the voice on the right with U.",
  "Look with Q. Only one arch casts a reflection. Touch its foot while the pulse is quiet.",
  "R on the left. G from the middle to the drifting stone. Z there before it sinks.",
  "X from the east shadow. Y inside the mask to bring the voices back.",
  "U at the centre. Invite the lights on the left, then U on the right to share the load.",
  "Listen at a console. Confirm separately at the central ring. South returns to town. J lists memories.",
];
export function heartScene(group: T.Group, out: Target[], echo: () => boolean) {
  const inside: Target[] = [],
    keys = new Map<Target, string>(),
    off = films.map((f) => cinema.register(f));
  let n = -1,
    step = 0,
    time = 0,
    choice = -1,
    deadline = 0,
    film = "",
    note = 0,
    art: ReturnType<typeof heartArt> | undefined,
    artId = "",
    motion = 0;
  let wheel = new Moment(20, (t) => Math.min(1, t / 3));
  const checkpoint = () =>
    c.createCheckpoint("refuge", { x: 0, z: 5, yaw: 0, face: Math.PI });
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function place(x: number, z: number) {
    p.set(1200 + x, 0, z);
    g.yaw = 0;
    g.face = Math.PI;
    g.pitch = 0.24;
    g.vy = 0;
    g.sit = false;
    g.way = null;
    held.clear();
  }
  function reset() {
    step = time = deadline = motion = 0;
    choice = -1;
    wheel = new Moment(20, (t) => Math.min(1, t / 3));
    place(0, 8);
  }
  function play(i: number) {
    const id = films[i].id;
    if (!cinema.play(id)) return false;
    film = id;
    note = 0;
    return true;
  }
  function go() {
    if (!below()) enter(heart);
    n = nextRoom(facts());
    reset();
    toast(rooms[n]);
    save();
    if (n === 11)
      toast(
        c.summary().eligible
          ? "327 · Your pet remembers. Yuna’s new memories cover the cost of playback. Four paths are open."
          : "327 · Playback costs more than we return. J shows what’s missing. The lift is open.",
      );
    if (n === 7 && !c.hasCompletedCinematic("S12")) play(1);
  }
  function lift() {
    if (below()) leave();
    n = -1;
    motion = 0;
    g.vy = 0;
    held.clear();
    save();
  }
  function accept(i: number) {
    if (i < 0 || !c.recordEnding(endings[i])) return;
    choice = -1;
    if (i === 3) {
      edit({ hour: 6.5 });
      lift();
    }
    save();
    if (!play(i + 2)) toast("Outcome recorded · Replay at the machine");
  }
  function use(
    x: number,
    z: number,
    label: string,
    run: () => void,
    active: () => boolean,
    key = "E",
    town = false,
  ) {
    const target: Target = {
      point: { x: town ? x : 1200 + x, y: town ? height(x, z) : 0, z },
      space: town ? "" : heart,
      id: "heart." + label,
      kind: "object",
      label: key === "E" ? label : key + " · " + label,
      range: 2.05,
      priority: 6,
      run,
      enabled: () => !motion && !film && active(),
    };
    keys.set(target, "Key" + key);
    (town ? out : inside).push(target);
  }
  const door = () => facts().clues.includes("heartDoor");
  use(
    0,
    3.4,
    "Heart entrance",
    () => {
      if (c.hasCompletedCinematic("S11")) go();
      else play(0);
    },
    door,
    "E",
    true,
  );
  use(0, 10.6, "Lift to town", lift, () => true);
  use(
    -4,
    7,
    "Ask for a hint",
    () => talk("Yuna", hints[n]),
    () => true,
  );
  use(4, 7, "Retry this room", reset, () => n < 11);
  const open = () => bridgeOpen(n, step);
  use(
    0,
    -9,
    "Carry the light",
    () => {
      if (n < 7) c.markPuzzleSolved(locks[n]);
      else if (n < 10) c.collectClue(seals[n - 7]);
      else c.markPuzzleSolved("P36");
      checkpoint();
      go();
    },
    () => n < 11 && open(),
  );
  const advance = (msg: string) => {
    step++;
    fx(360 + step * 88);
    toast(msg);
  };
  const pulse = () => n >= 7 && n <= 10 && time % 8 > 6.5;
  function action(
    room: number,
    at: number,
    x: number,
    label: string,
    key: string,
    msg: string,
    z = 2,
    fn?: () => void,
  ) {
    use(
      x,
      z,
      label,
      () => {
        if (pulse()) {
          toast("The wave is passing. Wait for gold.");
          return;
        }
        if (fn) fn();
        else advance(msg);
      },
      () => n === room && step === at && !(room === 3 && wheel.reversing),
      key,
    );
  }
  for (let i = 0; i < 3; i++) {
    const x = (i - 1) * 3;
    use(
      x,
      2,
      "Read " + ["Kai", "Rei", "Mio"][i],
      () => {
        if (!echo()) return toast("Q · Find the erased names");
        if ([2, 0, 1][step] !== i) {
          step = 0;
          toast("The first page was a recipe. Try again.");
          return;
        }
        advance(
          [
            "A song followed.",
            "A doctor signed last.",
            "The bridge remembers.",
          ][step],
        );
      },
      () => n === 0 && !open(),
    );
    use(
      x,
      2,
      "Test arch " + (i + 1),
      () => {
        if (!echo() || i !== 0)
          return toast("Only the real arch has a reflection in Echo Vision.");
        if (pulse()) return toast("Wait for the pulse to fade.");
        advance("The real stones hold.");
      },
      () => n === 7 && !step,
    );
  }
  action(1, 0, -3, "Drain west", "R", "A tablet surfaces at the centre.");
  action(1, 1, 0, "Load tablet", "E", "Float the tablet with the east lock.");
  action(1, 2, 3, "Raise east lock", "R", "Follow the floating shelves.");
  action(2, 0, -3, "Try reed", "E", "", 2, () =>
    toast("No wind yet. Point the east vane toward the reed."),
  );
  action(2, 0, 3, "Turn vane west", "E", "The west reed hums.");
  action(2, 1, -3, "Fit reed", "E", "G · Ride from the centre.");
  action(2, 2, 0, "Glide", "G", "", 2, () => {
    motion = 1;
    advance("The current carries you.");
  });
  function reverse() {
    if (wheel.reversing) return;
    wheel.reverse(3);
    deadline = 0;
    fx(280);
  }
  action(3, 0, 0, "Rewind span", "Z", "", 2, () => {
    if (wheel.time < 3) return toast("Wait for the last stone to drop.");
    reverse();
  });
  action(3, 1, -3, "Lock brake", "E", "The hour holds.");
  action(4, 0, 0, "Enter the supper", "Y", "One guest has no seat.");
  action(
    4,
    1,
    3,
    "Set another chair",
    "E",
    "The covered bowl belongs to someone else.",
  );
  action(4, 2, -3, "Keep the bowl covered", "E", "A place without a price.");
  action(4, 2, 3, "Open the bowl", "E", "", 2, () => {
    step = 1;
    toast("The chair fades. Respect the private memory.");
  });
  action(5, 0, -3, "Hood lamp", "E", "X · The shadows touch on the right.");
  action(5, 1, 3, "Step onto wall", "X", "", 2, () => {
    place(4, -3);
    advance("X · Follow the wall.");
  });
  action(5, 2, 4, "Step off wall", "X", "", -3, () => {
    place(0, -7);
    advance("The shadows settle.");
  });
  for (const r of [6, 10]) {
    action(r, 1, 3, "Try voice first", "U", "", 2, () =>
      toast("There’s no one to hear it. Join the ear first."),
    );
    action(r, 0, 0, "Preview fragments", "U", "Begin on the listening side.");
    action(
      r,
      1,
      -3,
      r === 6 ? "Listen" : "Invite the guardians",
      "E",
      "U · Join the answering voice.",
    );
    action(r, 2, 3, "Bind the voices", "U", "", 2, () => {
      advance("The load is shared.");
      if (r === 10)
        talk(
          "327",
          enoughMemories(facts())
            ? "The guardians have taken the weight. Listen to those new voices. They’re giving energy back."
            : "The seven can carry it for now. We can still go home and make new memories.",
        );
    });
  }
  action(8, 0, -3, "Raise current", "R", "G · Ride to the centre stone.");
  action(8, 1, 0, "Fly to stone", "G", "", 2, () => {
    motion = 1;
    advance("Z · Restore the path before the stone sinks.");
  });
  action(8, 2, 0, "Rewind crossing", "Z", "", -3, reverse);
  action(9, 0, 3, "Enter the mask", "X", "", 2, () => {
    place(0, -3);
    advance("Y · Listen inside the shadow.");
  });
  action(9, 1, 0, "Free the voices", "Y", "", -3, () => {
    advance("The voices are free.");
    talk(
      "Keeper",
      "I remember their names. I was afraid nobody would remember mine.",
    );
  });
  const eligible = () => c.summary().eligible;
  titles.forEach((title, i) =>
    use(
      [-4, -1.45, 1.45, 4][i],
      -3,
      title,
      () => {
        choice = i;
        talk(
          ["327", "Yuna", "Eira", "Luma"][i],
          [
            "Repair it and start September 17 again. You’ll be 329. Nobody else will remember.",
            "Stop the machine. We’ll get our memories back for one last sunset, then disappear.",
            "Send Yuna, the pet and the guardians beyond. You’ll stay to run the machine.",
            "Use our new memories to make September 18 permanent. Earlier endings stay recorded.",
          ][i] + " Confirm at the central ring or choose again.",
        );
      },
      () => n === 11 && (i !== 3 || eligible()),
    ),
  );
  titles.forEach((title, i) =>
    use(
      0,
      2,
      "Confirm " + title,
      () => accept(i),
      () => n === 11 && choice === i,
    ),
  );
  use(
    0,
    2,
    "Hear the options",
    () =>
      talk(
        "Yuna",
        eligible()
          ? "All four paths are open. Listen to each, then come back here to decide."
          : "Three paths are open. Check your journal and take the lift to make another tomorrow possible.",
      ),
    () => n === 11 && choice < 0,
  );
  const visits = [
    [
      60,
      94,
      "Answer Kai’s rest",
      "Kai",
      "You put the train whistle on the fourth beat. I’ll play that when the first train comes.",
    ],
    [
      182,
      91,
      "Frame the sunrise",
      "Yuna",
      "Keep the crooked one. That’s where we were laughing.",
    ],
    [
      4,
      2,
      "Trace both shadows",
      "Aki",
      "Two silhouettes and a wagging tail. Hold still… there!",
    ],
    [
      -4,
      1,
      "Water the forgotten garden",
      "Hana",
      "Water has found the old roots. Leave that reed for the fireflies.",
    ],
    [
      -13,
      -11,
      "Fold orange peel into bread",
      "Mio",
      "Salt from the bay, peel from your pocket. Let’s save half for Ben.",
    ],
    [
      0,
      -5,
      "Read the seven signatures",
      "Yuna",
      "Luma found the names. Mizu carried them, Zephi sang them. Kiro saved a minute, Nemu a dream, Sora a shadow. Eira sewed them into this letter.",
    ],
  ] as const;
  visits.forEach(([x, z, label, name, msg], i) => {
    const [q, , need] = memories[i];
    use(
      x,
      z,
      label,
      () => {
        if (finishVisit(c, q)) {
          fx(i ? 560 : 784);
          talk(name, msg);
          save();
        }
      },
      () =>
        door() &&
        !facts().created.includes(q) &&
        (!need || facts().memories.includes(need)),
      i === 3 ? "R" : "E",
      true,
    );
  });
  use(
    3,
    179,
    "The Promise · Share the train whistle",
    () => {
      if (finishVisit(c, "SQ07")) {
        fx(697);
        talk(
          "Suzu",
          "You came. September eighteenth, just like you promised. I’ll keep that sound in the shell box.",
        );
        save();
      }
    },
    () => facts().ending === "D" && !facts().completed.includes("SQ07"),
    "E",
    true,
  );
  use(
    3,
    179,
    "Listen to the shell box",
    () => {
      fx(697);
      talk(
        "Suzu",
        "Every time I lift the lid, I can hear the first train of tomorrow.",
      );
    },
    () => facts().completed.includes("SQ07"),
    "E",
    true,
  );
  heartTest = (i) => {
    if (!testSlot || cinema.active()) return false;
    c.collectClue("sevenMarks");
    c.mark("unlocked", "heart");
    c.collectClue("heartDoor");
    if (!i) {
      save();
      return true;
    }
    c.markCinematicCompleted("S11");
    locks.slice(0, i - 1).forEach((k) => c.markPuzzleSolved(k));
    if (i > 8) {
      c.markCinematicCompleted("S12");
      seals.forEach((k) => c.collectClue(k));
      c.markPuzzleSolved("P36");
      if (i >= 12)
        for (const [q, , m] of memories) {
          if (m) c.createNewMemory(m);
          finishVisit(c, q);
        }
    }
    checkpoint();
    go();
    if (i >= 9 && i <= 12) accept(i - 9);
    if (i === 14) {
      edit({ hour: 6.5 });
      c.recordEnding("D");
      lift();
    }
    return true;
  };
  return {
    keys,
    inside,
    free(x: number, z: number) {
      return canStand(n, step, x - 1200, z);
    },
    keeper: () => n >= 7 && n <= 10,
    moving: () => !!motion,
    update(dt: number, f?: Frame) {
      if (film && !cinema.active()) {
        const last = film;
        film = "";
        if (last === "S11" && c.hasCompletedCinematic("S11") && door()) go();
        else if (last.startsWith("end") && below()) reset();
        save();
      }
      if (f?.scene === "endD" && note < 5 && f.time >= note * 0.63)
        fx([392, 494, 587, 784, 659][note++]);
      if (!below()) {
        n = -1;
        motion = 0;
      }
      const id =
        n < 0
          ? ""
          : n + ":" + String(f?.scene ?? "") + ":" + (n === 11 && eligible());
      if (id !== artId) {
        art?.dispose();
        art = undefined;
        artId = id;
        if (id) art = heartArt(group, n, facts(), eligible(), f?.scene);
      }
      if (n < 0) return;
      if (f || state().menu) dt = 0;
      time += dt;
      if (motion) {
        motion += dt * 0.6;
        const u = Math.min(1, motion - 1);
        p.set(
          1200,
          Math.sin(u * Math.PI) * (reduced ? 0.4 : 2.3),
          2 - u * (n === 8 ? 5 : 9),
        );
        g.vy = 0;
        g.timer = g.t + 0.12;
        g.action = "Jump";
        if (u === 1) {
          motion = 0;
          if (n === 8) deadline = time + 10;
        }
      }
      if ((n === 3 && !step) || (n === 8 && step === 2)) {
        if (wheel.speed > 0)
          wheel.time = wheel.latest = Math.min(3, wheel.time + dt);
        else if (wheel.reversing) {
          wheel.tick(dt);
          if (!wheel.reversing) {
            advance(
              n === 3
                ? "West brake · eight seconds"
                : "The last stones return.",
            );
            deadline = time + 8;
          }
        }
      }
      if (
        deadline &&
        time > deadline &&
        ((n === 3 && step === 1) || (n === 8 && step === 2))
      ) {
        reset();
        toast("The span slipped. Try again.");
      }
      art?.update(
        time,
        step,
        open(),
        echo(),
        wheel.value,
        pulse(),
        f?.time ?? 0,
        choice,
      );
    },
    dispose() {
      off.forEach((fn) => fn());
      art?.dispose();
      heartTest = () => false;
    },
  };
}
