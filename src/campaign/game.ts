import { guide } from "./guide.ts";
import { installDay, home, keyOwned } from "./day.ts";
import { river } from "../layout.ts";
import { toast } from "../state.ts";
import { g, p, state, useGame, menu } from "../state.ts";
import { campaign as c } from "./controller.ts";
import { buildings, secrets } from "./ids.ts";
import { blocked, clearModes, restrict } from "./modes.ts";
import { createDialogue } from "./dialogue.ts";
import { district } from "../layout.ts";
export const dialogue = createDialogue(c);

export const testSlot =
  import.meta.env.DEV &&
  new URLSearchParams(location.search).get("campaignTest") === "1";
export const events = c.bus;
export function petInteraction() {
  if (guide.active || state().menu || g.sit || g.ride || blocked("interact"))
    return false;
  g.timer = g.t + 2;
  g.action = "Pet";
  events.emit("PET_INTERACTED", state().s.buddy);
  return true;
}
export function observeDialogue() {
  let release: (() => void) | undefined;
  const uninstall = installDay(c, dialogue);
  const ready = events.on("DIALOGUE_COMPLETED", (id) => {
    if (id === "houseKey") {
      toast("House key received");
      g.way = home;
    }
  });
  const loaded = events.on("CAMPAIGN_LOADED", () => {
    const s = c.getCampaignState();
    if (keyOwned(s) && s.active.includes("MQ01") && !s.book.steps.MQ01?.enter)
      g.way = home;
  });
  const entered = events.on("PLAYER_ENTERED_BUILDING", (b) => {
    if (b === "house.home" && g.way === home) g.way = null;
  });
  const quiet = events.on("QUEST_COMPLETED", (q) => {
    if (q === "PQ01") toast("The town is quieting down.");
  });
  const stop = dialogue.subscribe((page) => {
    if (page) return;
    release?.();
    release = undefined;
    if (state().menu === "Talk") menu("");
  });
  const interrupt = () => {
    dialogue.cancel(true);
  };
  const reset = events.on("CAMPAIGN_RESET", interrupt),
    load = events.on("CAMPAIGN_LOADED", interrupt);
  const unsubscribe = useGame.subscribe((next, prev) => {
    if (prev.menu === next.menu) return;
    if (prev.menu === "Talk") interrupt();
    if (next.menu === "Talk") {
      release = restrict({
        dialogue: true,
        block: ["move", "interact", "vehicle"],
      });
      dialogue.start(next.speaker, next.line);
    }
  });
  return () => {
    uninstall();
    ready();
    quiet();
    loaded();
    entered();
    unsubscribe();
    interrupt();
    release?.();
    stop();
    reset();
    load();
  };
}
export function observeWorld() {
  let atSquare = false;
  let room = "",
    ride = "",
    zone = "",
    hour = -1;
  return () => {
    if (state().menu === "Welcome") {
      room = ride = zone = "";
      atSquare = false;
      hour = -1;
      return;
    }
    if (state().menu) return;
    const inside =
      !g.room &&
      !g.ride &&
      c.getCampaignState().started &&
      p.x * p.x + p.z * p.z < (atSquare ? 30.25 : 25);
    if (inside && !atSquare) {
      c.discoverLocation("square.fountain");
      events.emit("LOCATION_VISITED", "square.fountain");
    }
    atSquare = inside;
    if (!g.room && c.hasCompletedCinematic("S01")) {
      const facts = c.getCampaignState();
      if (
        keyOwned(facts) &&
        !facts.locations.includes("home.path") &&
        Math.hypot(p.x + 24, p.z + 11) < 5
      )
        c.discoverLocation("home.path");
      if (
        !facts.locations.includes("river.middle") &&
        Math.abs(p.x - river(p.z)) < 14
      )
        c.discoverLocation("river.middle");
      if (
        !facts.locations.includes("memory.cherry") &&
        Math.hypot(p.x + 86, p.z - 118) < 7
      )
        c.discoverLocation("memory.cherry");
    }
    if (g.room !== room) {
      const before = buildings[room as keyof typeof buildings],
        after = buildings[g.room as keyof typeof buildings];
      room = g.room;
      if (before) events.emit("PLAYER_EXITED_BUILDING", before);
      if (after) {
        events.emit("PLAYER_ENTERED_BUILDING", after);
        c.discoverLocation(after);
      }
    }
    if (g.ride !== ride) {
      const before = ride;
      ride = g.ride;
      if (before === "Bike" || before === "Balloon")
        events.emit("PLAYER_DISMOUNTED_VEHICLE", before);
      if (ride === "Bike" || ride === "Balloon")
        events.emit("PLAYER_MOUNTED_VEHICLE", ride);
    }
    const current = g.room || district(p.x, p.z);
    if (zone !== current) {
      const last = zone;
      zone = current;
      if (last) {
        events.emit("PLAYER_LEFT_ZONE", last);
        events.emit("PLAYER_ENTERED_ZONE", zone);
      }
    }
    const h = Math.floor(state().s.hour);
    if (h !== hour) {
      const before = hour;
      hour = h;
      if (before >= 0) events.emit("TIME_CHANGED", h);
    }
  };
}
export function discoverSecret(label: string, first = true) {
  const id = secrets[label as keyof typeof secrets];
  if (id) {
    c.discoverLocation(id);
    if (first) events.emit("SECRET_DISCOVERED", id);
    if (c.getCampaignState().started) events.emit("LOCATION_VISITED", id);
  }
}
export function disposeRuntime() {
  clearModes();
  c.clearOverrides();
}
