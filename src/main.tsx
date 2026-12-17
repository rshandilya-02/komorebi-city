import { UI, shortcuts } from "./ui";
import { read } from "./saves";
import { fly } from "./photo";
import { sound, fx } from "./sound";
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
import { Canvas, useFrame } from "@react-three/fiber";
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
function Runtime() {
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
    const free = (x: number, z: number) =>
      x > 500
        ? Math.abs(x - 600) < 5.3 &&
          Math.abs(z) < 4.8 &&
          !(x > 600.5 && x < 605.1 && Math.abs(z + 2) < 0.72) &&
          !(Math.abs(x - 598) < 0.9 && Math.abs(z - 0.62) < 0.34 && !g.sit)
        : safe(x, z) &&
          !world.intersectionWithShape(
            { x, y: height(x, z) + 0.43, z },
            { x: 0, y: 0, z: 0, w: 1 },
            shape,
          );
    const actors = cast(group, free);
    const vel = new T.Vector3(),
      offset = new T.Vector3(),
      focus = new T.Vector3();
    function down(e: KeyboardEvent) {
      if (arrows[e.code] && (!state().menu || state().menu === "Photo")) {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLSelectElement
        )
          return;
        e.preventDefault();
      }
      if (e.repeat) return;
      if (shortcuts(e)) return;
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
      if (e.code === "KeyF") travel.toggle();
      if (e.code === "KeyL" && g.ride === "Balloon") g.land = true;
      if (!g.ride && e.code === "KeyE") {
        if (g.sit) {
          g.sit = false;
          g.action = "";
          if (g.room) p.z += 0.72;
        } else g.use();
      }
      if (e.code === "KeyP" && !g.ride && !g.sit) {
        fx(477);
        g.timer = g.t + 2;
        g.action = "Pet";
      }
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
      if (state().menu) return;
      edit({ zoom: clamp(state().s.zoom + Math.sign(e.deltaY), 2, 15) });
    }
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    window.addEventListener("pointermove", mouse);
    window.addEventListener("wheel", wheel);
    set({ ready: true, menu: "Welcome", s: read()?.s ?? state().s });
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
      g.t += t;
      const quality = state().s.quality;
      sun.castShadow = quality !== "Low";
      const night = lighting(group.parent as T.Scene, sun, sky, t);
      sound(vel.length(), night);
      if (room !== g.room) {
        fx(201);
        room = g.room;
        furnish(inside, room);
        outdoors.visible = !room;
      }
      animate(g.t, night);
      if (!room)
        for (const mesh of outdoors.children[0].children as T.InstancedMesh[]) {
          const sphere = mesh.boundingSphere!;
          const range =
            quality === "Low" ? 96 : quality === "Medium" ? 181 : 310;
          mesh.visible =
            sphere.center.distanceTo(p) < range + sphere.radius || p.y > 48;
          mesh.castShadow =
            mesh.visible && sphere.center.distanceTo(p) < sphere.radius + 34;
        }
      const moving = (code: string) =>
        pressed(code) || (!g.ride && (tapUntil.get(code) ?? -1) > g.t - t);
      const axis = (a: string, b: string) => +moving(a) - +moving(b);
      let x = axis("KeyD", "KeyA"),
        z = axis("KeyS", "KeyW");
      if (g.sit || state().menu) {
        x = z = 0;
        vel.setScalar(0);
      }
      const s = Math.sin(g.yaw),
        c = Math.cos(g.yaw),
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
      if (state().menu) vel.setScalar(0);
      else travel.update(t, vel, night);
      if (!g.ride && vel.length() > 0.1) {
        const a = Math.atan2(vel.x, vel.z) - g.face;
        g.face +=
          Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-14 * t));
      }
      const n = state().menu || g.ride === "Balloon" ? 0 : Math.ceil(t * 100);
      for (let i = 0; i < n; i++) {
        const d = t / n,
          X = p.x + vel.x * d,
          Z = p.z + vel.z * d;
        if (free(X, p.z)) p.x = X;
        if (free(p.x, Z)) p.z = Z;
        const floor = height(p.x, p.z);
        g.vy -= 17 * d;
        p.y += g.vy * d;
        if (p.y <= floor) {
          p.y = floor;
          g.vy = 0;
        }
      }
      const npcs = actors(t, vel.length());
      let nearest = 2.6;
      g.near = "";
      g.use = () => {};
      function check(x: number, z: number, label: string, run: () => void) {
        const d = Math.hypot(x - p.x, z - p.z);
        if (d < nearest) {
          nearest = d;
          g.near = label;
          g.use = run;
        }
      }
      for (const a of room ? roomActions : actions)
        check(a.x, a.z, a.label, a.run);
      npcs.forEach(({ root }, i) => {
        const [, , name, a, b] = people[i];
        check(root.position.x, root.position.z, name, () =>
          talk(name, g.t % 6 > 3 ? a : b),
        );
      });
      if (g.ride || !g.near) g.near = travel.prompt();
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
      const zoom = room
        ? 4
        : g.ride === "Balloon"
          ? 18 + state().s.zoom
          : g.ride
            ? 8
            : state().s.zoom;
      const hit = world.castRay(new rapier.Ray(focus, offset), zoom, true);
      let distance = hit ? Math.max(0.2, hit.timeOfImpact - 0.25) : zoom;
      if (room) {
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
      camera.lookAt(focus);
    };
    return () => {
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
      <UI />
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
