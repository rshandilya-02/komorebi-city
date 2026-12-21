import { beginNight, dawn, nightEvent } from "./night";
import { witnesses, markTrial } from "./forest";
import { clockEntry } from "../clock";
import { moor } from "../wind";
import { descend } from "../lake";
import { enter } from "../rooms";
import { leave } from "../rooms";
import { height } from "../layout";
import { previewHint } from "./hints";
import { talk } from "../state";
import { cinema } from "./cinema";
import { fountain } from "./fountain";
import { useRef, useState, useEffect } from "react";
import { campaign as c } from "./controller";
import { heartTest, heartStarts } from "../heart";
import { passengerTest, passengerStarts } from "../passenger";
import { dreamTest } from "../dream";
import { testSlot, dialogue } from "./game";
import { installMio, startMio } from "./mio";
import { modes } from "./modes";
import { installScenario, startWelcome } from "./scenario";
import { g, p, state } from "../state";
import { district } from "../layout";
import { save, reload, createCheckpoint, restoreCheckpoint } from "../saves";
import { chapterOf } from "./ids";

export default function Debug() {
  const playPreview = useRef(() => false as boolean);
  const [open, setOpen] = useState(testSlot),
    [, update] = useState(0),
    [log] = useState<string[]>([]),
    [inspect, setInspect] = useState(false),
    [status, setStatus] = useState("");
  useEffect(() => {
    const stop = c.bus.inspect((name, payload) => {
      log.unshift(
        new Date().toLocaleTimeString() +
          " " +
          name +
          " " +
          JSON.stringify(payload).slice(0, 160),
      );
      if (log.length > 60) log.pop();
    });
    let unregister: (() => void) | undefined;
    const play = () => {
      if (cinema.active()) return false;
      unregister?.();
      unregister = cinema.register(fountain(state().s.hour));
      return cinema.play("preview");
    };
    playPreview.current = play;
    const undo = testSlot ? installScenario(c) : undefined;
    const removeMio = testSlot ? installMio(c, dialogue) : undefined;
    function key(e: KeyboardEvent) {
      if (e.code === "F8" && !e.repeat) {
        e.preventDefault();
        setOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", key);
    return () => {
      unregister?.();
      stop();
      undo?.();
      removeMio?.();
      window.removeEventListener("keydown", key);
    };
  }, [log]);
  useEffect(() => {
    if (!open) return;
    const id = setInterval(() => update((n) => n + 1), 250);
    return () => clearInterval(id);
  }, [open]);
  if (!open) return null;
  const s = c.snapshot(),
    v = s.progress,
    cp = s.checkpoint;
  function prepare(day = false, night = false) {
    if (!testSlot || state().menu || cinema.active()) return false;
    c.startCampaign();
    c.markCinematicCompleted("S01");
    c.markCinematicCompleted("S01a");
    c.recordNPCMeeting("npc.ben");
    c.startQuest("MQ01");
    if (day) {
      if (c.finishDialogue("houseKey"))
        c.bus.emit("DIALOGUE_COMPLETED", "houseKey");
      c.discoverLocation("home.path");
      c.bus.emit("PLAYER_ENTERED_BUILDING", "house.home");
      c.bus.emit("PET_INTERACTED", state().s.buddy);
    }
    if (night) {
      for (const id of ["npc.mio", "npc.jun", "npc.rei"] as const)
        c.recordNPCMeeting(id);
      for (const id of [
        "square.fountain",
        "river.middle",
        "memory.cherry",
      ] as const)
        c.discoverLocation(id);
      c.setStoryFlag("firstNightReady");
    }
    return true;
  }
  function forestTest(mode: string) {
    if (!testSlot || state().menu || cinema.active() || g.ride) return false;
    if (g.room) leave();
    if (
      !c.getCampaignState().active.includes("MQ03") ||
      mode === "chapter" ||
      mode === "light" ||
      mode === "luma"
    ) {
      c.resetCampaign();
      prepare(true, true);
      beginNight(c);
      c.advanceTime(1427);
      nightEvent(c, "lampReached");
      c.markCinematicCompleted("S02");
      c.finishDialogue("firstYuna");
      c.bus.emit("DIALOGUE_COMPLETED", "firstYuna");
      c.markCinematicCompleted("S02b");
      dawn(c);
    }
    if (mode !== "chapter") {
      c.collectClue("blueFeather");
      for (const id of witnesses) {
        if (c.finishDialogue(id)) c.bus.emit("DIALOGUE_COMPLETED", id);
      }
      c.discoverLocation("ridge.gate");
      c.discoverLocation("forest.shrine");
      if (mode !== "shrine") c.markPuzzleSolved("P02");
      if (["luma", "vision", "memory"].includes(mode)) {
        c.markPuzzleSolved("P03");
        c.markPuzzleSolved("P04");
      }
      if (mode === "memory" || mode === "vision") {
        c.markCinematicCompleted("S03");
        markTrial(c, "foxTrail");
        markTrial(c, "starBridge");
        c.bondGuardian("luma");
      }
    }
    const [x, z] =
      mode === "chapter"
        ? [-24, -10]
        : mode === "luma"
          ? [0, -211]
          : mode === "memory"
            ? [-10, -201]
            : [0, -187];
    p.set(x, height(x, z), z);
    g.face = Math.PI;
    g.yaw = 0;
    g.pitch = 0.25;
    g.sit = false;
    g.vy = 0;
    setOpen(false);
    save();
    if (mode === "luma") cinema.play("S03");
    if (mode === "memory") cinema.play("S03b");
    return true;
  }
  function lakeTest(i: number) {
    if (!testSlot || state().menu || cinema.active() || g.ride) return false;
    if (g.room) leave();
    if (i === 6) {
      p.set(-52, height(-52, 186), 186);
      g.vy = 0;
      setOpen(false);
      return save();
    }
    c.resetCampaign();
    forestTest("vision");
    c.markCinematicCompleted("S03b");
    p.set(38, 0, 6);
    if (i > 0) {
      c.finishDialogue("reiBell");
      c.bus.emit("DIALOGUE_COMPLETED", "reiBell");
      c.collectClue("lakeLog");
      p.set(-63, 0, 171);
      if (i === 1) enter("Lighthouse");
    }
    if (i > 1) {
      c.markPuzzleSolved("P05");
      c.markCinematicCompleted("S04a");
      descend();
    }
    if (i > 2) {
      c.collectClue("lowWater");
      c.collectClue("basins");
      c.markPuzzleSolved("P06");
      p.set(700, 0, -18);
    }
    if (i > 3) {
      c.markCinematicCompleted("S04");
      c.collectClue("tide");
      c.collectClue("stream");
      c.bondGuardian("mizu");
      p.set(705, 0, 1);
    }
    if (i === 5) {
      c.collectClue("press");
      p.set(714, 0, 1);
    }
    save();
    if (i === 3) cinema.play("S04");
    if (i === 5) cinema.play("S04b");
    return true;
  }
  function mountainTest(i: number) {
    if (!lakeTest(4)) return false;
    c.collectClue("press");
    c.markCinematicCompleted("S04b");
    leave();
    c.collectClue("surface");
    c.finishDialogue("reiFlood");
    c.bus.emit("DIALOGUE_COMPLETED", "reiFlood");
    c.markCinematicCompleted("S04c");
    p.set(-100, 0, -89);
    if (i) {
      c.finishDialogue("millKeeper");
      c.bus.emit("DIALOGUE_COMPLETED", "millKeeper");
      p.set(-105, 0, -76);
    }
    if (i >= 2) {
      c.markPuzzleSolved("P07");
      c.collectClue("launch");
      moor([0, 0, 62, 14, -32, -32, -54, -61][i]);
    }
    if (i >= 3) {
      c.collectClue("gardenWind");
      c.collectClue("skyBridge");
      c.markPuzzleSolved("P08");
    }
    if (i >= 4) {
      c.markCinematicCompleted("S05");
      c.collectClue("breath");
      c.collectClue("fragments");
      c.collectClue("skyLift");
      c.bondGuardian("zephi");
    }
    if (i >= 5) c.collectClue("draft");
    if (i >= 6) c.collectClue("glided");
    if (i === 7) c.collectClue("dome");
    save();
    if (i === 3) cinema.play("S05");
    if (i === 7) cinema.play("S05b");
    return true;
  }
  function testClock(i: number) {
    if (!mountainTest(6)) return false;
    c.collectClue("dome");
    c.markCinematicCompleted("S05b");
    p.set(5, 0, -14);
    g.yaw = 0;
    g.face = Math.PI;
    if (i) {
      c.collectClue("stillDial");
      c.finishDialogue("keeper");
      c.bus.emit("DIALOGUE_COMPLETED", "keeper");
      c.collectClue("towerKey");
    }
    if (i >= 2) c.collectClue("shaft");
    if (i >= 3) {
      c.markPuzzleSolved("P10");
      for (const k of ["swing", "gallery", "moment"] as const) c.collectClue(k);
    }
    if (i >= 4) {
      c.markCinematicCompleted("S05c");
      c.collectClue("seconds");
      c.collectClue("falling");
      c.bondGuardian("kiro");
    }
    if (i >= 5) {
      for (const k of ["lesson", "blueprint", "cool", "regulate"] as const)
        c.collectClue(k);
      c.markPuzzleSolved("P11");
      c.markCinematicCompleted("S06a");
    }
    if (i >= 6) c.markCinematicCompleted("S06");
    if (i === 7) {
      c.collectClue("escapeWind");
      c.collectClue("floodgate");
      c.markPuzzleSolved("P12");
      clockEntry(true);
    }
    if (i && i < 5) clockEntry();
    save();
    if (i === 3) cinema.play("S05c");
    return true;
  }
  const action = (label: string, fn: () => unknown) => (
    <button
      style={{
        fontSize: 12,
        padding: "5px 8px",
        margin: 2,
        minHeight: 0,
        color: "#264337",
        background: "#e6f4cb",
        borderRadius: 8,
      }}
      onClick={(e) => {
        e.currentTarget.blur();
        setStatus(fn() === false ? "Unavailable here" : label);
      }}
    >
      {label}
    </button>
  );
  function switchSlot() {
    const url = new URL(location.href);
    if (testSlot) url.searchParams.delete("campaignTest");
    else url.searchParams.set("campaignTest", "1");
    location.assign(url);
  }
  return (
    <aside
      data-campaign-debug
      style={{
        position: "fixed",
        zIndex: 10000,
        ...(state().menu === "Character" ? { left: 10 } : { right: 10 }),
        top: 65,
        padding: 14,
        width: "min(355px,46vw)",
        maxHeight: "79vh",
        overflow: "auto",
        borderRadius: 16,
        background: "#172f2bef",
        color: "#fff3d6",
        font: "12px/1.5 monospace",
        pointerEvents: "auto",
      }}
    >
      <b>Campaign inspector · F8</b> {action("Hide", () => setOpen(false))}
      <div>
        {action(
          testSlot ? "Leave test slot" : "Open isolated test slot",
          switchSlot,
        )}
        {action("Inspect state", () => setInspect(!inspect))}
        {action("Clear log", () => (log.length = 0))}
      </div>
      {testSlot &&
        (["Welcome", "Character"].includes(state().menu) ? (
          <p>Test slot · Choose New Journey or Continue first.</p>
        ) : (
          <>
            <div>Mio → enter Café → pet (P). Exit before checkpoint.</div>
            {(
              [
                "start",
                "freeze",
                "guide",
                "whale",
                "girl",
                "reset",
                "stop",
              ] as const
            ).map((mode, i) => (
              <span key={mode}>
                {action(
                  [
                    "Start first night",
                    "Preview freeze",
                    "Preview pet guidance",
                    "Play whale reveal",
                    "Preview Yuna",
                    "Test whiteout",
                    "Restore normal environment",
                  ][i],
                  () => {
                    if (mode !== "stop") {
                      if (state().menu || cinema.active()) return false;
                      if (c.hasStoryFlag("resetSeen")) c.resetCampaign();
                      if (!prepare(true, true)) return false;
                    }
                    setOpen(false);
                    c.bus.emit("NIGHT_PREVIEW", mode);
                  },
                )}
              </span>
            ))}
            {["chapter", "shrine", "light", "luma", "vision", "memory"].map(
              (mode, i) => (
                <span key={mode}>
                  {action(
                    [
                      "Start Chapter 1",
                      "Preview shrine",
                      "Test light puzzle",
                      "Play Luma encounter",
                      "Unlock Echo Vision",
                      "Replay memory",
                    ][i],
                    () => forestTest(mode),
                  )}
                </span>
              ),
            )}
            {[
              "Start Chapter 2",
              "Preview lighthouse puzzle",
              "Enter submerged district",
              "Play Mizu encounter",
              "Unlock Water Resonance",
              "Replay newspaper reveal",
              "Restore safe surface checkpoint",
            ].map((name, i) => (
              <span key={name}>{action(name, () => lakeTest(i))}</span>
            ))}
            {[
              "Start Chapter 3",
              "Preview windmill puzzle",
              "Enter floating islands",
              "Play Zephi encounter",
              "Test Wind Whisper",
              "Test gliding",
              "Enter observatory",
              "Preview chapter completion",
            ].map((name, i) => (
              <span key={name}>{action(name, () => mountainTest(i))}</span>
            ))}
            {[
              "Start Chapter 4",
              "Enter clock tower",
              "Preview mechanical puzzles",
              "Play Kiro introduction",
              "Test Rewind",
              "Preview reality collapse",
              "Test escape sequence",
              "Enter underground shelter",
            ].map((name, i) => (
              <span key={name}>{action(name, () => testClock(i))}</span>
            ))}
            {[
              "Start Chapter 5",
              "Enter Memory Archive",
              "Test archive power",
              "Play Nemu introduction",
              "Test Nemu trials",
              "Unlock Dreamwalking",
              "Dream · Bakery",
              "Dream · Concert",
              "Dream · Library",
              "Dream · Sea",
              "Dream · House",
              "Preview laboratory revelation",
              "Restore archive checkpoint",
            ].map((label, i) => (
              <span key={label}>
                {action(label, () =>
                  i === 12 ? dreamTest(i) : testClock(7) && dreamTest(i),
                )}
              </span>
            ))}
            {heartStarts.map((label, i) => (
              <span key={label}>
                {action(
                  label,
                  () =>
                    testClock(7) &&
                    dreamTest(13) &&
                    passengerTest(16) &&
                    heartTest(i),
                )}
              </span>
            ))}
            {passengerStarts.map((label, i) => (
              <span key={label}>
                {action(
                  label,
                  () => testClock(7) && dreamTest(13) && passengerTest(i),
                )}
              </span>
            ))}
            {action("Replay station arrival", () => {
              const ok = cinema.play("arrivalPreview");
              if (ok) setOpen(false);
              return ok;
            })}
            {action("Start Welcome to Komorebi", () => prepare())}
            {action("Start first-day exploration", () => prepare(true))}
            {action("Test first-night readiness", () => prepare(true, true))}
            {(["clockPause", "petLight", "ridgeLight"] as const).map((id) => (
              <span key={id}>
                {action("Preview " + id, () => {
                  previewHint(id);
                  setOpen(false);
                })}
              </span>
            ))}
            {action("Preview changed photograph", () => {
              prepare(true);
              c.collectClue("photo");
              for (const n of ["npc.mio", "npc.rei", "npc.jun"] as const)
                c.recordNPCMeeting(n);
              setOpen(false);
              talk(
                "Photograph",
                "Three people stand beside the fountain. You recognize two of them. Wasn't the third person standing somewhere else before?",
              );
            })}
            {action("Preview recognition", () => {
              prepare(true);
              setOpen(false);
              talk("Ben", "These old memories play tricks on me.");
            })}
            {action("Replay train", () => {
              const ok = cinema.play("trainPreview");
              if (ok) setOpen(false);
              return ok;
            })}
            {action("Play fountain scene", () => {
              const ok = playPreview.current();
              if (ok) setOpen(false);
              return ok;
            })}
            {action("Start test campaign", () => c.startCampaign())}
            {action("Start welcome quest", () => startWelcome(c))}
            {action("Start dialogue quest", () => startMio(c))}
            {action("Set test flag", () => c.setStoryFlag("testFlag"))}
            {action("Clear test flag", () => c.setStoryFlag("testFlag", false))}
            {action("Create checkpoint", () => createCheckpoint("test"))}
            {action("Restore checkpoint", restoreCheckpoint)}
            {action("Save test progress", save)}
            {action("Reload test progress", reload)}
            {action("Reset test campaign", () => {
              c.resetCampaign();
              return save();
            })}
            <div>{status}</div>
          </>
        ))}
      <div
        style={{
          whiteSpace: "pre-wrap",
          overflowWrap: "anywhere",
          marginTop: 8,
        }}
      >
        {[
          "Started " + v.started + " · " + chapterOf(v.stage) + " / " + v.stage,
          c.summary().date + " · " + c.minute() + " min · #" + v.reconstruction,
          modes().join(" + "),
          p
            .toArray()
            .map((n) => n.toFixed(1))
            .join(", ") +
            " · " +
            (g.room || district(p.x, p.z)),
          ...(
            [
              "flags",
              "met",
              "locations",
              "clues",
              "memories",
              "guardians",
              "puzzles",
              "cinematics",
            ] as const
          ).map((k) => k + " " + v[k].join(", ")),
          "abilities " + c.summary().abilities.join(", "),
          "Checkpoint " +
            (cp
              ? cp.id +
                " " +
                chapterOf(cp.progress.stage) +
                " " +
                cp.progress.stage
              : "—"),
          "Saved " + (s.savedAt ? new Date(s.savedAt).toLocaleString() : "—"),
          inspect ? JSON.stringify(s, null, 2) : "",
          "Recent events",
          ...log,
        ].join("\n")}
      </div>
    </aside>
  );
}
