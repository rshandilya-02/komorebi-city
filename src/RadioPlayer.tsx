import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
  Radio,
  RadioTower,
} from "lucide-react";
import { useGame } from "./state";
import { radioContext } from "./sound";
import {
  active,
  pauseRadio,
  radioPrefs,
  radioState,
  startRadio,
  subscribeRadio,
  tune,
} from "./radio";
import { stations, streamURL } from "./stations";
import "./radio.css";
import { Directory } from "./Listening";
import { useScreening } from "./campaign/cinema";

export function RadioPlayer() {
  const screening = useScreening();
  const r = useSyncExternalStore(subscribeRadio, radioState);
  const menu = useGame((a) => a.menu),
    hide = useGame((a) => a.hide),
    ready = useGame((a) => a.ready),
    stats = useGame((a) => a.s.stats);
  const [draft, setDraft] = useState(r.url),
    [editing, setEditing] = useState(false);
  useEffect(() => () => pauseRadio(), []);
  useEffect(() => {
    if (menu === "Welcome") pauseRadio();
    if (menu) setEditing(false);
  }, [menu]);
  if (menu || hide || !ready || screening) return null;
  const live = r.id === "live",
    station = stations.find((s) => s.id === r.id);
  const source = streamURL(live ? r.url : station?.stream);
  const title = station?.name ?? "Live radio",
    track = station ?? stations[4];
  const list = stations.map((s) => s.id).concat(r.url ? ["live"] : []);
  const select = (id: string) => tune(id, radioContext());
  const change = (dir: number) =>
    select(list[(list.indexOf(r.id) + dir + list.length) % list.length]);
  const playing = active(),
    playLabel = playing ? "Pause radio" : "Play radio";
  const subtitle = r.fallback
    ? "Offline · Local mix"
    : r.status === "Playing"
      ? source
        ? "Live stream"
        : track.title
      : r.status === "Paused"
        ? (station?.mood ?? "HTTPS stream")
        : r.status;
  return (
    <section
      onMouseUp={(e) => {
        if (e.target instanceof Element) e.target.closest("button")?.blur();
      }}
      aria-label="Komorebi radio"
      className={
        "radio-player" +
        (r.expanded ? " open" : "") +
        (stats ? " stats-on" : "")
      }
      onWheel={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        if (
          (e.target instanceof HTMLInputElement &&
            (["url", "search"].includes(e.target.type) ||
              e.code.startsWith("Arrow"))) ||
          e.target instanceof HTMLSelectElement ||
          ["Space", "Enter"].includes(e.code)
        )
          e.stopPropagation();
        if (e.code === "Escape" && r.expanded) {
          e.stopPropagation();
          radioPrefs({ expanded: false });
        }
      }}
    >
      <div className="radio-row">
        <button
          title={playLabel}
          aria-label={playLabel}
          className="radio-play"
          onClick={() => (playing ? pauseRadio() : startRadio(radioContext()))}
        >
          {playing ? <Pause /> : <Play />}
        </button>
        <button
          className="radio-info"
          aria-label={r.expanded ? "Collapse radio" : "Expand radio"}
          aria-expanded={r.expanded}
          onClick={() => radioPrefs({ expanded: !r.expanded })}
        >
          <span>
            <strong>{title}</strong>
            <small aria-live="polite">{subtitle}</small>
          </span>
          {r.status === "Playing" && !r.muted && r.volume > 0 ? (
            <i aria-hidden="true">
              <b />
              <b />
              <b />
              <b />
            </i>
          ) : (
            <Radio />
          )}
          {r.expanded ? <ChevronUp /> : <ChevronDown />}
        </button>
      </div>
      {r.expanded && (
        <>
          <div className="radio-row radio-tune">
            <button aria-label="Previous station" onClick={() => change(-1)}>
              <SkipBack />
            </button>
            <select
              aria-label="Station"
              value={r.id}
              onChange={(e) => {
                select(e.target.value);
                e.target.blur();
              }}
            >
              {stations.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
              {r.url && <option value="live">Live radio</option>}
            </select>
            <button aria-label="Next station" onClick={() => change(1)}>
              <SkipForward />
            </button>
          </div>
          <div className="radio-credit">
            {source && !r.fallback
              ? new URL(source).hostname
              : track.title + " · " + track.artist}
          </div>
          <div className="radio-row">
            <button
              aria-label={r.muted ? "Unmute radio" : "Mute radio"}
              onClick={() => radioPrefs({ muted: !r.muted })}
            >
              {r.muted ? <VolumeX /> : <Volume2 />}
            </button>
            <input
              type="range"
              aria-label="Radio volume"
              min="0"
              max="100"
              value={Math.round(r.volume * 100)}
              onChange={(e) =>
                radioPrefs({
                  volume: Number(e.target.value) / 100,
                  muted: false,
                })
              }
              onPointerUp={(e) => e.currentTarget.blur()}
            />
            <output>{Math.round(r.volume * 100)}%</output>
          </div>
          <Directory
            choose={(url) => {
              setDraft(url);
              tune("live", radioContext(), url);
            }}
          />
          <button
            className="radio-source"
            aria-expanded={editing}
            onClick={() => setEditing(!editing)}
          >
            <RadioTower />{" "}
            {editing ? "Close stream settings" : "Tune an HTTPS stream"}
          </button>
          {editing && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const url = streamURL(draft);
                if (!url) return;
                tune("live", radioContext(), url);
                setEditing(false);
              }}
            >
              <input
                type="url"
                aria-label="Direct HTTPS audio URL"
                placeholder="Direct HTTPS audio URL"
                required
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
              />
              <button disabled={!streamURL(draft)}>Tune</button>
              <small>Use a public audio link. Saved on this device.</small>
              {r.url && (
                <button
                  type="button"
                  onClick={() => {
                    if (live) tune(stations[0].id, radioContext(), "");
                    else radioPrefs({ url: "" });
                    setDraft("");
                  }}
                >
                  Forget stream
                </button>
              )}
            </form>
          )}
        </>
      )}
    </section>
  );
}
