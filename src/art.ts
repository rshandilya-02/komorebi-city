import * as T from "three";
const triangle = new T.Shape();
triangle.moveTo(-0.5, 0);
triangle.lineTo(0.5, 0);
triangle.lineTo(0, 1);
triangle.closePath();
export const shapes = {
  gable: new T.ExtrudeGeometry(triangle, {
    depth: 1,
    bevelEnabled: false,
  }).translate(0, 0, -0.5),
  box: new T.BoxGeometry(),
  knit: new T.CapsuleGeometry(0.5, 0.7, 3, 10).scale(1, 1 / 1.7, 1),
  orb: new T.IcosahedronGeometry(0.5, 1),
  dot: new T.IcosahedronGeometry(0.5, 0),
  round: new T.SphereGeometry(0.5, 12, 8),
  post: new T.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new T.ConeGeometry(0.5, 1, 10),
  roof: new T.CylinderGeometry(0.32, 0.72, 1, 4, 1, false, Math.PI / 4),
};
export type Shape = keyof typeof shapes;
const materials = new Map<string, T.MeshStandardMaterial>();
export function part(
  group: T.Object3D,
  k: Shape,
  c: string,
  x: number,
  y: number,
  z: number,
  w: number,
  h = w,
  d = w,
  rz = 0,
  rx = 0,
) {
  if (!materials.has(c))
    materials.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.83 }));
  const m = new T.Mesh(shapes[k], materials.get(c)!);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  m.rotation.set(rx, 0, rz);
  group.add(m);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function joint(parent: T.Object3D, x = 0, y = 0, z = 0) {
  const o = new T.Group();
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
export function batch(root: T.Group, cell = 80) {
  const groups = new Map<string, T.Mesh[]>();
  root.updateMatrixWorld();
  root.traverse((o) => {
    if (o instanceof T.Mesh) {
      const key =
        o.geometry.uuid +
        ":" +
        Math.floor(o.position.x / cell) +
        ":" +
        Math.floor(o.position.z / cell);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(o);
    }
  });
  root.clear();
  const mat = new T.MeshStandardMaterial();
  for (const items of groups.values()) {
    const m = new T.InstancedMesh(items[0].geometry, mat, items.length);
    items.forEach((a, i) => {
      m.setMatrixAt(i, a.matrixWorld);
      m.setColorAt(i, (a.material as T.MeshStandardMaterial).color);
    });
    m.castShadow = m.receiveShadow = true;
    m.computeBoundingSphere();
    root.add(m);
  }
}
export type Solid = [number, number, number, number, number, number];
export const solids: Solid[] = [];
export const wood = "#794c3b",
  cream = "#fff1cc",
  green = "#367764",
  ink = "#302f39";
