import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronRight, Leaf, X } from "lucide-react";
import { dialogue } from "./game";
import "./dialogue.css";
type Page = NonNullable<ReturnType<typeof dialogue.current>>;
export function dialogueKey(e: KeyboardEvent) {
  const k = e.code;
  if (k === "Escape") {
    e.preventDefault();
    dialogue.cancel();
    return;
  }
  if (/^Digit[1-9]$|^Numpad[1-9]$/.test(k)) {
    e.preventDefault();
    document.getElementById("reply-" + k.slice(-1))?.click();
  } else if (["KeyE", "Enter", "Space", "NumpadEnter"].includes(k)) {
    e.preventDefault();
    const focus = document.activeElement;
    if (
      k !== "KeyE" &&
      focus instanceof HTMLButtonElement &&
      focus.closest(".conversation")
    )
      focus.click();
    else document.getElementById("advance")?.click();
  }
}
export function Line({ page, timed = false }: { page: Page; timed?: boolean }) {
  const [i, type] = useState(timed ? page.line.length : 0);
  const { line, canClose, speaker, responses } = page;
  const shown = i >= line.length;
  useEffect(() => {
    if (shown) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      type(line.length);
      return;
    }
    const timer = setInterval(
      () => type((n) => Math.min(n + 1, line.length)),
      26,
    );
    return () => clearInterval(timer);
  }, [line, shown]);
  useEffect(() => {
    if (shown && responses.length)
      document.getElementById("reply-1")?.focus({ preventScroll: true });
  }, [shown, responses]);
  const name = speaker.startsWith("npc.")
    ? speaker[4].toUpperCase() + speaker.slice(5)
    : speaker;
  return (
    <article className="conversation" role="dialog" aria-label={name}>
      <strong>
        <Leaf size={17} />
        {name}
      </strong>
      {canClose && (
        <button
          className="close"
          aria-label="Close dialogue"
          onClick={() => dialogue.cancel()}
        >
          <X />
        </button>
      )}
      <p aria-label={line}>
        <span aria-hidden="true">
          {line.slice(0, i)}
          <span style={{ visibility: "hidden" }}>{line.slice(i)}</span>
        </span>
      </p>
      {timed ? null : shown && responses.length ? (
        <div className="answers">
          {responses.map((r, index) => (
            <button
              key={r.id}
              id={"reply-" + (index + 1)}
              onClick={() => dialogue.advance(page, index)}
            >
              <kbd>{index + 1}</kbd>
              {r.text}
            </button>
          ))}
        </div>
      ) : (
        <button
          id="advance"
          onClick={() => (shown ? dialogue.advance(page) : type(line.length))}
        >
          <kbd>E</kbd>
          {shown ? "Continue" : "Reveal"}
          <ChevronRight size={17} />
        </button>
      )}
    </article>
  );
}
export function DialoguePanel() {
  const page = useSyncExternalStore(dialogue.subscribe, dialogue.current);
  return page ? <Line key={page.id + "." + page.node} page={page} /> : null;
}
