import { createStore } from "zustand/vanilla";
import type { Campaign } from "./controller.ts";
import { has, npcs, type NPC } from "./ids.ts";
import { matches, type Condition } from "./model.ts";

type Response = {
  id: string;
  text: string;
  next?: string;
  when?: Condition;
  effect?: Parameters<Campaign["commitReply"]>[1];
};
type Node = {
  text: string;
  speaker?: NPC;
  next?: string;
  when?: Condition;
  otherwise?: string;
  responses?: Response[];
  canClose?: boolean;
};
export type Conversation = {
  id: string;
  npc: NPC;
  entry: string;
  when?: Condition;
  once?: boolean;
  priority?: number;
  nodes: Record<string, Node>;
};
type Page = {
  id: string;
  node: string;
  speaker: NPC | string;
  line: string;
  responses: Response[];
  canClose: boolean;
};
const valid = (id: string) => /^[a-zA-Z][\w-]{0,39}$/.test(id);
export function validateDialogue(d: Conversation) {
  if (!valid(d.id) || !has(npcs, d.npc) || !Object.hasOwn(d.nodes, d.entry))
    throw Error("Invalid dialogue entry");
  for (const [id, n] of Object.entries(d.nodes)) {
    const replies = n.responses ?? [];
    if (
      !valid(id) ||
      !n.text?.trim() ||
      (n.speaker && !has(npcs, n.speaker)) ||
      replies.length > 9 ||
      new Set(replies.map((r) => r.id)).size !== replies.length ||
      replies.some((r) => !valid(r.id) || !r.text.trim())
    )
      throw Error("Invalid dialogue node " + id);
    for (const ref of [n.next, n.otherwise, ...replies.map((r) => r.next)])
      if (ref !== undefined && !Object.hasOwn(d.nodes, ref))
        throw Error("Missing dialogue node " + ref);
    // Only failed conditions route automatically. Visible nodes always wait for input.
    const visited = new Set<string>();
    let cursor: string | undefined = id;
    while (cursor) {
      if (visited.has(cursor)) throw Error("Automatic dialogue cycle");
      visited.add(cursor);
      cursor = d.nodes[cursor].otherwise;
    }
  }
}
export function createDialogue(c: Campaign) {
  const registry = new Map<string, Conversation>();
  const view = createStore<Page | null>(() => null);
  let active: Conversation | undefined;
  let busy = false;
  const accepts = (condition?: Condition) =>
    !condition || matches(c.getCampaignState(), condition);
  function register(input: Conversation) {
    const d = structuredClone(input);
    validateDialogue(d);
    if (registry.has(d.id)) throw Error("Duplicate conversation");
    registry.set(d.id, d);
    return () => {
      if (registry.get(d.id) === d) {
        registry.delete(d.id);
        if (active === d) cancel(true);
      }
    };
  }
  function resolve(d: Conversation, key?: string): Page | null {
    while (key) {
      const node: Node = d.nodes[key];
      if (accepts(node.when)) {
        const facts = c.getCampaignState();
        const answered = facts.fired.includes("reply." + d.id + "." + key);
        const responses =
          node.responses?.filter((r) => {
            if (!accepts(r.when)) return false;
            if (!r.effect) return true;
            return (
              !answered &&
              (!r.effect.decision ||
                !Object.hasOwn(facts.decisions, r.effect.decision.key))
            );
          }) ?? [];
        return {
          id: d.id,
          node: key,
          speaker: node.speaker ?? d.npc,
          line: node.text,
          responses,
          canClose: node.canClose !== false,
        };
      }
      key = node.otherwise;
    }
    return null;
  }
  function start(speaker: string, line: string) {
    if (view.getState()) cancel(true);
    const npc = "npc." + speaker.toLowerCase();
    let page: Page | null = null;
    if (has(npcs, npc)) {
      c.recordNPCMeeting(npc);
      c.bus.emit("NPC_INTERACTED", npc);
      const p = c.getCampaignState();
      if (p.started)
        for (const d of [...registry.values()].sort(
          (a, b) => (b.priority ?? 0) - (a.priority ?? 0),
        )) {
          if (
            d.npc !== npc ||
            !accepts(d.when) ||
            (d.once && p.fired.includes("dialogue." + d.id))
          )
            continue;
          page = resolve(d, d.entry);
          if (page) {
            active = d;
            break;
          }
        }
    }
    page ??= {
      id: "ambient." + speaker,
      node: "line",
      speaker,
      line,
      responses: [],
      canClose: true,
    };
    view.setState(page, true);
    c.bus.emit("DIALOGUE_STARTED", page.id);
  }
  function cancel(force = false) {
    const page = view.getState();
    if (!page || (!force && !page.canClose)) return false;
    active = undefined;
    view.setState(null, true);
    c.bus.emit("DIALOGUE_CANCELLED", page.id);
    return true;
  }
  function advance(page: Page, index?: number) {
    if (busy || page !== view.getState()) return false;
    const d = active,
      reply = index === undefined ? undefined : page.responses[index];
    if (
      (index !== undefined && !reply) ||
      (page.responses.length && !reply) ||
      !accepts(reply?.when)
    )
      return false;
    busy = true;
    try {
      if (d && reply) {
        if (
          reply.effect &&
          !c.commitReply("reply." + d.id + "." + page.node, reply.effect)
        )
          return false;
        c.bus.emit("DIALOGUE_CHOICE_SELECTED", {
          speaker: has(npcs, page.speaker) ? page.speaker : d.npc,
          option: reply.id,
        });
      }
      if (view.getState() !== page) return false;
      const next =
        d && resolve(d, reply ? reply.next : d.nodes[page.node].next);
      if (next) view.setState(next, true);
      else {
        active = undefined;
        view.setState(null, true);
        if (!d || !d.once || c.finishDialogue(d.id))
          c.bus.emit("DIALOGUE_COMPLETED", page.id);
      }
      return true;
    } finally {
      busy = false;
    }
  }
  return {
    // Timed lines share the node resolver without emitting exploration events.
    present(
      npc:
        | NPC
        | "Announcement"
        | "Zephi"
        | "Keeper"
        | "Eira"
        | "327"
        | "Nemu"
        | "Kiro"
        | "System"
        | "Mizu"
        | "Luma"
        | "Recording",
      text: string,
    ) {
      if (
        npc === "Zephi" ||
        npc === "327" ||
        npc === "Keeper" ||
        npc === "Eira" ||
        npc === "Nemu" ||
        npc === "Kiro" ||
        npc === "System" ||
        npc === "Mizu" ||
        npc === "Luma" ||
        npc === "Recording" ||
        npc === "Announcement"
      )
        return {
          id: "cinema",
          node: "pa",
          speaker: npc,
          line: text,
          responses: [],
          canClose: false,
        };
      const page = resolve(
        {
          id: "cinema",
          npc,
          entry: "line",
          nodes: { line: { text, canClose: false } },
        },
        "line",
      );
      return page;
    },
    register,
    start,
    advance,
    cancel,
    current: view.getState,
    subscribe: view.subscribe,
  };
}
