import * as T from "three";
import { campaign as c } from "./campaign/controller";
import { dialogue } from "./campaign/game";
import { cinema } from "./campaign/cinema";
import { guide, resetRoute } from "./campaign/guide";
import {
  beginNight,
  dawn,
  installNight,
  nightEvent,
  nightHome,
  nightMinute,
  ready,
  reveal,
  whiteout,
} from "./campaign/night";
import type { Frame } from "./campaign/timeline";
import { human } from "./actors";
import { defaults, g, p, state, talk, toast } from "./state";
import { enter, leave } from "./rooms";
import { save } from "./saves";
import { mixScene, nightChime } from "./sound";
import { celestial } from "./whale";

export function nightScene(root: T.Group) {
  let whale: ReturnType<typeof celestial> | undefined,
    previousWay: number[] | null = null;
  const girl = human(root, {
    ...defaults,
    style: "Bob",
    gender: "Girl",
    hair: "#181935",
    coat: "#aedfff",
    bag: "#e5ecff",
  });
  girl.pack.visible = false;
  girl.root.visible = false;
  girl.root.position.set(4.78, 0, -7.14);
  girl.root.rotation.y = -0.54;
  const pin = new T.Mesh(
    new T.OctahedronGeometry(0.069),
    new T.MeshBasicMaterial({ color: "#9dffff" }),
  );
  pin.scale.y = 1.6;
  pin.position.set(-0.21, 0.11, 0.287);
  girl.head.add(pin);
  const light = new T.PointLight("#9fe7ff", 3, 5);
  light.position.set(4.4, 2, -6);
  root.add(light);
  light.visible = false;
  const dots = new T.BufferGeometry(),
    arr = new Float32Array(96 * 3);
  dots.setAttribute("position", new T.BufferAttribute(arr, 3));
  const dust = new T.Points(
    dots,
    new T.PointsMaterial({
      size: 0.045,
      color: "#99efff",
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  dust.frustumCulled = false;
  dust.visible = false;
  root.add(dust);
  const title = document.createElement("div");
  title.id = "dawn";
  document.body.append(title);
  function clear() {
    if (guide.active) g.way = previousWay;
    Object.assign(guide, {
      dawn: false,
      active: false,
      girl: false,
      frozen: false,
      shade: 1,
      time: 0,
      clock: "",
    });
    resetRoute();
    mixScene(1);
    whale?.dispose();
    whale = undefined;
    girl.root.visible = light.visible = dust.visible = false;
  }
  function start() {
    if (guide.active || !ready(c.getCampaignState())) return false;
    save();
    if (!beginNight(c)) return false;
    previousWay = g.way;
    guide.active = true;
    resetRoute();
    return true;
  }
  function finish() {
    if (!dawn(c)) return;
    clear();
    p.set(nightHome.x, 0, nightHome.z);
    g.face = Math.PI;
    g.yaw = 0;
    g.pitch = 0.17;
    g.vy = 0;
    g.timer = 0;
    g.way = null;
    enter("Home");
    p.set(597.55, 0, 1.72);
    g.face = 1.5;
    g.pitch = 0.34;
    guide.dawn = true;
    save();
    title.innerHTML =
      "<span>September 17 &nbsp; · &nbsp; 7:00 AM</span><b>KOMOREBI</b><em>The Town That Dreamed of Tomorrow</em>";
    title.getAnimations().forEach((a) => a.cancel());
    title.animate(
      [
        { opacity: 1, background: "#fff", color: "transparent" },
        {
          offset: 0.2,
          opacity: 1,
          background: "#101328",
          color: "transparent",
        },
        { offset: 0.42, opacity: 1, background: "#171a32bb", color: "#fffae6" },
        { offset: 0.8, opacity: 1, background: "#171a3244", color: "#fffae6" },
        { opacity: 0 },
      ],
      { duration: 5800 },
    );
  }
  function completed(id: string) {
    if (!guide.active) return;
    if (id === "S02") {
      guide.girl = true;
      resetRoute();
      p.set(4, 0, -6);
      g.face = 2.51;
      g.yaw = -1.42;
      g.pitch = 0.11;
      talk("Yuna", "You can see it too...");
    } else if (id === "S02b") queueMicrotask(finish);
  }
  function endTalk(id: string) {
    if (id === "ambient.Evening" && g.room === "Home") start();
    if (id === "firstYuna" && guide.active) {
      nightChime();
      cinema.play("S02b");
    }
  }
  const off = [
    installNight(c, dialogue),
    cinema.register(reveal),
    cinema.register(whiteout),
    c.bus.on("DIALOGUE_COMPLETED", endTalk),
    c.bus.on("DIALOGUE_CANCELLED", endTalk),
    c.bus.on("CINEMATIC_COMPLETED", completed),
    c.bus.on("CINEMATIC_SKIPPED", completed),
    c.bus.on("CAMPAIGN_RESET", clear),
    c.bus.on("CAMPAIGN_LOADED", clear),
  ];
  if (import.meta.env.DEV)
    off.push(
      c.bus.on("NIGHT_PREVIEW", (mode) => {
        if (!new URLSearchParams(location.search).has("campaignTest")) return;
        if (mode === "stop") {
          location.reload();
          return;
        }
        if (!start()) return;
        guide.time = mode === "start" ? 0 : 7;
        if (mode === "start") {
          p.set(-24, 0, -10);
          enter("Home");
          p.set(597.6, 0, 2);
          return;
        }
        if (g.room) leave();
        p.set(-24, 0, -10);
        g.yaw = -1.57;
        if (mode === "guide") return;
        if (mode === "freeze") {
          p.set(0, 0, 7);
          g.yaw = 0;
          return;
        }
        p.set(4, 0, -6);
        c.advanceTime(1427);
        nightEvent(c, "lampReached");
        if (mode === "reset") {
          cinema.play("S02");
          cinema.skip();
          queueMicrotask(() => {
            dialogue.cancel(true);
            c.finishDialogue("firstYuna");
            c.bus.emit("DIALOGUE_COMPLETED", "firstYuna");
          });
        } else {
          cinema.play("S02");
          if (mode === "girl") cinema.skip();
        }
      }),
    );
  return {
    dispose() {
      off.forEach((f) => f());
      clear();
      title.remove();
      dots.dispose();
      dust.material.dispose();
      pin.geometry.dispose();
      pin.material.dispose();
    },
    update(dt: number, frame?: Frame) {
      if (guide.dawn) {
        if (
          g.room !== "Home" ||
          state().menu === "Environment" ||
          state().menu === "Welcome"
        )
          guide.dawn = false;
        else if (!frame) return { hour: 7, light: 1, freeze: {} };
      }
      if (!guide.active) return frame;
      if (state().menu === "Welcome") {
        clear();
        return frame;
      }
      if (!state().menu && !cinema.paused()) guide.time += dt;
      const t = guide.time,
        m = nightMinute(t);
      if (m > c.minute()) c.advanceTime(m);
      guide.clock = "11:" + String(m - 1380) + " PM";
      if (t >= 6 && !guide.frozen) {
        guide.frozen = true;
        toast("Your companion senses something.");
        g.way = guide.way;
      }
      const u = T.MathUtils.smoothstep(t, 0, 6);
      guide.shade =
        1 -
        0.53 * u +
        (frame?.scene === "S02b"
          ? 0.16 * Math.sin(5 * frame.time) * Math.exp(-frame.time)
          : 0);
      if (!frame) mixScene(1 - u, 1 - u);
      if (
        !state().menu &&
        !g.room &&
        !g.ride &&
        !g.vy &&
        !cinema.active() &&
        guide.frozen
      ) {
        if (guide.girl) {
          if (c.getCampaignState().fired.includes("dialogue.firstYuna"))
            cinema.play("S02b");
          else talk("Yuna", "You can see it too...");
        } else if (Math.hypot(p.x - 4, p.z + 6) < 2.4) {
          nightEvent(c, "lampReached");
          cinema.play("S02");
        }
      }
      if (frame?.scene === "S02" && frame.time > 6 && frame.time < 29.1) {
        if (!whale) {
          whale = celestial(state().s.quality === "Low");
          root.add(whale.root);
        }
        whale.update(frame.time);
      } else if (whale) {
        whale.dispose();
        whale = undefined;
      }
      girl.root.visible = light.visible =
        guide.girl || (frame?.scene === "S02" && frame.time >= 29.1);
      if (girl.root.visible) {
        const clock = dialogue.current()?.node === "clock";
        girl.move(t, 0, "", 0, clock ? -1.13 : 0.08);
        light.intensity = 3 + Math.sin(t * 2) * 0.4;
      }
      dust.visible = guide.frozen;
      if (dust.visible) {
        dust.position.copy(p);
        for (let i = 0; i < arr.length; i += 3) {
          const r = guide.girl && i < 54 ? 1 : 7;
          arr[i] = Math.sin(i * 17 + t * 0.1) * r;
          arr[i + 1] = (i * 0.391 + t * 0.21) % 4;
          arr[i + 2] = Math.cos(i * 43 + t * 0.07) * r;
        }
        dots.attributes.position.needsUpdate = true;
      }
      return (
        frame ?? {
          hour: state().s.hour + (1427 / 60 - state().s.hour) * u,
          light: 1 - u * 0.26,
          freeze: { npc: guide.frozen, environment: guide.frozen },
        }
      );
    },
  };
}
