import { arrival } from "./day";
import { keys } from "../state";
import { talk } from "../state";
import { opening } from "./opening";
import { useStore } from "zustand";
import { createStore } from "zustand/vanilla";
import { g, state } from "../state";
import { mixScene } from "../sound";
import { campaign as c } from "./controller";
import { main, sceneStages } from "./ids";
import { dialogue, testSlot } from "./game";
import { Line } from "./DialoguePanel";
import { restrict, restricted, blocked } from "./modes";
import { createDirector, type Caption } from "./timeline";

const hud = createStore(() => ({
  playing: false,
  paused: false,
  page: null as ReturnType<typeof dialogue.current>,
}));
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export function useScreening() {
  return useStore(hud, (s) => s.playing);
}
let walking = false;
let caption: Caption | undefined;
let veil: HTMLDivElement | null = null;
export const cinema = createDirector({
  acquire(id) {
    if (
      state().menu ||
      !state().ready ||
      restricted() ||
      (g.room &&
        g.room !== "Sunken Plaza" &&
        g.room !== "Cloud Islands" &&
        g.room !== "Clock Tower" &&
        g.room !== "Underground Shelter" &&
        g.room !== "Forgotten District" &&
        g.room !== "Heart of Resonance" &&
        g.room !== "Last Train" &&
        g.room !== "Memory Archive") ||
      g.sit ||
      g.ride ||
      g.vy ||
      dialogue.current()
    )
      return;
    const facts = c.getCampaignState();
    if (
      id === "arrivalPreview" || id === "trainPreview" || id === "preview"
        ? !testSlot
        : !facts.started ||
          (facts.cinematics.includes(id) && !id.startsWith("end")) ||
          main.indexOf(facts.stage) < main.indexOf(sceneStages[id])
    )
      return;
    walking = id === "S06" || id === "S03b";
    const unlock = restrict({
      activity: "CINEMATIC",
      block: walking
        ? ["vehicle", "camera", "interact"]
        : ["move", "vehicle", "camera", "interact"],
    });
    veil?.getAnimations().forEach((a) => a.cancel());
    document.body.classList.add("screening");
    hud.setState({ playing: true });
    return () => {
      walking = false;
      unlock();
      mixScene(1);
      caption = undefined;
      if (veil) {
        const opacity = Number(veil.style.opacity);
        veil.style.opacity = "0";
        if (opacity > 0)
          veil.animate([{ opacity }, { opacity: 0 }], {
            duration: 480,
            easing: "ease-out",
          });
      }
      document.body.classList.remove("screening");
      hud.setState({ playing: false, paused: false, page: null });
    };
  },
  started(id) {
    if (id !== "arrivalPreview" && id !== "trainPreview" && id !== "preview")
      c.bus.emit("CINEMATIC_STARTED", id);
  },
  cue(scene, name) {
    if (
      scene !== "arrivalPreview" &&
      scene !== "trainPreview" &&
      scene !== "preview"
    )
      c.bus.emit("CINEMATIC_CUE", { scene, name });
  },
  complete(id, skip) {
    if (id !== "arrivalPreview" && id !== "trainPreview" && id !== "preview")
      if (c.markCinematicCompleted(id, skip)) {
        if (id === "S01") c.bus.emit("CINEMATIC_REQUESTED", "S01a");
        if (id === "S01a") {
          g.face = 0;
          g.yaw = 1.68;
          talk("Ben", "Welcome to Komorebi.");
        }
      }
  },
});
cinema.register(opening);
cinema.register(arrival);
if (import.meta.env.DEV && testSlot)
  cinema.register({ ...arrival, id: "arrivalPreview" });
if (import.meta.env.DEV && testSlot)
  cinema.register({ ...opening, id: "trainPreview" });
function pause() {
  cinema.toggle();
  hud.setState({ paused: cinema.paused() });
}
export function connectCinema() {
  const off = [
    c.bus.on("CINEMATIC_REQUESTED", cinema.play),
    c.bus.on("CAMPAIGN_RESET", cinema.cancel),
    c.bus.on("CAMPAIGN_LOADED", cinema.cancel),
  ];
  function key(e: KeyboardEvent) {
    if (!cinema.active()) return;
    e.stopImmediatePropagation();
    if (
      e.code === "Tab" ||
      ((e.code === "Enter" || e.code === "Space") &&
        e.target instanceof HTMLButtonElement &&
        !e.repeat)
    )
      return;
    e.preventDefault();
    if (walking && /^(Key[WASD]|Arrow.*)$/.test(e.code)) keys.add(e.code);
    if (!e.repeat && e.code === "Escape") pause();
    if (!e.repeat && e.code === "KeyK") cinema.skip();
  }
  window.addEventListener("keydown", key, true);
  window.addEventListener("pagehide", cinema.cancel);
  return () => {
    window.removeEventListener("keydown", key, true);
    window.removeEventListener("pagehide", cinema.cancel);
    off.forEach((fn) => fn());
    cinema.cancel();
  };
}
export function advanceCinema(dt: number) {
  if (!cinema.active()) return;
  if (
    state().menu ||
    g.ride ||
    (g.room &&
      g.room !== "Sunken Plaza" &&
      g.room !== "Cloud Islands" &&
      g.room !== "Clock Tower" &&
      g.room !== "Underground Shelter" &&
      g.room !== "Forgotten District" &&
      g.room !== "Heart of Resonance" &&
      g.room !== "Last Train" &&
      g.room !== "Memory Archive") ||
    !blocked("camera")
  ) {
    cinema.cancel();
    return;
  }
  const f = cinema.tick(dt, reduced.matches);
  if (!f) return;
  mixScene(f.volume, f.ambient);
  if (f.line !== caption) {
    caption = f.line;
    hud.setState({
      page: caption ? dialogue.present(caption.speaker, caption.text) : null,
    });
  }
  const title = document.getElementById("prologue");
  if (title)
    title.style.opacity =
      f.scene === "S01" || f.scene === "trainPreview" || f.scene === "endA"
        ? String(Math.min(1, f.time - 0.5, 5 - f.time))
        : "0";
  if (veil) {
    veil.dataset.shot = f.scene + "-" + Math.floor(f.time);
    veil.style.backgroundColor = f.fade < 0 ? "black" : "white";
    veil.style.opacity = String(Math.abs(f.fade));
  }
  return f;
}
export function Screening() {
  const { playing, paused, page } = useStore(hud);

  return (
    <div
      className="screen"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        pointerEvents: playing ? "auto" : "none",
      }}
    >
      {playing && (
        <div
          id="prologue"
          style={{
            position: "absolute",
            bottom: "12%",
            width: "100%",
            textAlign: "center",
            font: "italic clamp(24px,4vw,56px) Georgia",
            color: "#fff6de",
            textShadow: "0 2px 12px #422622",
            opacity: 0,
          }}
        >
          A Beautiful Place to Get Lost.
        </div>
      )}
      {page && <Line timed page={page} key={page.line} />}
      <div
        ref={(el) => {
          veil = el;
        }}
        style={{ position: "absolute", inset: 0, zIndex: 4, opacity: 0 }}
      />
      {playing && (
        <div
          style={{
            position: "absolute",
            right: "3vw",
            top: "4vh",
            display: "flex",
            gap: 10,
            zIndex: 5,
          }}
        >
          <button onClick={pause}>{paused ? "Resume" : "Pause"} · Esc</button>
          <button onClick={() => cinema.skip()}>Skip · K</button>
        </div>
      )}
    </div>
  );
}
