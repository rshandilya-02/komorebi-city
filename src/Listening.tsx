import { useState, useLayoutEffect, useRef } from "react";
import { streamURL } from "./stations";
export function Directory({ choose }: { choose: (link: string) => void }) {
  const [query, setQuery] = useState(""),
    [results, setResults] = useState<{ name: string; url: string }[]>([]),
    [message, setMessage] = useState("");
  const current = useRef<AbortController | null>(null);
  useLayoutEffect(() => () => current.current?.abort(), []);
  async function search() {
    current.current?.abort();
    const request = (current.current = new AbortController());
    const timeout = setTimeout(() => request.abort(), 9000);
    setMessage("Finding stations…");
    setResults([]);
    try {
      const params = new URLSearchParams({
        name: query.trim(),
        order: "clickcount",
        reverse: "true",
        limit: "35",
        hidebroken: "true",
      });
      const response = await fetch(
        "https://all.api.radio-browser.info/json/stations/search?" + params,
        { signal: request.signal },
      );
      if (!response.ok) throw Error();
      const list = (
        (await response.json()) as {
          name: string;
          url_resolved: string;
          hls: number;
        }[]
      )
        .filter(
          (s) =>
            !s.hls && typeof s.name === "string" && streamURL(s.url_resolved),
        )
        .slice(0, 6)
        .map((s) => ({ name: s.name, url: s.url_resolved }));
      if (current.current === request) {
        setResults(list);
        setMessage(list.length ? "" : "No compatible HTTPS stations found.");
      }
    } catch {
      if (current.current === request)
        setMessage("Directory unavailable. Try a direct stream or local mix.");
    } finally {
      clearTimeout(timeout);
    }
  }
  return (
    <details className="fm-directory">
      <summary>Search Radio Browser</summary>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void search();
        }}
      >
        <input
          type="search"
          aria-label="FM station name"
          placeholder="Station name"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button disabled={!query.trim()}>Search</button>
      </form>
      <div role="status">{message}</div>
      {results.map(({ name, url }, i) => (
        <button key={i} onClick={() => choose(url)}>
          {name}
        </button>
      ))}
    </details>
  );
}
