import { selectTarget, type Target, type Point } from "./campaign/spatial";
import { buildings } from "./campaign/ids";
import {
  advanceCinema,
  connectCinema,
  cinema,
  Screening,
} from "./campaign/cinema";
import { clocks } from "./campaign/timeline";
import { QuestHUD } from "./campaign/QuestUI";
import { UI, shortcuts } from "./ui";
import { read, bindPlayer, watchProgress } from "./saves";
import {
  observeWorld,
  observeDialogue,
  events,
  disposeRuntime,
  petInteraction,
} from "./campaign/game";
import { blocked } from "./campaign/modes";
import { lazy } from "react";
const Debug = import.meta.env.DEV
  ? lazy(() => import("./campaign/Debug"))
  : null;
import { fly } from "./photo";
import { RadioPlayer } from "./RadioPlayer";
import { sound, fx, listenForMusic } from "./sound";
import { atmosphere } from "./sky";
import { transport } from "./travel";
import { cast } from "./actors";
import { build, actions } from "./world";
import { joint } from "./art";
import { roomActions, furnish } from "./rooms";
import { people } from "./layout";
import { talk } from "./state";
import { createRoot } from "react-dom/client";
import { Sparkles } from "@react-three/drei/core/Sparkles.js";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Physics, useRapier } from "@react-three/rapier";
import { useEffect, Suspense, useRef } from "react";
import * as T from "three";
import {
  g,
  p,
  keys,
  state,
  set,
  edit,
  arrows,
  tapUntil,
  pressed,
} from "./state";
import { clamp, height, safe } from "./layout";
import { solids } from "./art";
let environmentTime = 0;
import { hints } from "./campaign/hints";
import { campaign } from "./campaign/controller";
import { nightScene } from "./night";
import { guide } from "./campaign/guide";
import { wind } from "./wind";
import { heartScene, below } from "./heart";
import { passengerScene, inCar } from "./passenger";
import { dreamScene } from "./dream";
import { archive } from "./campaign/dream";
import { clockScene, collapse } from "./clock";
import { tower, refuge } from "./campaign/clock";
import { upper } from "./campaign/wind";
import { lake } from "./lake";
import { deep } from "./campaign/lake";
import { shrine } from "./shrine";
import { train } from "./train";
function Runtime() {
  const gl = useThree((s) => s.gl);
  const { world, rapier } = useRapier();
  const root = useRef<T.Group>(null!);
  useEffect(() => {
    const group = root.current;
    solids.length = 0;
    actions.length = 0;
    const outdoors = joint(group),
      inside = joint(group),
      animate = build(outdoors);
    let room = "";
    const travel = transport(outdoors);
    const sun = new T.DirectionalLight("#ffedd0", 2.1),
      sky = new T.HemisphereLight("#fff8ef", "#edb7a6", 1.65);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1280, 1280);
    sun.shadow.radius = 2.6;
    sun.shadow.bias = -0.00024;
    Object.assign(sun.shadow.camera, {
      left: -22,
      right: 22,
      top: 22,
      bottom: -22,
      far: 110,
    });
    sun.shadow.normalBias = 0.022;
    group.add(sun, sun.target, sky);
    const lighting = atmosphere(group);
    const bodies = solids.map(([x, y, z, w, h, d]) =>
      world.createCollider(
        rapier.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setTranslation(x, y, z),
      ),
    );
    const shape = new rapier.Ball(0.34);
    let passable = (x: number, z: number) => true;
    const free = (x: number, z: number): boolean =>
      below() && x > 1150
        ? finale.free(x, z)
        : inCar() && x > 1050
          ? passenger.free(x, z)
          : g.room === archive && x > 950
            ? dream.free(x, z)
            : (g.room === tower || g.room === refuge) && x > 850
              ? clock.free(x, z)
              : g.room === upper && x > 750
                ? mountain.free(x, z)
                : g.room === deep && x > 650
                  ? waterTown.free(x, z)
                  : x > 500
                    ? Math.abs(x - 600) < 5.3 &&
                      Math.abs(z) < 4.8 &&
                      !(
                        !(
                          g.room === "Lighthouse" &&
                          campaign.getCampaignState().completed.includes("MQ04")
                        ) &&
                        x > 600.5 &&
                        x < 605.1 &&
                        Math.abs(z + 2) < 0.72
                      ) &&
                      !(
                        Math.abs(x - 598) < 0.9 &&
                        Math.abs(z - 0.62) < 0.34 &&
                        !g.sit
                      )
                    : safe(x, z) &&
                      passable(x, z) &&
                      !world.intersectionWithShape(
                        { x, y: height(x, z) + 0.43, z },
                        { x: 0, y: 0, z: 0, w: 1 },
                        shape,
                      );
    const actors = cast(group, free);
    const signs = hints(group);
    const vel = new T.Vector3(),
      offset = new T.Vector3(),
      focus = new T.Vector3();
    const unbind = bindPlayer(free, () => {
      vel.setScalar(0);
    });
    const unwatch = watchProgress(),
      untalk = observeDialogue(),
      observe = observeWorld();
    const ray = new rapier.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 1 });
    function clear(point: Point) {
      // Existing rooms are single, enclosed spaces without internal partition walls.
      if (g.room) return true;
      const dx = point.x - p.x,
        dy = point.y - p.y,
        dz = point.z - p.z;
      const distance = Math.hypot(dx, dy, dz);
      if (distance < 0.1) return true;
      ray.origin.x = p.x;
      ray.origin.z = p.z;
      ray.origin.y = p.y + 1.08;
      ray.dir.x = dx / distance;
      ray.dir.y = dy / distance;
      ray.dir.z = dz / distance;
      return !world.castRay(ray, distance - 0.08, true);
    }
    function bindActions(list: typeof actions, space: string): Target[] {
      return list.map(({ anchor, x, z, label, run }) => {
        const door = anchor.startsWith("enter:") ? anchor.slice(6) : undefined;
        const clue = anchor.startsWith("secret:") ? anchor.slice(7) : undefined;
        const host = anchor === "host";
        const kind =
          door || anchor === "exit"
            ? "door"
            : host
              ? "npc"
              : clue || anchor === "book"
                ? "clue"
                : "object";
        const scope = buildings[space as keyof typeof buildings] ?? "valley";
        const id =
          door ??
          clue ??
          (host
            ? "npc." + label.toLowerCase()
            : space
              ? scope + "." + anchor
              : anchor);
        return {
          id,
          kind,
          space,
          label,
          run,
          ...(anchor === "feather"
            ? {
                enabled: () =>
                  !campaign.getCampaignState().clues.includes("blueFeather"),
              }
            : {}),
          point: { x, y: height(x, z), z },
        };
      });
    }
    const outdoorsTargets = bindActions(actions, "");
    const grove = shrine(group, outdoorsTargets);
    passable = grove.free;
    const finale = heartScene(group, outdoorsTargets, grove.vision);
    const passenger = passengerScene(group, outdoorsTargets, grove.vision);
    const dream = dreamScene(group, grove.vision);
    const clock = clockScene(group, outdoorsTargets, grove.vision);
    const mountain = wind(group, outdoorsTargets, grove.vision, travel);
    const waterTown = lake(group, outdoorsTargets, grove.vision, gl);
    let indoorTargets: Target[] = [],
      bound = false,
      shown: Target | undefined;
    const companion: Target = {
      id: "pet",
      kind: "pet",
      label: "Pet",
      space: "",
      point: p,
      range: 4,
      run: petInteraction,
    };
    const petTargets = [companion];
    const pick = (targets: Target[]) =>
      !state().menu &&
      !blocked("interact") &&
      !g.sit &&
      !g.ride &&
      room === g.room
        ? selectTarget(targets, p, g.face, g.room, clear)
        : undefined;
    const refreshBed = events.on("QUEST_COMPLETED", (id) => {
      if (id === "PQ01" && room === "Home") {
        const bed = indoorTargets.find(
          (target) => target.id === "house.home.bed",
        );
        if (bed) bed.label = "Rest";
      }
    });
    const nearby = () =>
      guide.active
        ? room && guide.frozen
          ? pick(indoorTargets.filter((t) => t.kind === "door"))
          : undefined
        : pick(room ? indoorTargets : outdoorsTargets);
    let speakerPoint: Point | undefined;
    const lookOffset = new T.Vector3();
    g.pet = () => !!pick(petTargets) && petInteraction();
    function down(e: KeyboardEvent) {
      if (
        (e.target as HTMLElement)?.closest?.("[data-campaign-debug]") &&
        e.code === "Enter"
      )
        return;
      if (
        blocked("camera") &&
        ["KeyC", "KeyV"].includes(e.code) &&
        !state().menu
      )
        return;
      if (arrows[e.code] && (!state().menu || state().menu === "Photo")) {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLSelectElement
        )
          return;
        e.preventDefault();
      }
      if (e.repeat) {
        if (
          state().menu === "Talk" &&
          ["Enter", "Space", "NumpadEnter"].includes(e.code)
        )
          e.preventDefault();
        return;
      }
      if (
        guide.active &&
        !state().menu &&
        ["KeyB", "KeyF", "KeyL", "KeyP", "KeyV"].includes(e.code)
      )
        return;
      if (shortcuts(e)) return;
      if (e.code === "KeyQ" && !guide.active) {
        grove.toggle();
        return;
      }
      if (state().menu === "Photo") {
        if (!blocked("camera")) keys.add(e.code);
        return;
      }
      if (blocked("interact") && ["KeyP", "KeyE", "KeyF"].includes(e.code))
        return;
      if (blocked("vehicle") && ["KeyB", "KeyF", "KeyL"].includes(e.code))
        return;
      if (blocked("move") && /^(Key[WASD]|Arrow.*|Space|Shift.*)$/.test(e.code))
        return;
      const code = arrows[e.code] ?? e.code;
      if (!state().menu && !g.ride && !g.sit && /^Key[WASD]$/.test(code)) {
        // Let even a key press released between frames produce a short step.
        tapUntil.set(code, g.t + 0.07);
      }
      // A short tap can begin and end between two animation frames.
      if (
        e.code === "Space" &&
        !state().menu &&
        !g.ride &&
        !g.sit &&
        g.vy === 0 &&
        p.y <= height(p.x, p.z) + 0.01
      ) {
        e.preventDefault();
        g.vy = 6;
      }
      if (e.code === "KeyB" && g.ride === "Bike") fx(988);
      if (e.code === "KeyF") {
        if (g.ride) travel.toggle();
        else pick(travel.vehicles)?.run();
        return;
      }
      if (e.code === "KeyL" && !state().menu && mountain.exit()) return;
      if (e.code === "KeyL" && g.ride === "Balloon") g.land = true;
      if (
        !g.ride &&
        (e.code === "KeyE" ||
          (["KeyG", "KeyR", "KeyZ", "KeyY", "KeyX", "KeyU"].includes(e.code) &&
            !blocked("interact")))
      ) {
        if (
          e.code !== "KeyE" &&
          (!shown ||
            (!waterTown.powers.has(shown) &&
              !mountain.controls.has(shown) &&
              !clock.keys.has(shown) &&
              !finale.keys.has(shown) &&
              !passenger.keys.has(shown) &&
              !dream.keys.has(shown)))
        )
          return;
        if (g.sit) {
          g.sit = false;
          g.action = "";
          if (g.room) p.z += 0.72;
        } else if (shown && shown === nearby()) {
          const target = shown;
          if (finale.keys.has(target) && finale.keys.get(target) !== e.code)
            return;
          if (e.code === "KeyX" && passenger.cancel(target)) return;
          if (
            passenger.keys.has(target) &&
            passenger.keys.get(target) !== e.code
          )
            return;
          if (dream.keys.has(target) && dream.keys.get(target) !== e.code)
            return;
          if (clock.keys.has(target) && clock.keys.get(target) !== e.code)
            return;
          if (
            mountain.controls.has(target) &&
            mountain.controls.get(target) !== e.code
          )
            return;
          if (waterTown.powers.has(target) && e.code !== "KeyR") return;
          shown = undefined;
          speakerPoint = target.kind === "npc" ? target.point : undefined;
          target.run();
          events.emit("PLAYER_INTERACTED", target.id);
        }
      }
      if (e.code === "KeyP" && g.pet()) fx(477);
      keys.add(e.code);
    }
    function up(e: KeyboardEvent) {
      keys.delete(e.code);
    }
    function blur() {
      keys.clear();
      tapUntil.clear();
    }
    function mouse(e: PointerEvent) {
      if (
        blocked("camera") ||
        !e.buttons ||
        !(e.target instanceof HTMLCanvasElement) ||
        !["", "Photo"].includes(state().menu)
      )
        return;
      const s = state().s;
      g.yaw -= e.movementX * 0.005 * s.sensitivity;
      g.pitch = clamp(
        g.pitch + e.movementY * 0.004 * s.sensitivity * (s.invert ? -1 : 1),
        0.04,
        1.38,
      );
    }
    function wheel(e: WheelEvent) {
      if (
        state().menu ||
        blocked("camera") ||
        (e.target as HTMLElement)?.closest?.("[data-campaign-debug]")
      )
        return;
      edit({ zoom: clamp(state().s.zoom + Math.sign(e.deltaY), 2, 15) });
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("pointermove", mouse);
    window.addEventListener("wheel", wheel);
    set({ ready: true, menu: "Welcome", s: read()?.s ?? state().s });
    const disconnect = connectCinema();
    const stopMusicEvents = listenForMusic(events);
    const midnight = nightScene(group);
    let ride: ReturnType<typeof train> | undefined;
    const advanceClocks = clocks(g.t);
    environmentTime = g.t;
    tick.current = (camera, dt) => {
      const t = Math.min(dt, 0.08);
      if (
        !Number.isFinite(p.x + p.y + p.z) ||
        p.y < -8 ||
        (!g.room && (Math.abs(p.x) > 220 || Math.abs(p.z) > 220))
      ) {
        p.set(0, 0, 10);
        g.ride = "";
        g.vy = 0;
        g.sit = false;
        g.room = "";
      }
      const frame = advanceCinema(Math.min(dt, 0.25));
      if (
        frame &&
        (frame.scene === "S01" ||
          frame.scene === "trainPreview" ||
          frame.scene === "endA")
      ) {
        group.visible = false;
        if (!ride) {
          const motes = group.parent?.getObjectByName("fountain-mist");
          if (motes) motes.visible = false;
        }
        ride ??= train(group.parent as T.Scene);
        ride.update(frame.time, frame.line?.text, cinema.paused());
        camera.position.set(...frame.from);
        const inside = frame.time >= 5.1 && frame.time < 27.1;
        if (inside) camera.position.y += 0.58;
        camera.lookAt(
          frame.look[0],
          frame.look[1] + (inside ? 0.58 : 0),
          frame.look[2],
        );
        return;
      }
      if (ride) {
        ride.dispose();
        ride = undefined;
        group.visible = true;
        const motes = group.parent?.getObjectByName("fountain-mist");
        if (motes) motes.visible = true;
      }
      const baseVisual = midnight.update(Math.min(dt, 0.2), frame);
      const visual = passenger.dawn()
        ? { hour: 6.17, light: 1.08, freeze: baseVisual?.freeze }
        : passenger.midnight()
          ? { hour: 23.99, light: 0.97, freeze: baseVisual?.freeze }
          : collapse()
            ? { freeze: baseVisual?.freeze, light: 1.25, hour: 23.8 }
            : baseVisual;
      signs.update();
      grove.update(g.t, cinema.paused() ? 0 : t, frame);
      const step = cinema.paused() ? 0 : t;
      const { water, clouds, npc, environment } = advanceClocks(
        step,
        visual?.freeze,
      );
      environmentTime = environment;
      g.t += step;
      const anchor = frame ? camera.position.set(...frame.from) : p;
      const quality = state().s.quality;
      sun.castShadow = quality !== "Low";
      const night = lighting(
        group.parent as T.Scene,
        sun,
        sky,
        t,
        environmentTime,
        clouds,
        anchor,
        visual,
      );
      sound(
        frame ? 0 : vel.length(),
        night,
        !!frame || guide.active || collapse() || passenger.midnight(),
        finale.keeper(),
      );
      if (room !== g.room) {
        if (!guide.active) fx(201);
        room = g.room;
        furnish(inside, room);
        indoorTargets = bindActions(roomActions, room).concat(
          finale.inside.filter((t) => t.space === room),
          passenger.inside.filter((t) => t.space === room),
          dream.inside.filter((t) => t.space === room),
          clock.inside.filter((t) => t.space === room),
          mountain.inside.filter((t) => t.space === room),
          waterTown.inside.filter((t) => t.space === room),
        );
        outdoors.visible = !room;
      }
      waterTown.update(step, frame);
      mountain.update(frame);
      clock.update(step, frame);
      dream.update(step, frame);
      passenger.update(step, frame);
      finale.update(step, frame);
      animate(environmentTime, night * guide.shade, water, anchor, visual);
      if (!room)
        for (const mesh of outdoors.children[0].children as T.InstancedMesh[]) {
          const sphere = mesh.boundingSphere!;
          const range =
            quality === "Low" ? 96 : quality === "Medium" ? 181 : 310;
          mesh.visible =
            sphere.center.distanceTo(anchor) < range + sphere.radius ||
            p.y > 48;
          mesh.castShadow =
            mesh.visible &&
            sphere.center.distanceTo(anchor) < sphere.radius + 34;
        }
      const moving = (code: string) =>
        pressed(code) || (!g.ride && (tapUntil.get(code) ?? -1) > g.t - t);
      const axis = (a: string, b: string) => +moving(a) - +moving(b);
      let x = axis("KeyD", "KeyA"),
        z = axis("KeyS", "KeyW");
      const frozen =
        finale.moving() ||
        cinema.paused() ||
        (frame?.scene === "S03b" && (frame.time < 8 || frame.time >= 16)) ||
        blocked("move") ||
        (!!g.ride && blocked("vehicle"));
      if (frozen || g.sit || state().menu) {
        x = z = 0;
        vel.setScalar(0);
      }
      const heading = frame?.scene === "S03b" ? 0 : g.yaw;
      const s = Math.sin(heading),
        c = Math.cos(heading),
        speed =
          (keys.has("ShiftLeft") || keys.has("ShiftRight")
            ? 7
            : g.ride
              ? 3.7
              : 5) / Math.max(1, Math.hypot(x, z));
      vel.lerp(
        offset.set(c * x + s * z, 0, c * z - s * x).multiplyScalar(speed),
        1 - Math.exp(-13 * t),
      );
      if (state().menu || frozen) vel.setScalar(0);
      else if (!guide.frozen) travel.update(t, vel, night, mountain.balloon());
      if (!g.ride && vel.length() > 0.1) {
        const a = Math.atan2(vel.x, vel.z) - g.face;
        g.face +=
          Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-14 * t));
      }
      const n =
        frozen || state().menu || g.ride === "Balloon" ? 0 : Math.ceil(t * 100);
      for (let i = 0; i < n; i++) {
        const d = t / n,
          X = p.x + vel.x * d,
          Z = p.z + vel.z * d;
        if ((frame?.scene !== "S03b" || Math.abs(X + 10) < 2.3) && free(X, p.z))
          p.x = X;
        if (
          (frame?.scene !== "S03b" || Math.abs(Z + 201) < 1.4) &&
          free(p.x, Z)
        )
          p.z = Z;
        if (mountain.step(d)) continue;
        const floor = inCar() ? passenger.floor(p.z) : height(p.x, p.z);
        g.vy -= (room === archive ? dream.gravity() : 17) * d;
        p.y += g.vy * d;
        if (p.y <= floor) {
          p.y = floor;
          g.vy = 0;
        }
      }
      if (!frame && !guide.active) observe();
      const castState = actors(step, vel.length(), npc, anchor, frame);
      if (frame) {
        if (frame.scene === "S03b" && frame.time >= 8 && frame.time < 16) {
          camera.position.set(p.x + 2, p.y + 2.9, p.z + 4);
          camera.lookAt(p.x, p.y + 1, p.z);
          return;
        }
        camera.lookAt(...frame.look);
        return;
      }
      if (guide.girl && state().menu === "Talk") {
        camera.position.set(2, 1.62, -6.4);
        camera.lookAt(4.65, 1.15, -7);
        return;
      }
      companion.point = castState.companion;
      companion.space = room;
      if (!bound) {
        bound = true;
        castState.npcs.forEach(({ root }, i) => {
          const [, , name, a, b] = people[i];
          outdoorsTargets.push({
            id: "npc." + name.toLowerCase(),
            kind: "npc",
            space: "",
            label: name,
            point: root.position,
            enabled: () => root.visible,
            run: () => talk(name, g.t % 6 > 3 ? a : b),
          });
        });
      }
      shown = nearby();
      g.near =
        shown?.label ??
        (blocked("vehicle") || blocked("interact")
          ? ""
          : g.ride
            ? "F · Dismount"
            : (pick(travel.vehicles)?.label ?? ""));
      if (state().menu === "Welcome") {
        camera.position.set(-0.8 + Math.sin(g.t * 0.13) * 0.8, 3.02, 14.3);
        camera.lookAt(-5.2, 3.72, -3);
        return;
      }
      if (state().menu === "Character") {
        camera.position
          .copy(p)
          .add(
            offset.set(
              Math.sin(g.face - 0.32) * 3.45,
              1.4,
              Math.cos(g.face - 0.32) * 3.45,
            ),
          );
        camera.lookAt(
          focus
            .copy(p)
            .add(
              offset.set(1.1 * Math.cos(g.face), 0.94, -1.1 * Math.sin(g.face)),
            ),
        );
        return;
      }
      if (blocked("camera")) return;
      if (fly(camera as T.PerspectiveCamera, t)) return;
      focus.copy(p);
      if (g.timer > g.t && g.action === "Deck") focus.y += 21;
      focus.y += 1.28;
      const slope = height(p.x + s * 3, p.z + c * 3) - height(p.x, p.z);
      const pitch =
        g.pitch +
        (room || g.ride === "Balloon" ? 0 : Math.atan(slope / 3) * 0.81);
      offset.set(s * Math.cos(pitch), Math.sin(pitch), c * Math.cos(pitch));
      if (g.ride === "Balloon") focus.y += 4.3;
      const zoom =
        below() ||
        inCar() ||
        room === tower ||
        room === refuge ||
        room === archive ||
        room === upper
          ? 6
          : room
            ? 4
            : g.ride === "Balloon"
              ? 18 + state().s.zoom
              : g.ride
                ? 8
                : state().s.zoom;
      const hit = world.castRay(new rapier.Ray(focus, offset), zoom, true);
      let distance = hit ? Math.max(0.2, hit.timeOfImpact - 0.25) : zoom;
      if (below())
        for (const [u, v, lim] of [
          [p.x - 1200, offset.x, 6.45],
          [p.z, offset.z, 12.65],
        ])
          if (Math.abs(v) > 0.001)
            distance = Math.min(
              distance,
              Math.max(0.6, (lim - Math.sign(v) * u) / Math.abs(v)),
            );
      if (inCar()) distance = passenger.camera(distance, offset);
      if (room === archive) distance = dream.camera(distance, offset);
      if (
        room &&
        room !== deep &&
        room !== upper &&
        !below() &&
        !inCar() &&
        room !== tower &&
        room !== refuge &&
        room !== archive
      ) {
        for (const [u, v] of [
          [p.x - 600, offset.x],
          [p.z, Math.min(0, offset.z)],
        ])
          if (Math.abs(v) > 0.001)
            distance = Math.min(
              distance,
              Math.max(0.45, (4.86 - Math.sign(v) * u) / Math.abs(v)),
            );
      }
      camera.position.copy(focus).addScaledVector(offset, distance);
      camera.position.y = Math.max(
        camera.position.y,
        height(camera.position.x, camera.position.z) + 0.45,
      );
      // Rotate only the look target. Preserve orbit angles, zoom and collision.
      if (state().menu !== "Talk") speakerPoint = undefined;
      const blend = 1 - Math.exp(-6 * t);
      lookOffset.x +=
        ((speakerPoint ? (speakerPoint.x - p.x) * 0.42 : 0) - lookOffset.x) *
        blend;
      lookOffset.z +=
        ((speakerPoint ? (speakerPoint.z - p.z) * 0.42 : 0) - lookOffset.z) *
        blend;
      focus.add(lookOffset);
      camera.lookAt(focus);
    };
    return () => {
      g.pet = () => false;
      ride?.dispose();
      passenger.dispose();
      finale.dispose();
      dream.dispose();
      clock.dispose();
      mountain.dispose();
      waterTown.dispose();
      grove.dispose();
      signs.dispose();
      midnight.dispose();
      disconnect();
      stopMusicEvents();
      unbind();
      refreshBed();
      unwatch();
      untalk();
      disposeRuntime();
      bodies.forEach((b) => world.removeCollider(b, false));
      group.clear();
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointermove", mouse);
      window.removeEventListener("wheel", wheel);
    };
  }, [world, rapier]);
  const tick = useRef<(c: T.Camera, d: number) => void>(() => {});
  const perf = useRef({ frames: 0, time: 0, preset: "" });
  useFrame(({ camera, gl, setDpr }, dt) => {
    const a = perf.current,
      q = state().s.quality;
    if (a.preset !== q) {
      setDpr(
        q === "Low"
          ? 0.72
          : q === "Medium"
            ? 1
            : Math.min(1.75, window.devicePixelRatio),
      );
      a.preset = q;
    }
    tick.current(camera, dt);
    a.time += dt;
    a.frames++;
    if (a.time >= 1) {
      const info = gl.info;
      g.stats = [
        (a.frames / a.time).toFixed(1) +
          " fps   " +
          ((a.time * 1000) / a.frames).toFixed(1) +
          " ms",
        info.render.calls + " draws   " + info.render.triangles + " triangles",
        root.current.children[0].children[0].children.filter((m) => m.visible)
          .length +
          " batches   " +
          solids.length +
          " colliders",
        info.memory.textures + " textures",
        p
          .toArray()
          .map((x) => x.toFixed(1))
          .join("  "),
      ].join("\n");
      a.frames = 0;
      a.time = 0;
    }
  });
  return <group ref={root} />;
}
function App() {
  return (
    <div style={{ height: "100dvh" }}>
      <Canvas
        gl={{ preserveDrawingBuffer: true }}
        shadows={{ type: T.PCFShadowMap }}
        camera={{ fov: 50, near: 0.05, far: 800 }}
      >
        <Suspense fallback={null}>
          <Sparkles
            name="fountain-mist"
            onBeforeRender={(_r, _s, _c, _g, m) => {
              (m as T.ShaderMaterial).uniforms.time.value = environmentTime;
            }}
            count={42}
            position={[0, 2.3, 0]}
            scale={[4, 3, 4]}
            speed={0.53}
            size={2.8}
            color="#ddffff"
          />
          <Physics>
            <Runtime />
          </Physics>
        </Suspense>
      </Canvas>
      <div className="exploration">
        <UI />
        <QuestHUD />
        <RadioPlayer />
        {Debug && (
          <Suspense fallback={null}>
            <Debug />
          </Suspense>
        )}
      </div>
      <Screening />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
