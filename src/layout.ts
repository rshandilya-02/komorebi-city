export type Point = [number, number];
export const bridges = [-94, 0, 94],
  streets = [-158, -94, 0, 96, 160];
export const river = (z: number) => 49 + 12 * Math.sin(z / 33);
export const clamp = (v: number, a: number, b: number) =>
  Math.max(a, Math.min(b, v));
export function height(x: number, z: number) {
  const north = clamp((-z - 103) / 85, 0, 1);
  // Preserve level thresholds, roads and crossings. Limit relief to open meadow pockets.
  let relief = 0;
  if (z > -103 && z < 165 && Math.abs(x) < 225) {
    const u = Math.abs(x - river(z));
    let border = Math.min(
      u - 14,
      165 - z,
      z + 103,
      Math.max(Math.abs(x) - 32, Math.abs(z) - 25),
    );
    for (const road of streets)
      border = Math.min(border, Math.abs(x - road) - 5);
    for (const road of bridges)
      border = Math.min(border, Math.abs(z - road) - 6);
    border = Math.min(border, Math.max(x + 43, z + 53), 225 - Math.abs(x));
    if (border > 0)
      for (const house of houses)
        border = Math.min(
          border,
          Math.max(Math.abs(x - house.x) - 7, Math.abs(z - house.z) - 10),
        );
    const f = clamp(border / 10, 0, 1);
    relief =
      f *
      f *
      (3 - 2 * f) *
      (0.8 + 0.36 * Math.sin(x * 0.14) + 0.33 * Math.cos(z * 0.17));
  }
  return (
    relief +
    (north * north * (3 - 2 * north) * (23 + 8 * Math.cos(x / 47)) -
      clamp((z - 169) / 22, 0, 1) * 1.6)
  );
}
export function safe(x: number, z: number) {
  return (
    Math.abs(x) < 218 &&
    z > -218 &&
    (z < 191 || (Math.abs(x) < 1.9 && z < 200)) &&
    (Math.abs(x - river(z)) > 7 || bridges.some((b) => Math.abs(z - b) < 3.6))
  );
}
export const district = (x: number, z: number) =>
  z > 145
    ? "Shell Beach"
    : z < -116 && x > 65
      ? "Cloud Hill"
      : x < -72 && z < -55
        ? "Barley Fields"
        : z < -110
          ? "Cedar Ridge"
          : Math.abs(x - river(z)) < 20
            ? "Willow River"
            : x > 65
              ? "East Station"
              : x < -42
                ? "Garden Lane"
                : "Fountain Square";
export const houses: { x: number; z: number; name: string; floors: number }[] =
  [];
export function house(x: number, z: number, name = "", floors = 2) {
  houses.push({ x, z, name, floors });
}
house(-13, -16, "Bakery");
house(-2, -18, "Café");
house(10, -17, "Library");
house(21, -16, "Flowers");
house(-24, -15, "Home");
export const bikes: Point[] = [
  [-4, 9],
  [-94, 8],
  [96, 8],
  [-154, -87],
  [0, 155],
  [145, -155],
];
export const port: Point = [151, -161];
export const secrets: [number, number, string, string][] = [
  [-32, -154, "Cedar cabin", "A diary waits on the shelf."],
  [-86, 118, "Old cherry", "The oldest branch points out to sea."],
  [16, -66, "Firefly hollow", "Come back under the stars."],
  [-142, 181, "Glass beach", "The waves have polished every edge."],
  [118, -184, "Cloud swing", "A little closer to the sky."],
  [-189, 106, "Star terrace", "Each light has travelled so far."],
  [-50, -80, "Lantern pond", "Make a wish in the ripples."],
  [39, -193, "Crystal falls", "Listen to the rain inside the stone."],
];
export const people: [number, number, string, string, string][] = [
  [
    3,
    7,
    "Mio",
    "The first loaf comes out at dawn. I always save the heel for my walk.",
    "Smell that butter? We’re making peach tarts today.",
  ],
];
for (const z of [-42, -11, 23, 55, 81])
  for (const x of [-181, -143, -112, -76, -53])
    house(x, z, "", x === -143 ? 1 : 2);
for (const z of [-71, -20, 24, 68, 112])
  for (const x of [80, 115, 140, 181, 201])
    house(x, z, "", 3 + ((x + z + 100) % 3));
for (const x of [-180, -128, -67])
  for (const z of [-104, 133]) house(x, z, "", 1);
house(179, 82, "Station", 2);
house(-32, -159, "Cabin", 1);
house(-63, 165, "Lighthouse", 3);
house(21, 142, "", 1);
house(26, 20, "", 2);
house(-26, 20, "", 2);
people.push(
  [
    -7,
    -4,
    "Aki",
    "I’ve drawn this clock a hundred times. The shadows keep changing.",
    "Hold still. A petal’s caught in your hair.",
  ],
  [
    9,
    -10,
    "Jun",
    "My favourite chapter is the one with no dialogue.",
    "Look for a green spine inside the library.",
  ],
  [
    18,
    -8,
    "Fumi",
    "Sweet peas climb better with a little company.",
    "Some flowers only open after dusk.",
  ],
  [
    -20,
    -6,
    "Tomo",
    "The kettle’s still warm.",
    "You can leave your shoes wherever you like.",
  ],
  [
    -92,
    4,
    "Hana",
    "The neighbours planted these trees the year I was born.",
    "Rain makes the lane smell like tea.",
  ],
  [
    -158,
    -36,
    "Otto",
    "Morning rounds are shorter with a bicycle.",
    "I leave my bicycle by the crossing.",
  ],
  [
    -100,
    -90,
    "Mae",
    "The mill used to sing me to sleep.",
    "Listen for the first cricket.",
  ],
  [
    -158,
    -92,
    "Ivo",
    "The wheat bends before the weather changes.",
    "Bread begins with a field and a little patience.",
  ],
  [
    39,
    7,
    "Rei",
    "I caught the same fish twice. We’re friends now.",
    "Follow the water uphill. There’s a cave.",
  ],
  [
    60,
    94,
    "Kai",
    "Every bridge has a different echo.",
    "I walk home the long way in summer.",
  ],
  [
    96,
    -4,
    "Luna",
    "My camera is full of pictures of clouds.",
    "Try a photograph just after sunset.",
  ],
  [
    179,
    89,
    "Ben",
    "I came for a weekend, years ago.",
    "No need to hurry for a train here.",
  ],
  [
    147,
    -159,
    "Pia",
    "Use Space to rise, Shift to sink. L brings you back here.",
    "The whole town fits in your palm from up there.",
  ],
  [
    -60,
    174,
    "Nori",
    "The light turns even when there are no ships.",
    "There’s a quiet patch of sand out west.",
  ],
  [
    3,
    179,
    "Suzu",
    "A wave is a long breath.",
    "I collect the sounds of shells.",
  ],
  [
    1,
    -145,
    "Ena",
    "The cedars keep a little shade for everyone.",
    "There’s an old diary west of here.",
  ],
);
