# Komorebi · Visual review

Open art-review.html locally to compare the same four cameras. The title menu and HUD are intentionally hidden in these captures. The square still opens onto the same buildings and the fountain remains the origin.

## What changed

| Area | Initial read | Direction |
| --- | --- | --- |
| Architecture and proportions | One hip roof and repeated bays made a bakery, home and apartment look alike. The side walls were mostly blank. | Differentiate street silhouettes with a timber gable, dormers, tiled hips and rooftop terraces. Retain the existing door and floor heights. Carry lintels, side frames, sills and gutters around corners. |
| Color and light | Large patches of pink, yellow green and red competed for attention. Narrow shadows made figures look suspended. | Repeat dark pine, fired clay and ivory trim. Use darker lower foliage and softer pink highlights. Combine cool fill with warm direct light, filtered sun shadows and a soft contact patch. |
| Ground and depth | Bare lawns met flat roads at hard lines. Large rounded hills closed off the skyline. | Use smaller paving, slate borders, low curbs, stoop paths, meadow tones and subtly uneven grassland. Keep the road bed and thresholds clear. Layer irregular ridges beyond the valley. |
| Characters | Shoes hung from rigid legs. Hair and bag read as spheres. | Give the traveller a slightly smaller head, collar, shoulder straps, bag clasp, layered fringe, highlighted eyes, trouser cuffs and sneakers. Blend knee and ankle motion with stride, add a brief landing compression and counter-rotate the head and shoulders. |
| Density and storytelling | Identical window flowers and low tree crowns hid the shops. The tables lacked seats. | Lift crowns, vary cluster color, give plants a box or bed, add cooling loaves, chalkboards, potted stock and chairs. Preserve open space on the walking routes. |
| District identity | Similar façades and sparse roadside detail made location hard to read. | Contrast cottage hedges and shutters with boulevard trees and apartment balconies. Add reeds and lily pads beside the water, a timber gallery and bales at the mill, a lantern gallery and beach path by the lighthouse, and flowers at the launch deck. |

## Maintenance

- masonry.ts generates structural and close-up façade details plus locally painted paving. square.ts supplies the fountain, paving inlays, shop props and clock trim.
- gardens.ts builds crowns, flower clusters and contact shadows. landscape.ts samples the same elevation function as movement and uses narrower terrain cells near the river. landmarks.ts owns the skyline and district props.
- World batches retain shared geometries. Smaller trim cells disappear earlier, while distant rounded batches use the simpler polyhedron. The fountain uses a single instanced particle mesh. Static character parts merge separately for each articulated joint.
- To repeat the review with Vite running on port 5173, use node art-review.mjs review plaza lane portrait evening bank town shop mill light city woods run. The first argument is the filename prefix. Keep before images unchanged.

## Remaining review

Some roof modules, shop window arrangements and apartment footprints still repeat. Wind and camera-dependent canopy cutaways can expose individual branch ends. The busiest views can still have occlusion from pedestrians and small props. The current contact shadows approximate grounding and the gait uses joint rotations without foot IK. The automated route samples specific positions, so continuous play on the intended laptop remains the best check for movement, pop-in and sustained performance.
