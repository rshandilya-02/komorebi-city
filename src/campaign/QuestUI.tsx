import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, Compass, BookOpen } from "lucide-react";
import { campaign as c } from "./controller";
import { goals, type Definition } from "./quests";
import { g, p, useGame } from "../state";
import { modes } from "./modes";
import { memories as visits, titles } from "./heart";
import { memoryClasses } from "./model";
import { endings } from "./ids";
import "./quests.css";

const progress = () => c.getCampaignState();
function useProgress() {
  return useSyncExternalStore(c.subscribe, progress);
}
export function QuestHUD() {
  const s = useProgress(),
    mini = useGame((v) => v.s.mini),
    menu = useGame((v) => v.menu),
    hidden = useGame((v) => v.hide);
  const [done, setDone] = useState<string>(),
    [, refresh] = useState(0);
  const d = s.book.tracked && c.definition(s.book.tracked);
  useEffect(
    () => c.bus.on("QUEST_COMPLETED", (q) => setDone(c.definition(q)?.title)),
    [],
  );
  useEffect(() => {
    if (!done || menu) return;
    const timer = setTimeout(() => setDone(undefined), 2600);
    return () => clearTimeout(timer);
  }, [done, menu]);
  useEffect(() => {
    if (
      (!d && !s.completed.includes("PQ01")) ||
      menu ||
      hidden ||
      (s.flags.includes("firstNightReady") && !d)
    )
      return;
    const timer = setInterval(() => refresh((v) => v + 1), 350);
    return () => clearInterval(timer);
  }, [d, menu, hidden, s.completed, s.flags]);
  const evening =
    s.completed.includes("PQ01") && !s.flags.includes("resetSeen");
  if (
    evening &&
    !d &&
    !done &&
    !menu &&
    !hidden &&
    !modes().includes("CINEMATIC")
  )
    return (
      <aside className={"quest-hud" + (mini ? " beside-map" : "")}>
        <div className="quest-caption">Optional evening</div>
        {g.room === "Home"
          ? "Rest by your bed when you're ready."
          : "Return home when you're ready."}
      </aside>
    );
  if (menu || hidden || (!d && !done) || modes().includes("CINEMATIC"))
    return null;
  const list = d ? goals(s, d) : [];
  const pending = list.filter((a) => a.ready && !a.done && !a.optional);
  const next = pending[0];
  const destination = next?.destination;
  const distance =
    destination && !g.room
      ? Math.round(Math.hypot(p.x - destination[0], p.z - destination[1]))
      : null;
  return (
    <aside
      className={
        "quest-hud" + (mini ? " beside-map" : "") + (done ? " earned" : "")
      }
      aria-live="polite"
      key={done ?? next?.id}
    >
      <div className="quest-caption">
        {done ? <Check size={15} /> : <Compass size={15} />}{" "}
        {done ? "Quest completed" : "Current quest"}
        <kbd>J</kbd>
      </div>
      <strong>{done || (d && d.title)}</strong>
      {!done && next && (
        <>
          <div className="quest-step">
            {next.text}{" "}
            {next.total > 1 && (
              <b>
                {next.count}/{next.total}
              </b>
            )}
            {distance !== null && <b>{distance} m</b>}
          </div>
          {pending.length > 1 && (
            <div className="quest-step secondary">
              {pending[1].text}{" "}
              {pending[1].total > 1 && (
                <b>
                  {pending[1].count}/{pending[1].total}
                </b>
              )}
            </div>
          )}
          <div className="quest-rail">
            {list
              .filter((a) => !a.optional)
              .map((a) => (
                <span key={a.id}>
                  <i style={{ width: (100 * a.count) / a.total + "%" }} />
                </span>
              ))}
          </div>
        </>
      )}
    </aside>
  );
}
export function journalKey(e: KeyboardEvent) {
  const buttons = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-quest-journal] button"),
  );
  const i = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (!buttons.length) return false;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
    e.preventDefault();
    const step = e.code === "ArrowUp" || e.code === "ArrowLeft" ? -1 : 1;
    buttons[i < 0 ? 0 : (i + step + buttons.length) % buttons.length].focus();
    return true;
  }
  return false;
}
export function QuestJournal() {
  const s = useProgress(),
    root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    root.current?.querySelector("button")?.focus();
  }, []);
  function card(d: Definition, active: boolean) {
    const tracked = s.book.tracked === d.id;
    const list = goals(s, d);
    return (
      <div key={d.id} className="quest-card">
        <strong>{d.title}</strong>
        <div>{d.description}</div>
        {list
          .filter((a) => a.ready || a.done)
          .map((a) => (
            <div className="quest-row" key={a.id}>
              {a.done ? "✓" : "○"} {a.text}
              {a.optional ? " · Optional" : ""} {a.count}/{a.total}
            </div>
          ))}
        {active && (
          <button
            aria-pressed={tracked}
            onClick={() => c.trackQuest(tracked ? null : d.id)}
          >
            <Compass />
            {tracked ? "Untrack" : "Track"}
          </button>
        )}
      </div>
    );
  }
  const active = s.active
    .map((q) => c.definition(q))
    .filter((d): d is Definition => !!d);
  const completed = s.completed
    .map((q) => c.definition(q))
    .filter((d): d is Definition => !!d);
  return (
    <div ref={root} data-quest-journal>
      <h3>
        <BookOpen size={17} /> Active quests
      </h3>
      {active.length ? active.map((d) => card(d, true)) : "No active quests"}
      {s.clues.includes("heartDoor") && (
        <div className="quest-card">
          <strong>
            September {s.day} · New memories {s.created.length}/5
          </strong>
          <div>
            Make five, including{" "}
            {memoryClasses.map((ids, i) => (
              <span key={i}>
                {s.created.some((q) => ids.includes(q)) ? "✓" : "○"}{" "}
                {["Create", "Witness", "Tend"][i]}{" "}
              </span>
            ))}
            <br />
            Seven bonds {s.guardians.length}/7 ·{" "}
            {s.puzzles.includes("P36")
              ? "Machine ready"
              : "Stabilize the machine"}
          </div>
          {visits.map(([q, label]) => (
            <div key={q}>
              {s.created.includes(q) ? "✓" : "○"} {label}
            </div>
          ))}
          {endings.map(
            (k, i) =>
              s.clues.includes(("outcome" + k) as (typeof s.clues)[number]) && (
                <div key={k}>✦ {titles[i]}</div>
              ),
          )}
          {s.ending && <div>Return to the fountain to replay a decision.</div>}
          {s.ending === "D" && (
            <div>
              {s.completed.includes("SQ07") ? "✓" : "○"} The Promise · Meet Suzu
              on the pier
            </div>
          )}
        </div>
      )}
      <h3>Completed quests</h3>
      {completed.length
        ? completed.map((d) => card(d, false))
        : "No completed quests"}
      <h3>Clues</h3>
      {s.clues.length
        ? s.clues.map((k) => (
            <div key={k}>
              {k === "cherryPath"
                ? "Cherry path · Follow the lane southwest toward the beach."
                : k.replace(/([A-Z])/g, " $1")}
            </div>
          ))
        : "No clues yet"}
      {s.clues.includes("backAtEast") && (
        <>
          <h3>New memories with Yuna</h3>
          {(
            [
              ["dawnTogether", "Sunrise · East Station"],
              ["kaisSong", "A melody · Kai at the bridge"],
              ["waterWish", "A wish · west of the fountain"],
              ["petJoy", "A new game · east of the fountain"],
            ] as const
          ).map(([id, title]) => (
            <div key={id}>
              {s.memories.includes(id) ? "✓ " : "○ "}
              {title}
            </div>
          ))}
        </>
      )}
      <h3>Quiet places</h3>
    </div>
  );
}
