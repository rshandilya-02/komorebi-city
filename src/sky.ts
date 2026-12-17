import * as T from "three";
import { p, g, state, edit } from "./state";
import { clamp } from "./layout";
import { joint, part, batch } from "./art";
export const weathers = ["Clear", "Cloudy", "Rain", "Mist", "Windy", "Snow"];
export function atmosphere(root: T.Group) {
  const dome = new T.Mesh(
    new T.SphereGeometry(560, 32, 16),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: {
        top: { value: new T.Color() },
        edge: { value: new T.Color() },
      },
      vertexShader:
        "varying float h; void main(){h=position.y/560.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `uniform vec3 top,edge;varying float h;
void main(){gl_FragColor=vec4(mix(edge,top,smoothstep(-.1,.67,h)),1.);
#include <colorspace_fragment>
}`,
    }),
  );
  dome.renderOrder = -2;
  root.add(dome);
  const clouds = joint(root),
    stars = joint(root);
  for (let j = 0; j < 42; j++) {
    const x = Math.sin(j * 43) * 250,
      z = Math.cos(j * 43) * 250;
    for (let i = 0; i < 5; i++)
      part(
        clouds,
        "orb",
        "#fffbee",
        x + i * 8,
        64 + (j % 5) * 8 + Math.sin(i) * 4,
        z,
        26,
        13 + (i % 2) * 9,
        23,
      );
  }
  batch(clouds);
  const moon = new T.Mesh(
    new T.SphereGeometry(13),
    new T.MeshBasicMaterial({ color: "#fff5c2", fog: false }),
  );
  root.add(moon);
  const material = new T.MeshBasicMaterial({ color: "#fff6a5", fog: false });
  const motes = new T.InstancedMesh(
    new T.IcosahedronGeometry(0.5, 0),
    material,
    420,
  );
  motes.frustumCulled = false;
  root.add(motes);
  const temp = new T.Object3D();
  for (let j = 0; j < 500; j++)
    part(
      stars,
      "dot",
      "#ffffff",
      Math.sin(j * 3) * 330,
      28 + ((j * 151) % 290),
      Math.cos(j * 3) * 330,
      1,
    );
  batch(stars);
  const pinlight = new T.MeshBasicMaterial({ color: "#fff9db", fog: false });
  stars.children.forEach((m) => ((m as T.Mesh).material = pinlight));
  const fog = new T.Fog("#ffffff", 38, 300),
    edge = fog.color,
    top = dome.material.uniforms.top.value;
  let weatherAt = 180;
  return (
    scene: T.Scene,
    sun: T.DirectionalLight,
    sky: T.HemisphereLight,
    dt: number,
  ) => {
    const s = state().s,
      t = g.t;
    if (!state().menu && s.auto) s.hour = (s.hour + (dt * s.speed) / 75) % 24;
    if (t > weatherAt && s.random) {
      weatherAt = t + 180;
      edit({ weather: weathers[Math.floor(Math.random() * 6)] });
    }
    const night = clamp((Math.abs(s.hour - 12) - 5) / 2, 0, 1),
      dusk = Math.sin(night * Math.PI),
      over = ["Cloudy", "Rain", "Snow", "Mist"].includes(s.weather),
      a = ((s.hour - 12) * Math.PI) / 12;
    sun.position
      .set(-32 * Math.sin(a), 11 + 27 * Math.abs(Math.cos(a)), 17)
      .add(p);
    sun.target.position.copy(p);
    sun.intensity = (2.29 - night * 1.73) * (over ? 0.43 : 1);
    sun.color.set("#ffeaca").lerp(new T.Color("#ff9864"), dusk);
    sky.intensity = 1.55 - night * 0.51;
    sky.color.set("#e1eaff").lerp(new T.Color("#819fe9"), night);
    edge
      .set(over ? "#c6d7de" : "#e1eeea")
      .lerp(new T.Color("#37476e"), night)
      .lerp(new T.Color("#ffaf83"), dusk);
    top
      .set(over ? "#7d97ae" : "#58b4e4")
      .lerp(new T.Color("#101932"), night)
      .lerp(new T.Color("#9673ad"), dusk * 0.6);
    scene.fog = fog;
    fog.near = s.weather === "Mist" ? 4 : g.ride === "Balloon" ? 100 : 9;
    fog.far =
      s.weather === "Mist"
        ? 84
        : g.ride === "Balloon"
          ? 482
          : s.quality === "Low"
            ? 162
            : s.quality === "High"
              ? 440
              : 243;
    dome.material.uniforms.edge.value = edge;
    dome.position.copy(p);
    stars.position.copy(p);
    stars.visible = night > 0.55;
    clouds.rotation.y = t * (s.weather === "Windy" ? 0.022 : 0.004);
    moon.position
      .set(-Math.sin(a) * 250, 38 + Math.abs(Math.cos(a)) * 214, -225)
      .add(p);
    const rain = s.weather === "Rain",
      snow = s.weather === "Snow";
    material.color.set(
      rain ? "#9fcfea" : snow ? "white" : night > 0.5 ? "#fff17c" : "#ffc2c8",
    );
    motes.visible = !g.room;
    motes.count = rain || snow ? 420 : night > 0.5 ? 84 : 31;
    for (let i = 0; i < motes.count; i++) {
      const y =
        rain || snow
          ? 12 - ((t * (rain ? 12 : 1.7) + i * 0.69) % 12)
          : 2.6 + Math.sin(t + i * 29) * 1.95;
      temp.position.set(
        Math.sin(i * 47) * 12 + Math.sin(t + i) * 0.55,
        y,
        Math.cos(i * 79) * 12,
      );
      temp.scale.set(rain ? 0.021 : 0.064, rain ? 0.44 : 0.061, 0.052);
      temp.updateMatrix();
      motes.setMatrixAt(i, temp.matrix);
    }
    motes.position.copy(p);
    motes.instanceMatrix.needsUpdate = true;
    return night;
  };
}
