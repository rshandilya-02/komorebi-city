import { campaign as storyState } from "./campaign/controller";
import { QuestJournal, journalKey } from "./campaign/QuestUI";
import { DialoguePanel, dialogueKey } from "./campaign/DialoguePanel";
import { guide } from "./campaign/guide";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Leaf,
  Settings,
  UserRound,
  BookOpen,
  ArrowRight,
  Map as MapIcon,
  Camera,
  Cloud,
  Sun,
  Moon,
  PawPrint,
  X,
  Play,
  Pause,
  Wind,
  CloudRain,
  Snowflake,
  Volume2,
  VolumeX,
  Compass,
} from "lucide-react";
import { useGame, g, p, state, edit, menu, toast, set } from "./state";
import { blocked } from "./campaign/modes";
import { saveProfile, read, reset, save, start } from "./saves";
import { district, secrets } from "./layout";
import { weathers } from "./sky";
import { photo, capture } from "./photo";
import { Atlas } from "./Atlas";
import { outside, leave } from "./rooms";
import "./style.css";
let atTitle = true,
  story = false,
  newGame = false,
  previous = "Pause";
export function open(page: string) {
  if (page === "Photo") {
    if (blocked("camera")) return;
    photo();
    return;
  }
  if (page === "Welcome") {
    atTitle = true;
    newGame = false;
  }
  if (page === "Pause") previous = "Pause";
  else if (!state().menu) previous = "";
  if (page === "Character" && !atTitle) newGame = false;
  menu(page);
}
function back() {
  if (state().menu === "Photo") photo();
  else if (atTitle) {
    if (state().menu === "Settings") saveProfile();
    open("Welcome");
  } else if (["Pause", "Talk"].includes(state().menu)) menu("");
  else menu(previous);
}
export function shortcuts(e: KeyboardEvent) {
  const m = state().menu,
    k = e.code;
  if (m === "Talk") {
    dialogueKey(e);
    return true;
  }
  if (m === "Journal" && k === "KeyJ") {
    back();
    return true;
  }
  if (m === "Journal" && journalKey(e)) return true;
  if (!m && k === "KeyJ") {
    open("Journal");
    return true;
  }
  if (k === "Escape") {
    if (!m) open("Pause");
    else back();
    return true;
  }
  if (
    m !== "Photo" &&
    (e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLSelectElement)
  )
    return true;
  if ((!m || m === "Photo") && k === "KeyH") {
    set({ hide: !state().hide });
    return true;
  }
  if (m === "Photo" && k === "KeyV") {
    photo();
    return true;
  }
  if (m === "Photo") return false;
  if (m) {
    if ((m === "Map" && k === "KeyM") || (m === "Environment" && k === "KeyT"))
      back();
    return true;
  }
  previous = "";
  if (k === "KeyM") open("Map");
  else if (k === "KeyT") open("Environment");
  else if (k === "KeyV") photo();
  else if (k === "KeyC")
    edit({ zoom: state().s.zoom >= 10 ? 4 : state().s.zoom + 3 });
  else return false;
  return true;
}
export function UI() {
  const s = useGame((a) => a.s),
    m = useGame((a) => a.menu),
    hide = useGame((a) => a.hide),
    ready = useGame((a) => a.ready);
  const [, render] = useState(0);
  useEffect(() => {
    const ui = setInterval(() => render((x) => x + 1), 190);
    function store() {
      if (!atTitle) save();
    }
    const auto = setInterval(store, 15000);
    window.addEventListener("pagehide", store);
    return () => {
      clearInterval(auto);
      clearInterval(ui);
      window.removeEventListener("pagehide", store);
    };
  }, []);
  useEffect(() => {
    if (m === "Welcome") atTitle = true;
    else if (!m) atTitle = false;
  }, [m]);
  const pos = g.room ? outside : p,
    h = guide.dawn ? 7 : s.hour,
    clock =
      g.serviceClock ||
      guide.clock ||
      [Math.floor(h), Math.floor(h * 60) % 60]
        .map((n) => String(n).padStart(2, "0"))
        .join(":");
  const Weather =
    s.weather === "Rain"
      ? CloudRain
      : s.weather === "Snow"
        ? Snowflake
        : s.weather === "Windy"
          ? Wind
          : s.weather !== "Clear"
            ? Cloud
            : h >= 19 || h < 6
              ? Moon
              : Sun;
  const change =
    (k: keyof typeof s) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      edit({
        [k]: typeof s[k] === "number" ? +e.target.value : e.target.value,
      });
  const choice = (
    label: string,
    items: string[],
    value: string,
    fn: (v: string) => void,
  ) => (
    <label>
      {label}
      <select value={value} onChange={(e) => fn(e.target.value)}>
        {items.map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
    </label>
  );
  function range(k: keyof typeof s, min = 0, max = 1, step = 0.01) {
    return (
      <label key={k}>
        {k}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={Number(s[k])}
          onChange={change(k)}
        />
      </label>
    );
  }
  function toggle(k: keyof typeof s, label: string) {
    return (
      <label>
        {label}
        <input
          type="checkbox"
          checked={!!s[k]}
          onChange={() => edit({ [k]: !s[k] })}
        />
      </label>
    );
  }
  const env = (
    <>
      {choice("Weather", weathers, s.weather, (weather) => edit({ weather }))}
      <label>
        {clock}
        <input
          type="range"
          min="0"
          max="23.99"
          step=".01"
          value={h}
          onChange={change("hour")}
        />
      </label>
    </>
  );
  function begin(fresh: boolean) {
    atTitle = false;
    newGame = false;
    previous = "";
    start(fresh, fresh && story);
  }
  if (!ready)
    return (
      <div className="loading">
        <Leaf />
        Growing Komorebi…
      </div>
    );
  if (hide && m !== "Talk" && !guide.active) return null;
  if (!m)
    return (
      <>
        <div className="hud">
          <button onClick={() => open("Environment")}>
            <Weather />
            {clock}
          </button>
          <button onClick={() => open("Map")}>
            <MapIcon />
            {g.room || district(p.x, p.z)}
          </button>
        </div>
        <div className="right">
          <button onClick={() => open("Photo")} title="Photo mode · V">
            <Camera />
          </button>
          <button onClick={() => open("Pause")} title="Pause · Esc">
            <Pause />
          </button>
        </div>
        {s.mini && <Atlas mini />}
        <div className="pet">
          <button onClick={() => g.pet()}>
            <PawPrint />
            {s.buddy} <kbd>P</kbd>
          </button>
          {storyState.getCampaignState().guardians.includes("zephi") && (
            <span
              style={{
                background: "#163953de",
                color: "white",
                padding: "7px 12px",
                borderRadius: 24,
                fontSize: 13,
              }}
            >
              G · Wind Whisper{" "}
              {storyState.getCampaignState().guardians.includes("kiro")
                ? " · Z Rewind"
                : ""}
            </span>
          )}
        </div>
        {g.way && g.room !== "Sunken Plaza" && (
          <div className="way">
            <Compass
              style={{
                transform:
                  "rotate(" +
                  (-g.yaw - Math.atan2(g.way[0] - pos.x, -(g.way[1] - pos.z))) +
                  "rad)",
              }}
            />
            {Math.round(Math.hypot(pos.x - g.way[0], pos.z - g.way[1]))} m
          </div>
        )}
        {(g.near || g.until > g.t || g.sit) && (
          <div className="prompt">
            {g.until > g.t
              ? g.message
              : g.sit
                ? "E · Stand up"
                : g.near.startsWith("F ·") ||
                    g.near.startsWith("R ·") ||
                    g.near.startsWith("G ·") ||
                    g.near.startsWith("Z ·") ||
                    g.near.startsWith("X ·") ||
                    g.near.startsWith("U ·") ||
                    g.near.startsWith("Y ·")
                  ? g.near
                  : "E · " + g.near}
          </div>
        )}
        {s.stats && <pre>{g.stats}</pre>}
      </>
    );
  if (m === "Welcome")
    return (
      <div className="welcome">
        <motion.div
          initial={{ y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.85 }}
        >
          <div className="mark">
            <i />木 漏 れ 日<i />
          </div>
          <h1>
            Komorebi
            <Leaf />
          </h1>
          <nav>
            {read() && (
              <button className="primary" onClick={() => begin(false)}>
                <Play />
                {read()?.campaign.progress.ending === "D"
                  ? "Continue Tomorrow"
                  : "Continue"}
                <ArrowRight />
              </button>
            )}
            <button
              className={!read() ? "primary" : ""}
              onClick={() => {
                if (
                  !read() ||
                  confirm("Replace your saved journey when you set out?")
                ) {
                  story = true;
                  newGame = true;
                  open("Character");
                }
              }}
            >
              <Compass />
              New Journey{!read() && <ArrowRight />}
            </button>
            <button
              onClick={() => {
                if (
                  !read() ||
                  confirm("Replace your saved journey when you set out?")
                ) {
                  story = false;
                  newGame = true;
                  open("Character");
                }
              }}
            >
              Free exploration
            </button>
            <button
              onClick={() => {
                newGame = false;
                open("Character");
              }}
            >
              <UserRound />
              Character
            </button>
            <button onClick={() => open("Settings")}>
              <Settings />
              Settings
            </button>
            <button onClick={() => open("Credits")}>
              <BookOpen />
              Credits
            </button>
          </nav>
        </motion.div>
        <button
          className="mute"
          aria-label="Toggle sound"
          onClick={() => edit({ master: s.master ? 0 : 0.5 })}
        >
          {s.master ? <Volume2 /> : <VolumeX />}
        </button>
      </div>
    );
  if (m === "Talk") return <DialoguePanel />;
  return (
    <div
      className={"scrim " + (m === "Photo" || m === "Character" ? "side" : "")}
    >
      <motion.section
        key={m}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button className="close" onClick={back} aria-label="Close">
          <X />
        </button>
        <h2>
          {m === "Character"
            ? "Your traveller"
            : m === "Pause"
              ? "Take a breath"
              : m}
        </h2>
        {m === "Pause" && (
          <div className="grid grid-cols-2 gap-2">
            <button className="primary col-span-2" onClick={() => menu("")}>
              <Play />
              Resume
            </button>
            {[
              "Map",
              "Character",
              "Environment",
              "Settings",
              "Controls",
              "Journal",
              "Photo",
            ].map((v) => (
              <button key={v} onClick={() => open(v)}>
                {v}
              </button>
            ))}
            <button
              onClick={() => {
                toast(
                  guide.active
                    ? "Continue returns to the start of the night."
                    : save()
                      ? "Saved on this device"
                      : "Save failed",
                );
                menu("");
              }}
            >
              Save game
            </button>
            <button
              className="col-span-2"
              onClick={() => {
                save();
                if (g.room) leave();
                g.ride = "";
                p.set(0, 0, 10);
                g.face = Math.PI;
                g.sit = false;
                open("Welcome");
              }}
            >
              Main menu
            </button>
          </div>
        )}
        {m === "Character" && (
          <>
            <label>
              Name
              <input maxLength={18} value={s.name} onChange={change("name")} />
            </label>
            {choice("Character", ["Girl", "Boy"], s.gender, (gender) =>
              edit({ gender }),
            )}
            {choice("Hair style", ["Bob", "Short", "Bun"], s.style, (style) =>
              edit({ style }),
            )}
            {(["hair", "skin", "coat", "bag"] as const).map((k) => (
              <label key={k}>
                {k}
                <input type="color" value={s[k]} onChange={change(k)} />
              </label>
            ))}
            {choice(
              "Companion",
              [
                "Orange cat",
                "White cat",
                "Black cat",
                "Shiba Inu",
                "Golden retriever",
                "Small brown dog",
              ],
              s.pet,
              (pet) => edit({ pet }),
            )}
            <label>
              Pet name
              <input
                maxLength={18}
                value={s.buddy}
                onChange={change("buddy")}
              />
            </label>
            <button
              className="primary w-full"
              onClick={() => {
                if (newGame) begin(true);
                else {
                  if (atTitle) saveProfile();
                  back();
                }
              }}
            >
              {newGame ? "Set out" : "Done"}
              <ArrowRight />
            </button>
          </>
        )}
        {m === "Settings" && (
          <>
            {choice(
              "Graphics",
              ["Low", "Medium", "High"],
              s.quality,
              (quality) => edit({ quality }),
            )}
            {range("sensitivity", 0.3, 2)}
            {range("zoom", 2, 15, 0.5)}
            {toggle("invert", "Invert Y")}
            {toggle("mini", "Minimap")}
            {toggle("stats", "Performance panel")}
            <h3>Audio</h3>
            {range("master")}
            {range("music")}
            {range("ambient")}
            {range("effects")}
            <button
              onClick={() => {
                reset();
                if (state().menu === "Welcome") atTitle = true;
              }}
            >
              Reset save
            </button>
          </>
        )}
        {m === "Environment" && (
          <>
            {env}
            <div className="flex flex-wrap gap-1 my-3">
              {[
                "Sunrise",
                "Morning",
                "Afternoon",
                "Golden hour",
                "Sunset",
                "Night",
                "Midnight",
              ].map((v, i) => (
                <button
                  key={v}
                  onClick={() => edit({ hour: [6, 9, 14, 17, 18, 21, 0][i] })}
                >
                  {v}
                </button>
              ))}
            </div>
            {toggle("auto", "Automatic time")}
            {range("speed", 0.25, 8, 0.25)}
            {toggle("random", "Changing weather")}
          </>
        )}
        {m === "Controls" && (
          <p>
            WASD / Arrow keys · Jog
            <br />
            Shift · Run　 Space · Jump
            <br />
            Drag · Orbit　 C / Wheel · Zoom
            <br />E · Interact or stand　 P · Pet
            <br />F · Board or leave a vehicle
            <br />
            Cycle · W pedal, S brake, A/D steer, B bell
            <br />
            Balloon · Space rise, Shift descend, L return
            <br />J · Journal　 M · Map　 T · Time　 V · Photo
            <br />H · Hide interface　 Esc · Pause or back
          </p>
        )}
        {m === "Credits" && (
          <p>
            Komorebi
            <br />
            Original procedural scenery, characters and synthesized music.
            <br />
            Built with Three.js, React Three Fiber, Rapier and Lucide.
          </p>
        )}
        {m === "Map" && <Atlas />}
        {m === "Journal" && <QuestJournal />}
        {m === "Journal" &&
          (s.found.length ? (
            s.found.map((n) => (
              <p key={n}>
                <strong>{n}</strong>
                <br />
                {secrets.find((a) => a[2] === n)?.[3]}
              </p>
            ))
          ) : (
            <p>Quiet places you find will appear here.</p>
          ))}
        {m === "Photo" && (
          <>
            {env}
            <label>
              Field of view
              <input
                type="range"
                min={20}
                max={90}
                value={g.fov}
                onChange={(e) => (g.fov = +e.target.value)}
              />
            </label>
            {choice(
              "Pose",
              ["Idle", "Wave", "Sit", "Jump", "Pet"],
              g.pose,
              (v) => (g.pose = v),
            )}
            {choice(
              s.buddy,
              ["Idle", "Sit", "Sleep", "Pet"],
              g.petPose,
              (v) => (g.petPose = v),
            )}
            <p>Drag and WASD · Space / Shift up and down · H hide</p>
            <button className="primary" onClick={capture}>
              <Camera />
              Save PNG
            </button>
          </>
        )}
      </motion.section>
    </div>
  );
}
