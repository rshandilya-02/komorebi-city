import * as T from "three";
import { part, wood, cream, ink, green } from "./art";

// All offsets are measured from the centre of the front elevation.
export function elevation(
  frame: T.Group,
  trim: T.Group,
  x: number,
  y: number,
  z: number,
  floors: number,
  i: number,
  name: string,
  paint: string,
  roof: string,
) {
  const e = y + floors * 3.2,
    front = z + 3.5,
    urban = x > 70 && z > -105,
    shop = !!name && Math.abs(x) < 30;
  const pine = "#375c56",
    brass = "#d8a053",
    ivory = "#ffe3b1",
    dark = "#563b35";
  const beam = (
    c: string,
    X: number,
    Y: number,
    Z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    rx = 0,
  ) => part(frame, "box", c, x + X, Y, front + Z, w, h, d, a, rx);
  const ledge = (
    c: string,
    X: number,
    Y: number,
    Z: number,
    w: number,
    h: number,
    d: number,
    a = 0,
    rx = 0,
  ) => part(trim, "box", c, x + X, Y, front + Z, w, h, d, a, rx);
  const gable =
    !urban &&
    (name === "Café" ||
      name === "Home" ||
      name === "Cabin" ||
      (!name && i % 3 === 0));
  if (gable) {
    const rise = name === "Café" ? 3.45 : 2.75,
      angle = Math.atan(rise / 4.76),
      length = Math.hypot(rise, 4.76);
    part(frame, "gable", paint, x, e, z, 9.35, rise, 7.05);
    for (const k of [-1, 1]) {
      beam(
        roof,
        k * 2.38,
        e + rise * 0.5,
        -3.5,
        length + 0.18,
        0.24,
        8.45,
        -k * angle,
      );
      beam(
        dark,
        k * 2.38,
        e + rise * 0.5 - 0.1,
        0.78,
        length + 0.19,
        0.31,
        0.2,
        -k * angle,
      );
      ledge(
        cream,
        k * 2.38,
        e + rise * 0.5 - 0.08,
        0.89,
        length + 0.13,
        0.103,
        0.033,
        -k * angle,
      );
      for (let j = 1; j < 9; j++) {
        const u = j / 9;
        ledge(
          roof,
          k * u * 4.76,
          e + rise * (1 - u) + 0.14,
          -3.5,
          0.145,
          0.099,
          8.4,
          -k * angle,
        );
      }
      beam(wood, k * 1.19, e + 0.76, 0.067, 0.14, 1.56, 0.13);
      ledge(dark, k * 0.62, e + 1.71, 0.11, 1.66, 0.12, 0.16, k * 0.72);
    }
    beam(roof, 0, e + rise + 0.16, -3.5, 0.31, 0.24, 8.73);
    beam(wood, 0, e + rise * 0.46, 0.055, 0.2, rise * 0.94, 0.15);
    beam(wood, 0, e + 1.41, 0.1, 4.64, 0.15, 0.19);
    beam(pine, 0, e + 0.71, 0.16, 1.36, 1.14, 0.15);
    for (let j = -2; j <= 2; j++)
      ledge("#729188", 0, e + 0.71 + j * 0.178, 0.27, 1.14, 0.08, 0.11);
  } else if (urban) {
    beam("#718789", 0, e + 0.2, -3.5, 8.85, 0.38, 7.52);
    for (const k of [-1, 1]) {
      beam(ivory, 0, e + 0.52, -3.5 + k * 3.55, 8.62, 0.55, 0.25);
      beam(ivory, k * 4.16, e + 0.52, -3.5, 0.26, 0.55, 7);
      beam(pine, k * 2.38, e + 0.98, -1.15, 2.49, 1.15, 1.05);
    }
    beam(paint, 1, e + 1.24, -4.56, 3.44, 2.25, 2.6);
    beam(roof, 1, e + 2.45, -4.56, 3.68, 0.22, 2.84);
  } else {
    const rise = 1.94 + (i % 3) * 0.41;
    part(frame, "roof", roof, x, e + rise / 2, z, 9.65, rise, 8.4);
    beam(roof, 0, e + rise, -3.5, 4.44, 0.2, 3.92);
    for (let j = 1; j < 7; j++) {
      const u = j / 7;
      part(
        trim,
        "roof",
        roof,
        x,
        e + rise * u,
        z,
        9.85 * (1 - u * 0.555),
        0.105,
        8.59 * (1 - u * 0.555),
      );
    }
    if (i % 2 === 0 || shop) {
      beam(paint, 0, e + 0.95, -0.34, 2.11, 1.79, 1.57);
      beam(roof, 0, e + 1.88, -0.36, 2.48, 0.19, 2.09, 0, 0.14);
      beam(dark, 0, e + 0.98, 0.47, 1.53, 1.32, 0.17);
      beam("#68939c", 0, e + 0.98, 0.575, 1.31, 1.08, 0.08);
      ledge(cream, 0, e + 0.98, 0.64, 0.08, 1.1, 0.05);
      ledge(cream, 0, e + 1.07, 0.64, 1.33, 0.08, 0.06);
    }
  }
  beam(dark, 0, e - 0.21, 0.17, 8.95, 0.21, 0.55);
  beam(ivory, 0, e - 0.064, 0.39, 9.22, 0.072, 0.52);
  for (let j = -7; j <= 7; j++)
    ledge(wood, j * 0.57, e - 0.31, 0.26, 0.13, 0.28, 0.52);
  for (const k of [-1, 1]) {
    beam(dark, k * 4.19, e - 0.17, -3.5, 0.23, 0.21, 7.32);
    beam(wood, k * 4.19, e - floors * 1.6, -6.95, 0.15, floors * 3.2, 0.16);
    ledge(
      "#5b645a",
      k * 3.81,
      y + floors * 1.6,
      0.21,
      0.091,
      floors * 3.2,
      0.12,
    );
    for (let j = 0; j < floors; j++) {
      const Y = y + 1.64 + j * 3.2,
        X = k * 2.48;
      beam(cream, X, Y + 1.023, 0.19, 2.37, 0.16, 0.31);
      beam(dark, X, Y - 0.985, 0.25, 2.47, 0.16, 0.43);
      for (const v of [-1, 1]) {
        ledge(ivory, X + 0.94 * v, Y, 0.22, 0.085, 1.78, 0.093);
        ledge("#9dc0bf", X + v * 0.46, Y + 0.63, 0.21, 0.79, 0.36, 0.036);
        ledge("#e8be86", X + v * 0.77, Y - 0.24, 0.205, 0.19, 1.1, 0.06);
        if (j === 0 && shop) {
          for (let l = 0; l < 4; l++)
            ledge(
              [brass, "#a85442", cream, pine][(l + i) % 4],
              X + v * (0.16 + l * 0.155),
              Y - 0.59,
              0.26,
              0.131,
              0.28 + 0.07 * (l % 3),
              0.083,
            );
        } else if (!urban) {
          ledge(pine, X + v * 1.217, Y, 0.107, 0.35, 1.79, 0.14);
          for (const h of [-1, 1])
            ledge(
              "#719788",
              X + v * 1.217,
              Y + h * 0.56,
              0.19,
              0.32,
              0.104,
              0.07,
            );
        }
        beam(wood, 4.235 * k, Y, -3.5 + v * 1.04, 0.16, 1.84, 0.14);
        beam(wood, X + v * 1.04, Y, -7.04, 0.13, 1.84, 0.1);
        ledge(cream, X + v * 0.44, Y, -7.08, 0.062, 1.72, 0.08);
      }
      beam(wood, 4.24 * k, Y - 0.87, -3.5, 0.25, 0.18, 2.41);
      beam(wood, 4.24 * k, Y + 0.87, -3.5, 0.17, 0.17, 2.25);
      beam(cream, 4.26 * k, Y, -3.5, 0.14, 1.69, 0.094);
      beam(cream, 4.26 * k, Y + 0.2, -3.5, 0.14, 0.085, 2.06);
      beam(wood, X, Y - 0.86, -7.07, 2.28, 0.15, 0.2);
      beam(wood, X, Y + 0.86, -7.07, 2.28, 0.15, 0.2);
      beam(cream, X, Y + 0.19, -7.08, 2.07, 0.092, 0.08);
    }
    beam(dark, k * 0.87, y + 1.32, 0.155, 0.18, 2.66, 0.23);
    ledge(ivory, k * 0.69, y + 1.37, 0.24, 0.062, 2.52, 0.056);
    ledge(wood, k * 0.31, y + 0.61, 0.222, 0.51, 0.7, 0.057);
    ledge("#aa6943", k * 0.31, y + 0.61, 0.261, 0.36, 0.54, 0.043);
    ledge(wood, k * 0.19, y + 1.73, 0.278, 0.04, 1, 0.05);
    ledge(wood, k * 0.92, y + 2.48, 0.55, 0.102, 0.83, 0.12, 0, -0.84);
  }
  beam("#d6b290", 0, y + 0.09, 0.57, 2.32, 0.18, 1.14);
  beam("#f5ddb3", 0, y + 0.193, 0.38, 1.98, 0.14, 0.83);
  beam(wood, 0, y + 2.64, 0.24, 2.19, 0.23, 0.37);
  if (!shop) beam(roof, 0, y + 2.9, 0.62, 2.58, 0.19, 1.54, 0, 0.22);
  if (shop) {
    beam(dark, 0, y + 3.83, 0.29, 3.46, 0.9, 0.19);
    for (const k of [-1, 1])
      ledge(brass, 0, y + 3.83 + k * 0.392, 0.4, 3.35, 0.045, 0.04);
  }
  if (name === "Café" || name === "Library") {
    for (const k of [-1, 1]) {
      ledge(wood, k * 0.71, y + 5.32, 0.112, 0.14, 1.62, 0.12);
      ledge(wood, 0, y + 5.32, 0.1, 2.14, 0.13, 0.12, k * 0.84);
    }
  }
  for (let j = 0; j < 9; j++)
    ledge(
      j % 2 ? "#c29577" : "#ba8769",
      j - 4,
      y + 0.27,
      0.134,
      0.974,
      0.36,
      0.09,
    );
}
export function plazaFloor(parent: T.Group) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#af917a";
  ctx.fillRect(0, 0, 1024, 1024);
  let seed = 74;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 16; row++)
    for (let col = -1; col < 10; col++) {
      const x = col * 102.4 + (row % 2) * 51.2,
        y = row * 64;
      ctx.beginPath();
      ctx.roundRect(x + 1, y + 1, 100.4, 62, 4 + rand() * 5);
      ctx.fillStyle = [
        "#dec6a8",
        "#d8bba0",
        "#e6cbae",
        "#e2c7ac",
        "#d6bfa7",
        "#edcfaf",
      ][Math.floor(rand() * 6)];
      ctx.fill();
      ctx.strokeStyle = "#eedbc0";
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
  for (let j = 0; j < 43000; j++) {
    ctx.fillStyle = j % 2 ? "#784a2a13" : "#ffefcd2a";
    ctx.fillRect(rand() * 1024, rand() * 1024, rand() * 4, 2);
  }
  const map = new T.CanvasTexture(canvas);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(7, 4);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  const floor = new T.Mesh(
    new T.PlaneGeometry(56, 32),
    new T.MeshStandardMaterial({ map, roughness: 0.94 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0.032;
  floor.receiveShadow = true;
  parent.add(floor);
}
