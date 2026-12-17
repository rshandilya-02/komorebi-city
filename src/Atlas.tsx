import { useState, useRef } from "react";
import {
  river,
  houses,
  bikes,
  bridges,
  streets,
  port,
  secrets,
} from "./layout";
import { g, p, state } from "./state";
import { outside } from "./rooms";
import { Crosshair, Minus, Plus, MapPinOff } from "lucide-react";
export function Atlas({ mini = false }) {
  const pos = g.room ? outside : p;
  const [[x, z, l], view] = useState([0, 0, 470]),
    start = useRef([0, 0, 0, 0]);
  const w = mini ? 96 : l,
    X = (mini ? pos.x : x) - w / 2,
    Z = (mini ? pos.z : z) - w / 2;
  const zoom = (s: number) => view([x, z, Math.max(54, Math.min(520, l * s))]);
  return (
    <div className={mini ? "mini" : "atlas"}>
      <svg
        viewBox={[X, Z, w, w].join(" ")}
        style={{ touchAction: "none", width: "100%" }}
        onWheel={(e) => zoom(e.deltaY > 0 ? 1.2 : 0.8)}
        onPointerDown={(e) => {
          start.current = [e.clientX, e.clientY, x, z];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!e.buttons) return;
          const [a, b, u, v] = start.current,
            k = w / e.currentTarget.clientWidth;
          view([u + (a - e.clientX) * k, v + (b - e.clientY) * k, l]);
        }}
        onPointerUp={(e) => {
          const r = e.currentTarget.getBoundingClientRect(),
            [a, b] = start.current;
          if (Math.hypot(e.clientX - a, e.clientY - b) < 5)
            g.way = [
              X + ((a - r.left) * w) / r.width,
              Z + ((b - r.top) * w) / r.height,
            ];
        }}
      >
        <rect x="-600" y="-600" width="1200" height="1200" fill="#bcd59f" />
        <path
          d="M-260 -118 Q-180 -166 -70 -108 T255 -122 V-250 H-260Z"
          fill="#80ac82"
        />
        {Array.from({ length: 14 }, (_, i) => (
          <path
            key={i}
            d={`M${i * 36 - 248} -177 l18 -32 16 32Z`}
            fill="#648e74"
          />
        ))}
        <rect x="-250" y="169" width="500" height="25" fill="#f5daaa" />
        <rect x="-500" y="191" width="1000" height="400" fill="#67baba" />
        <polyline
          fill="none"
          strokeWidth="14"
          stroke="#67baba"
          points={Array.from(
            { length: 85 },
            (_, j) => river(j * 5 - 220) + "," + (j * 5 - 220),
          ).join(" ")}
        />
        {streets.map((a) => (
          <path key={a} d={`M${a} -215V190`} stroke="#fff0c8" strokeWidth="6" />
        ))}
        {bridges.map((a) => (
          <path key={a} d={`M-214 ${a}H214`} stroke="#fff0c8" strokeWidth="7" />
        ))}
        {bridges.map((z) => (
          <rect
            key={"bridge" + z}
            x={river(z) - 9}
            y={z - 4}
            width={18}
            height={8}
            fill="#bd8350"
            stroke="#fce8c9"
          />
        ))}
        {houses.map(({ x, z, name }, i) => (
          <g key={i}>
            <rect
              x={x - 4}
              y={z - 4}
              width="8"
              height="8"
              fill={name ? "#ad5341" : "#bc9674"}
            />
            {name && !mini && (
              <text x={x} y={z - 6 - (i % 3) * 9}>
                {name}
              </text>
            )}
          </g>
        ))}
        {bikes.map(([x, z]) => (
          <circle key={x + "," + z} cx={x} cy={z} r="4" fill="#32767d" />
        ))}
        <text x={port[0]} y={port[1]}>
          Balloon
        </text>
        {!mini &&
          [
            ["Cedar Ridge", -10, -186],
            ["Fields", -135, -75],
            ["Station Road", 135, 5],
            ["Shell Beach", 0, 184],
            ["Square", 0, 39],
          ].map(([s, x, y]) => (
            <text key={s} x={x} y={y} style={{ fontSize: 11 }}>
              {s}
            </text>
          ))}
        {secrets.map(
          ([x, z, n]) =>
            state().s.found.includes(n) && (
              <text key={n} x={x} y={z}>
                {n}
              </text>
            ),
        )}
        {g.way && (
          <circle
            cx={g.way[0]}
            cy={g.way[1]}
            r={w * 0.018}
            fill="#db6433"
            stroke="white"
          />
        )}
        <path
          d="M0 8L-5 -5L0 -3L5 -5Z"
          transform={`translate(${pos.x} ${pos.z}) rotate(${(-g.face * 180) / Math.PI}) scale(${w / 276})`}
          fill="#233e33"
          stroke="white"
        />
      </svg>
      {!mini && (
        <>
          <div className="flex justify-center gap-2">
            <button onClick={() => zoom(0.7)}>
              <Plus />
            </button>
            <button onClick={() => zoom(1.4)}>
              <Minus />
            </button>
            <button onClick={() => view([pos.x, pos.z, 130])}>
              <Crosshair />
            </button>
            <button onClick={() => (g.way = null)}>
              <MapPinOff />
            </button>
          </div>
          <small>Drag to pan · Click to pin · Blue dots mark bikes</small>
        </>
      )}
    </div>
  );
}
