# Valley registry

**Coordinates are existing. IDs and scene ideas are proposals.** Current objects use names, tuple order or closures. No persistent landmark identifiers exist. Values are (X,Z) in map units treated as metres, +X east, +Z south, +Y up. Evaluate src/layout.ts height(x,z) for ground. A pivot inside a solid is unsuitable for teleportation. Check Runtime.free and camera clearance separately.

## Existing geography

- safe requires |X| < 218 and −218 < Z < 191, with an extension for |X| < 1.9 to Z < 200. Main envelope 436 × 409, minus the river and obstacles. Recovery at ±220 is a separate guard. The rendered landMesh spans −265..265 by −252..194, 124 × 162 subdivisions, denser across the river. The seabed and peripheral ridges are scenery.
- height blends a northern climb between Z −103 and −188 reaching 23 + 8 cos(X/47), low rolling meadows masked around roads, buildings and fields, and a 1.6 m beach descent from Z 169 to 191. The visual grid also cuts the channel and subtracts 0.061 m. Locomotion uses the analytic function. No volume underneath is authored.
- Roads follow X −158, −94, 0, 96, 160 and Z −94, 0, 94. Paths parallel river(Z) at ±10. Willow River follows X = 49 + 12 sin(Z/33), drawn in 2-unit segments to the sea. safe rejects |X − river| ≤ 7 except within 3.6 of a crossing latitude. Water is graphical, with no swimming. The secret pond is a local prop.
- district resolves in order. Shell Beach Z > 145, Cloud Hill Z < −116 and X > 65, Barley Fields X < −72 and Z < −55, Cedar Ridge Z < −110, Willow River within 20 of centerline, East Station X > 65, Garden Lane X < −42, else Fountain Square. These labels are broad. Firefly hollow is classified as Fountain Square.
- src/world.ts build uses seed 31, ordered placement and exclusion zones. North mixes conifers and deciduous crowns with a planted central trail. src/gardens.ts and src/landscape.ts use their own seeded detail. src/landmarks.ts ridges supplies distant layers. A tree index can change when generation order changes.
- src/layout.ts house records carry x,z,name,floors. There are 67. Besides the eight below, western X {−181,−143,−112,−76,−53} × Z {−42,−11,23,55,81} gives 25 one/two-storey homes. Eastern X {80,115,140,181,201} × Z {−71,−20,24,68,112} gives 25 three-to-five-storey buildings. Six low houses use X {−180,−128,−67} × Z {−104,133}. Three others are (21,142), (26,20), (−26,20). build and masonry.elevation add façades, roofs and windows. Typical building collider footprint is 8.4 × 7.

## Named exteriors and entry triggers

Doors in src/world.ts use Z + 4.35. src/rooms.ts creates one active room at a time. Its doorway is a transition.

| Suggested ID | Exact name | Center | E anchor | Possible campaign use |
|---|---|---|---|---|
| shop.bakery | Bakery | −13,−16 | −13,−11.65 | Dawn witness |
| shop.cafe | Café | −2,−18 | −2,−13.65 | Safe reunion with Sora |
| shop.library | Library | 10,−17 | 10,−12.65 | Compare texts, concealed archive entrance |
| shop.flowers | Flowers | 21,−16 | 21,−11.65 | Bloom order puzzle |
| house.home | Home | −24,−15 | −24,−10.65 | Optional prologue, rest checkpoint |
| transit.station | Station | 179,82 | 179,86.35 | Departure choice or tunnel portal |
| ridge.cabin | Cabin | −32,−159 | −32,−154.65 | Diary, flashback |
| shore.lighthouse | Lighthouse | −63,165 | −63,169.35 | Beam puzzle and ending shot |

## Outdoor anchors

Source is src/world.ts unless noted. Visual features do not automatically expose actions.

| Proposed ID | Existing point | X,Z | Possible use |
|---|---|---|---|
| square.spawn | Start and recovery | 0,10 | Establish ordinary world before any divergence |
| square.fountain | Basin | 0,0 | Reflection, changed-world comparison |
| square.clock | Tower body | 5,−21 | Time anomaly. Hand pivots (5,10,−19) in XYZ |
| river.north | North bridge | 45.533,−94 | First crossing |
| river.middle | Central bridge | 49,0 | Encounter framed across water |
| river.south | South bridge | 52.467,94 | Return route |
| field.mill | Windmill | −105,−86 | Align blades with sun |
| field.plots | Six farm plots | X −185/−130/−68 × Z −76/−120 | Footprint puzzle |
| ridge.gate | Red trail gate | 0,−183 | Transition into altered forest |
| hill.launch | Balloon port | 151,−161 | Aerial reveal. Terrain Y ≈11.44 |
| shore.pier | T-head / feeding | 0,199 / 0,188 | Quiet epilogue |
| shore.fire | Campfire | 15,183 | Companion scene |
| transit.track | Visible rails | 178,91 | Time loop clue |
| bike.01–06 | Parking in layout.bikes | (−4,9), (−94,8), (96,8), (−154,−87), (0,155), (145,−155) | Starting positions only |

## Existing secret triggers

src/layout.ts secrets stores [x,z,name,message]. Y below is height at trigger, rounded. src/world.ts checks radius <5, on foot outside, and appends the display name to s.found. Journal and Atlas consult these names. The plot must not assume prior discovery equals a story decision.

| Suggested ID | Saved label | X,Z | Y | Existing feature → proposed use |
|---|---|---|---|---|
| memory.cedar | Cedar cabin | −32,−154 | 18.93 | Cabin approach → diary scene |
| memory.cherry | Old cherry | −86,118 | 0.24 | Tall blossom → guardian memory |
| memory.firefly | Firefly hollow | 16,−66 | 1.05 | Light garden → night signal |
| memory.glass | Glass beach | −142,181 | −0.87 | Rock passage → echo encounter |
| memory.swing | Cloud swing | 118,−184 | 16.43 | Moving seat → paired timeline |
| memory.stars | Star terrace | −189,106 | 0.44 | Platform and bench → stargazing |
| memory.pond | Lantern pond | −50,−80 | 0 | Lanterns → sequence puzzle |
| memory.falls | Crystal falls | 39,−193 | 28.40 | Rock arch and cascade → hidden descent |

There is no traversable underground level, active train tunnel, guardian or alternate reality. A future underground scene needs its own space and collision policy. For a nonviolent guardian climax, stage an optional instance inspired by the broad field near (−90,−54) or Glass beach. Survey sheep, fences, trees and exits first. Avoid blocking roads or forcing combat. A changed square can reuse the normal camera framing with only a few altered props.

## NPC registry

src/layout.ts people indices are zero-based. X,Z are route centers. Roles are dialogue or prop interpretations, not stored occupations. Proposed IDs use npc. plus the lowercase name.

| Index | Name | X,Z | Observed cue |
|---|---|---|---|
| 0 | Mio | 3,7 | Bread, peach tarts, reading pose |
| 1 | Aki | −7,−4 | Sketches clock and shadows |
| 2 | Jun | 9,−10 | Reader, library spine hint |
| 3 | Fumi | 18,−8 | Flowers opening after dusk |
| 4 | Tomo | −20,−6 | Welcoming neighbor, waves |
| 5 | Hana | −92,4 | Neighborhood trees and rain |
| 6 | Otto | −158,−36 | Bicycle rounds |
| 7 | Mae | −100,−90 | Mill memories |
| 8 | Ivo | −158,−92 | Wheat and bread |
| 9 | Rei | 39,7 | Fishing and cave hint |
| 10 | Kai | 60,94 | Bridge echoes |
| 11 | Luna | 96,−4 | Photographer |
| 12 | Ben | 179,89 | Visitor who stayed |
| 13 | Pia | 147,−159 | Flight guide |
| 14 | Nori | −60,174 | Lighthouse and beach clue |
| 15 | Suzu | 3,179 | Waves and shells |
| 16 | Ena | 1,−145 | Forest and old diary clue |
| room | Sora | Café local 2.9,−3.36 | Café host |
| room | Emi | Library local 2.9,−3.36 | Librarian, green book clue |

Host mesh XYZ is (602.9,0.12,−3.36). Both use the same physical coordinates in separate rooms. See [system capabilities](SYSTEM_CAPABILITIES.md) for exact action anchors.
