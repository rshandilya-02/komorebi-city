import * as T from "three";
import { state, g, pressed, menu, edit } from "./state";
const eye = new T.Vector3(),
  dir = new T.Vector3(),
  side = new T.Vector3();
let restore = () => {},
  init = true;
export function photo() {
  if (state().menu === "Photo") {
    restore();
    menu("");
    return;
  }
  const { yaw, pitch } = g,
    { weather, hour } = state().s;
  restore = () => {
    Object.assign(g, { yaw, pitch });
    edit({ weather, hour });
  };
  init = true;
  menu("Photo");
}
export function fly(c: T.PerspectiveCamera, dt: number) {
  const active = state().menu === "Photo";
  if (c.fov !== (active ? g.fov : 50)) {
    c.fov = active ? g.fov : 50;
    c.updateProjectionMatrix();
  }
  if (!active) return;
  if (init) {
    eye.copy(c.position);
    init = false;
  }
  const axis = (a: string, b: string) =>
      Number(pressed(a)) - Number(pressed(b)),
    s = Math.sin(g.yaw),
    co = Math.cos(g.yaw);
  dir.set(-s * Math.cos(g.pitch), -Math.sin(g.pitch), -co * Math.cos(g.pitch));
  eye
    .addScaledVector(dir, dt * 7 * axis("KeyW", "KeyS"))
    .addScaledVector(side.set(co, 0, -s), dt * 7 * axis("KeyD", "KeyA"));
  eye.y += dt * 6 * axis("Space", "ShiftLeft");
  c.position.copy(eye);
  c.lookAt(dir.add(eye));
  return true;
}
export function capture() {
  const a = document.createElement("a");
  a.download = "Komorebi.png";
  a.href = document.querySelector("canvas")!.toDataURL("image/png");
  a.click();
}
