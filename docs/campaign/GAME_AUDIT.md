# Komorebi · campaign feasibility audit

**Decision:** retain the current valley, controller and presentation. Introduce persistent story facts and explicit control ownership before building cinematic content. The inspected game is a client-only exploration experience. No campaign, ability progression, supernatural creature AI, quest graph, puzzle state engine, cinematic timeline or ending resolver was found.

## Reading guide

- [Existing architecture](EXISTING_ARCHITECTURE.md) maps the stack, source, component and frame flow.
- [Landmark registry](WORLD_LANDMARKS.md) identifies actual anchors, occupants and prospective scene uses.
- [System capabilities](SYSTEM_CAPABILITIES.md) covers the player, NPCs, pet, environment and interaction inventory.
- [Campaign architecture](CAMPAIGN_ARCHITECTURE.md) proposes a client-side extension and compatibility strategy.
- [Technical risks](TECHNICAL_RISKS.md) ranks failure modes and describes profiling work.
- [Verification and handoff](PROGRESS.md) records commands, measured performance, limitations and next steps.

## Existing baseline

At revision b23fed2 the game has 67 building records, eight named interiors, eight district labels, three river crossings, six bike starts, one balloon port, 17 outdoor people and two room-only hosts. The avatar, companion and weather are configurable. There are eight discoverable places. Ordinary play has no required objectives, combat, health or failure economy. Preserve this as a supported way to play.

The strongest reuse points are the existing camera branches, human pose API, procedural scene composition, geographic functions, simple prompt lists, atmospheric updater and SVG map. Their internal state is distributed across closures. A new story flag cannot by itself lock an action, hide a batched prop, disable collision or stop scene time. Address these boundaries first.

## Current save contract

src/saves.ts owns one JSON item in browser localStorage under **komorebi.v1** per origin. No IndexedDB, account, remote service, recording log, backups, save slots or migrations were found. Changing host or port can make an existing save appear absent.

| Field | Stored now |
|---|---|
| version | Numeric 1 only |
| x, z, yaw, face | Horizontal return coordinates and orbit/actor angles. Height is recomputed |
| district | Derived via layout.district at write. Not authoritative on load |
| s identity | name, style, gender, hair, skin, coat, bag, pet, buddy |
| s environment | hour, weather, auto, speed, random |
| s preferences | master, music, ambient, effects, quality, invert, sensitivity, zoom, mini, stats |
| s progress | found, a string array of discovery display names |

read catches storage and parse failures. It requires finite coordinates and angles, safe coordinates, matching types for every key in defaults, finite numeric values, a string array, valid quality, speed 0.25–8, sensitivity 0.3–2, hour in [0,24), zoom 2–15 and volumes 0–1. It does not validate all strings against enums, test solid overlap or distinguish missing data from unsupported versions in its return value. Adding required fields to defaults can silently break v1 loading.

save skips Welcome and Photo. Indoor position uses rooms.outside, but yaw and face are current values. Balloon and unsafe positions use port. No active interior, mounted state, avatar Y, pitch, pet transform, lamp, seat, waypoint, NPC state, dialogue, action timer, weather deadline or vehicle location is stored. start restores an outdoor pose, resets transient fields including pitch to 0.17 and immediately saves. A fresh journey retains the current profile with discoveries cleared, hour 15 and Clear weather. reset confirms before removing the key.

UI schedules a 15-second interval and pagehide save outside the title flow, plus manual save and return-to-title writes. Title settings and character confirmation also write the key directly. Audit all writers before migrating. A future sequence lasting more than one save interval risks capturing an invalid intermediate pose unless explicitly guarded.

## Experience observed

Edge showed the player and pet facing the plaza fountain, legible shop identities and a clear clock silhouette. At night the warm lights provided visible landmarks. The café had a host and an immediate exit prompt. The balloon view exposed much more of the terrain simultaneously. Use the same familiar framing for a subtle anomaly and allow players to opt out. These are art-direction observations, not evidence of an existing story layer.
