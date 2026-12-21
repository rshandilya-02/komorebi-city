// Original looping scores. Add an authorized direct HTTPS audio URL to a
// preset's stream field to prefer live playback, retaining its local score.
export type Station = {
  id: string;
  name: string;
  mood: string;
  title: string;
  artist: string;
  stream?: string;
  bpm: number;
  key: number;
  scale: number[];
  chords: number[];
  tune: number[];
  voice: "pad" | "reed" | "pluck" | "guitar" | "bell";
};
const major = [0, 2, 4, 5, 7, 9, 11],
  minor = [0, 2, 3, 5, 7, 8, 10];
export const stations: Station[] = [
  {
    id: "drive",
    name: "Midnight Drive",
    mood: "Dreamy cinematic pop",
    title: "After the Last Train",
    artist: "Komorebi Ensemble",
    bpm: 80,
    key: 57,
    scale: minor,
    chords: [0, 5, 2, 6, 3, 5, 0, 6],
    voice: "pad",
    tune: [
      9, -1, 8, 7, -1, 4, 2, -1, 5, -1, 7, -1, 4, -1, -1, -1, 4, 6, 8, -1, 9,
      -1, 11, 9, 8, -1, 6, 4, -1, 3, 2, -1,
    ],
  },
  {
    id: "sunset",
    name: "Sunset Romance",
    mood: "Hindi-inspired romance",
    title: "Saanjh",
    artist: "Komorebi Ensemble",
    bpm: 89,
    key: 55,
    scale: [0, 2, 4, 6, 7, 9, 11],
    chords: [0, 4, 1, 0, 5, 1, 4, 0],
    voice: "reed",
    tune: [
      4, -1, 5, 6, 7, -1, 9, 8, 7, -1, 6, 5, 4, -1, -1, 2, 3, 4, 5, -1, 7, 6, 5,
      4, 3, -1, 2, 1, 0, -1, -1, -1,
    ],
  },
  {
    id: "ocean",
    name: "Ocean Glow",
    mood: "Atmospheric indie pop",
    title: "Sea Glass",
    artist: "Komorebi Ensemble",
    bpm: 104,
    key: 58,
    scale: major,
    chords: [3, 0, 5, 4, 3, 2, 1, 4],
    voice: "pluck",
    tune: [
      7, -1, 9, 11, -1, 9, 7, -1, 4, -1, 2, -1, 4, 5, -1, 7, 9, 7, -1, 5, 2, 4,
      -1, 5, 6, -1, 8, 7, 6, 4, -1, -1,
    ],
  },
  {
    id: "rain",
    name: "Monsoon FM",
    mood: "Mellow acoustic",
    title: "Rain on Cedar",
    artist: "Komorebi Ensemble",
    bpm: 76,
    key: 53,
    scale: major,
    chords: [0, 2, 3, 4, 5, 3, 1, 0],
    voice: "guitar",
    tune: [
      7, -1, 4, -1, 5, 4, 2, -1, 6, -1, 4, -1, 2, -1, -1, -1, 5, -1, 7, 9, 8, 7,
      5, -1, 4, 2, -1, 1, 0, -1, -1, -1,
    ],
  },
  {
    id: "cloud",
    name: "Cloud Radio",
    mood: "Ambient instrumentals",
    title: "Slow Orbit",
    artist: "Komorebi Ensemble",
    bpm: 54,
    key: 60,
    scale: major,
    chords: [0, 3, 5, 2, 3, 0, 1, 4],
    voice: "bell",
    tune: [
      4, -1, -1, -1, 9, -1, -1, -1, -1, -1, 7, -1, 11, -1, -1, -1, 9, -1, -1,
      -1, 5, -1, -1, -1, 4, -1, -1, -1, -1, -1, -1, -1,
    ],
  },
];
export const radioKey = "komorebi.radio.v1";
export function streamURL(raw: unknown) {
  if (typeof raw !== "string") return "";
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href;
  } catch {}
  return "";
}
export function preferences(raw: string | null) {
  let v: Record<string, unknown> | undefined;
  try {
    v = JSON.parse(raw ?? "{}");
  } catch {}
  const url = streamURL(v?.url),
    id = v?.id;
  return {
    url,
    id:
      stations.some((s) => s.id === id) || (id === "live" && url)
        ? String(id)
        : stations[0].id,
    volume: Number.isFinite(v?.volume)
      ? Math.max(0, Math.min(1, Number(v?.volume)))
      : 0.58,
    muted: v?.muted === true,
    expanded: v?.expanded === true,
  };
}
export function ducked(
  master: number,
  music: number,
  volume: number,
  muted: boolean,
  story: boolean,
) {
  return muted ? 0 : Math.min(1, master * music * volume * (story ? 0.13 : 1));
}
