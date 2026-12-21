import * as T from "three";
import { g, p, state } from "../state";
import { campaign as c } from "./controller";
import { fx } from "../sound";
import { guide } from "./guide";
import { restricted } from "./modes";
type Hint = "clockPause" | "petLight" | "ridgeLight";
const origin = new T.Vector3();
let yaw = 0;
let active: Hint | undefined,
  end = 0,
  next = 0;
export function previewHint(id: Hint) {
  origin.copy(p);
  yaw = g.yaw;
  active = id;
  end = g.t + (id === "clockPause" ? 2.7 : 4);
  next = end + 0.8;
  if (id === "clockPause") fx(940);
}
export const heldClock = () => active === "clockPause";
export const noticing = () => active === "petLight";
export function hints(root: T.Group) {
  const glimmer = new T.Mesh(
    new T.IcosahedronGeometry(1, 1),
    new T.MeshBasicMaterial({
      color: "#9bedff",
      transparent: true,
      depthWrite: false,
    }),
  );
  root.add(glimmer);
  glimmer.visible = false;
  const reset = () => {
    active = undefined;
    next = 0;
    glimmer.visible = false;
  };
  const off = c.bus.on("CAMPAIGN_LOADED", reset),
    clear = c.bus.on("CAMPAIGN_RESET", reset);
  return {
    dispose() {
      off();
      clear();
      reset();
      glimmer.geometry.dispose();
      glimmer.material.dispose();
    },
    update() {
      if (guide.active || state().menu || g.room || g.ride || restricted()) {
        active = undefined;
        glimmer.visible = false;
        return;
      }
      if (g.t >= end) active = undefined;
      if (g.t >= next) {
        next = g.t + 0.28;
        if (c.getCampaignState().completed.includes("MQ01")) {
          const near = Math.hypot(p.x - 5, p.z + 19);
          const id =
            near < 21 &&
            near > 4 &&
            (p.x - 5) * Math.sin(g.yaw) + (p.z + 19) * Math.cos(g.yaw) >
              near * 0.82
              ? "clockPause"
              : Math.hypot(p.x + 86, p.z - 118) < 10
                ? "petLight"
                : Math.hypot(p.x + 189, p.z - 106) < 13
                  ? "ridgeLight"
                  : undefined;
          if (id && c.mark("events", id)) {
            c.bus.emit("SUPERNATURAL_EVENT_TRIGGERED", id);
            previewHint(id);
          }
        }
      }
      glimmer.visible = active === "petLight" || active === "ridgeLight";
      if (!glimmer.visible) return;
      const u = 1 - (end - g.t) / 4;
      glimmer.material.opacity = 0.69 * Math.sin(Math.PI * u);
      if (active === "petLight") {
        glimmer.scale.setScalar(0.082);
        glimmer.position.set(
          origin.x + 2,
          origin.y + 0.75 + 0.23 * Math.sin(u * 5),
          origin.z - 1.7,
        );
      } else {
        const x = Math.sin(yaw),
          z = Math.cos(yaw);
        glimmer.position.set(
          origin.x - 104 * x + (u - 0.5) * 31 * z,
          origin.y + 27 - 31 * u,
          origin.z - 104 * z - (u - 0.5) * 31 * x,
        );
        glimmer.scale.set(3.25, 0.6, 1.3);
      }
    },
  };
}
