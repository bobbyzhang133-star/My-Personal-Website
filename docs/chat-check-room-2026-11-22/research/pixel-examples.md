# Pixel artist animation study — November 22, 2026

Seven distinct animation examples/tutorials were inspected from primary creator sources. The two Saint11 entries are distinct instructional GIFs, not two labels for one example. This is study only: no source artwork, sprite, texture, code or purchased asset was incorporated.

Inspection method: creator pages were opened with web search/open. GIF content was then loaded in the isolated Playwright `pixel-study` context, decoded with Chromium ImageDecoder and rendered into temporary comparison sheets for visual inspection. This is **frame-sequence inspection**, not a claim that tutorial videos were watched. One live SLYNYRD GIF screenshot was also inspected. Temporary comparison images reside under `/tmp/pixel-*.png`; they are research scratch files, not runtime assets or committed deliverables. Only the two requested report files were authored in this study directory. The isolated browser context was closed without closing another agent's page.

## Existing v6 baseline inspected

Read `artifacts/window-anchored-v6-qa/README.md` and `public/portfolio/assets/room/window-foliage-v6/foliage-rig.json`; visually inspected `artifacts/window-anchored-v6/whole-cel-04.png` and `leaf-form-native.png`. V6 is an opaque, unchanged 628×304 canonical deeper canopy plus a foreground rig with 18 anchored sprays, 144 persistent leaves, 60 cels at 12 fps over five seconds. This inspection supports applications to that actual structure; it is not a fresh motion-quality verdict on v6.

The still shows repeated small leaf rosettes whose isolated sharp edges differ from the deeper canopy's broad, irregular connected clusters. The next candidate should preserve the approved background, woody supports and window registration while improving foreground grouping and explicitly readable local bending/turning. The application notes below are design inferences from the references, not statements made by those creators about this site.

## 1. Pixelblog 33 — Wind Effects: foliage waving and rustling

Creator: **Raymond Schlitter / SLYNYRD**. [Primary source](https://www.slynyrd.com/blog/2021/7/16/pixelblog-33-wind-effects) · [Inspected GIF](https://images.squarespace-cdn.com/content/v1/551a19f8e4b0e8322a93850a/1627441436017-56TD6KJGMBPKWDXNCJ1M/90-Foliage.gif).

- **Inspection:** Primary article read; live GIF screenshot plus decoded GIF frame inspection. No video watched.
- **Evidence:** Inspected the full instructional card, six widely spaced full-card samples, and detailed waving/rustling panels at frames 0–11 and 255. Original GIF is 1024×1024, 256 encoded frames at 100 ms; the article describes the underlying waving action at 200 ms per pose and rustling as a four-frame action. The long instructional GIF container is not the underlying action's unique pose count.
- **Moves / holds:** Separate canopy lobes respond in sequence; nearby rustling leaves dip successively in a directed flow. Tree base/trunk and composition remain registered.
- **Identity:** The tree remains one recognizable canopy; local peaks and leaf groups correspond across poses rather than being replaced by unrelated noise.
- **Spacing, timing and loop:** A short low-amplitude spatial cycle is made legible by phase offsets. Neighbor-to-neighbor delay conveys a shared wind direction.
- **Lesson:** A gust should travel through a group. Independent sine motion on every leaf loses the cause-and-effect relationship.
- **V6 application:** For v6's 18 foreground sprays, assign spatially related phase families and drive neighboring leaf turns in sequence while retaining fixed roots and the canonical deeper canopy. Keep actual contour/plane changes after the group timing is established.
- **Avoid:** Do not stop at moving identical canopy cutouts; do not sway all 144 leaves in lockstep or add unrelated falling particles.

## 2. Fabric / Flags

Creator: **Pedro Medeiros / Saint11**. [Primary source](https://saint11.art/img/pixel-tutorials/Fabric.gif) · [Creator gallery](https://saint11.art/blog/pixel-art-tutorials/) · [Inspected GIF](https://saint11.art/img/pixel-tutorials/Fabric.gif).

- **Inspection:** Primary creator tutorial GIF decoded and inspected as frame sequence; no timed playback or video claim.
- **Evidence:** Read the complete 512×512 tutorial card. Inspected full frames 0,10,20,30,39 and enlarged flag/cloak crops at 0–10 and 39. The GIF contains 40 encoded frames; inspected exposures are 120 ms.
- **Moves / holds:** The flag's contour, fold and shadow travel away from its attachment; the cloak hem and interior folds vary while the character's underlying structure remains recognizable. Flag attachment/pole and character stance provide anchors.
- **Identity:** The red flag stays a continuous surface with consistent ends, rather than a sliding textured rectangle.
- **Spacing, timing and loop:** Adjacent drawings show a moving crest progressing across the cloth, with different parts reaching bends at different times.
- **Lesson:** The moving outline and its internal dark/light planes must describe the same deformation.
- **V6 application:** Treat a broad v6 leaf as an attached flexible surface: its petiole stays connected, its free end bends, and its underside grows coherently from the far edge as the leaf cups or turns.
- **Avoid:** Do not paste a fixed highlight over a changing leaf outline, pulse all edges together, or copy cloth-sized flapping amplitude into a gentle tree breeze.

## 3. <1 Pixel Movement

Creator: **Pedro Medeiros / Saint11**. [Primary source](https://saint11.art/img/pixel-tutorials/Subpixel.gif) · [Creator gallery](https://saint11.art/blog/pixel-art-tutorials/) · [Inspected GIF](https://saint11.art/img/pixel-tutorials/Subpixel.gif).

- **Inspection:** Primary creator tutorial GIF decoded and inspected; all 17 face-detail frames compared, plus full-card samples. No video watched.
- **Evidence:** Inspected the complete 512×512 tutorial at frames 0,4,8,12,16 and enlarged face-detail crops for all frames 0–16. GIF: 17 frames, inspected exposures 100 ms. Visible examples include interior features moving before a silhouette, small line-break changes and light motion within mostly stable shapes.
- **Moves / holds:** Selected interior clusters and boundary steps change gradually; examples retain a mostly stable overall contour. Most of the silhouette or supporting shape can remain still while an interior feature conveys subtle motion.
- **Identity:** Features remain recognizable; the changes belong to one object rather than random color substitutions.
- **Spacing, timing and loop:** Subtle movement is distributed between cluster changes instead of demanding a whole-pixel translation of the entire object at every step.
- **Lesson:** At native resolution, localized structural pixel changes can soften a turn without increasing whole-leaf displacement.
- **V6 application:** For a 7–10 pixel v6 leaf, reserve small cluster changes for its narrowing edge or growing reverse plane and keep most of its mass stable between neighboring cels. Use this after establishing valid leaf poses.
- **Avoid:** Do not interpret subpixel animation as blur/crossfade, change every leaf's palette each frame, or use tiny interior sparkles to conceal an unchanged silhouette.

## 4. Tree Animated — five seasonal tree preview

Creator: **ToffeeCraft**. [Primary source](https://toffeecraft.itch.io/tree-animated-forest) · [Inspected GIF](https://img.itch.zone/aW1nLzE4MDAzMTU3LmdpZg==/original/w304ij.gif).

- **Inspection:** Creator description read; two actual preview GIFs decoded and visually inspected. Fresh access succeeded, superseding the earlier project's reported preview 404.
- **Evidence:** Inspected 600×250 five-tree preview at frames 0,1,2,4,8,12,15 and the 315×250 scene preview at the same frames. Both contain 16 frames at 100 ms (1.6 seconds). The creator states the tree sprites are 64×64 with 16 frames.
- **Moves / holds:** Canopy outlines, small internal leaf clusters and local shading vary; scene-preview small plants also change. Tree bases, ground, rocks and composition stay registered in the inspected samples.
- **Identity:** Each seasonal tree keeps its recognizable bulk and color family; coherent broad masses contain smaller details.
- **Spacing, timing and loop:** A modest 16-frame action adds local changes without requiring a large camera or whole-scene movement.
- **Lesson:** The broad canopy grouping should remain readable while a small number of leaf details provide a second scale of movement.
- **V6 application:** Replace the visual regularity of v6's evenly repeated small lobed leaves with several overlapping, irregular foreground masses containing a few individually readable turning leaves. Preserve every spray's root and the existing static underpainting.
- **Avoid:** Do not copy these sprites or their palette; do not add detail uniformly to every leaf or mistake a different top-down tree design for the Room's approved branch silhouette.

## 5. Animated Trees — actual wind variant

Creator: **Heosphorus**. [Primary source](https://heosphorus.itch.io/animated-trees) · [Inspected GIF](https://img.itch.zone/aW1nLzI5MDE1ODM0LmdpZg==/original/qwf7za.gif).

- **Inspection:** Creator page read; actual wind GIF's complete 16-frame sequence inspected, with separate rotation previews also inspected for distinction. No video watched.
- **Evidence:** Inspected all wind frames 0–15 as a 4×4 contact sheet. Wind GIF display size is 256×256, 16 frames at 100 ms (1.6 seconds). Other examples on the same page visibly rotate or grow; those were not mislabeled as wind.
- **Moves / holds:** Upper leaf groups change contour and lean; exposed tips respond differently from lower dense masses. Detached specks are also present in this source. The trunk base remains registered while the foliage changes above it.
- **Identity:** The bright upper crown and darker lower lobes remain identifiable across every frame.
- **Spacing, timing and loop:** A small repeating action preserves the tree's center of support; the final and first frames remain close in overall placement.
- **Lesson:** Keep the support stable and let the flexible, exposed portions carry the readable motion.
- **V6 application:** Use v6's fixed woody supports as unquestioned anchors, then concentrate larger shape change near selected spray tips. Keep lower or sheltered leaf groups quieter and retain each leaf's persistent identifier.
- **Avoid:** Do not substitute a 360-degree rotation sequence for wind; do not import this example's floating specks or allow v6's woody anatomy to change.

## 6. Pixel Art Animated Tree Pack — conifer and broadleaf previews

Creator: **duckhue**. [Primary source](https://duckhue.itch.io/pixel-art-animated-tree-pack) · [Inspected GIF](https://img.itch.zone/aW1hZ2UvMzg2NjQ2MS8yMzA3MDMzNC5naWY=/original/TuQyFZ.gif).

- **Inspection:** Creator page read; complete six-frame sequences of three actual tree GIFs inspected. No video watched.
- **Evidence:** Inspected all frames 0–5 in three 640×640 preview GIFs. Conifer TuQyFZ.gif: 6×100 ms; broadleaf XFBkzd.gif and 77jfP3.gif: 6×200 ms. Source art is enlarged in the creator previews; it is a different, simpler style than the Room.
- **Moves / holds:** The conifer's tiers change relative bend; broadleaf crowns and upper branches lean and change contour while their lower roots remain placed. The base of each trunk remains in one place.
- **Identity:** Large crown lobes and tier count remain legible throughout the six poses.
- **Spacing, timing and loop:** Six deliberate poses can communicate one clear bend-and-return; multiplying frame count is not a substitute for distinct poses.
- **Lesson:** Design recognizable extremes before adding in-betweens, and preserve an intentional lobe structure through the turn.
- **V6 application:** For v6, first draw a few clear root/bend/tip-follow/recover key states at the actual Room scale. Use those to judge silhouette changes before filling its existing 60 cels.
- **Avoid:** Do not copy the exaggerated whole-crown lean into the Room, inflate the canopy on reversals, or treat v6's 60 unique frame hashes as proof of good motion.

## 7. Jungle Tileset 16×16 — Rogue Adventure environment previews

Creator: **ELV Games**. [Primary source](https://elvgames.itch.io/rogue-adventure-jungle) · [Inspected GIF](https://img.itch.zone/aW1hZ2UvMTcwNTIxNS8xMTk3MTI3OS5naWY=/original/5Z1%2BLh.gif).

- **Inspection:** Creator page read; two actual environment GIFs decoded and inspected, including a corrected undistorted native-size comparison. No video watched.
- **Evidence:** First 640×500 preview inspected at frames 0,1,2,13,26,39,52; it has 53 encoded frames, mixed 40/80 ms exposures and 3.52-second container duration. Second preview inspected at 0,1,2,15,30,45,59; it has 60 encoded frames with mixed 40/80 ms exposures. The page states 12 animation frames per tree; GIF container frame counts include other environment effects.
- **Moves / holds:** Tree crowns and local grass details change inside a dense forest; torch/rain/water effects have separate actions. Trunk roots, paths, rocks, bridge and scene framing remain stable.
- **Identity:** Repeated trees keep their crown groupings and shaded undersides, so a dense composition still reads as a forest rather than moving noise.
- **Spacing, timing and loop:** Motion is judged in a fully composed environment where neighboring trees overlap; the container's cadence reflects several effects, not a prescribed foliage frame rate.
- **Lesson:** Foliage must work in context at its intended scale, including overlapping stationary props and low-contrast neighbors.
- **V6 application:** Judge v6's foreground cluster density and motion on the 628×304 window and actual Room display, against the still deeper canopy. Keep architecture, cottage and large supports immovable while checking moving negative spaces and foreground occlusion.
- **Avoid:** Do not adopt the source's rain/torches, dark palette or top-down arrangement; do not let a clean isolated leaf test excuse a visibly disconnected foreground layer.

## Three most actionable changes

1. **Establish broad, irregular leaf groups before micro detail.** The persistent IDs in v6 are useful, but the visible design should read as a few connected sprays and overlapping masses, with selected identifiable leaves at the edges. Review silhouettes against the canonical canopy at actual display size.
2. **Make the gust's hierarchy visible.** Hold each root and substantial support; drive neighboring sprays in a related direction, let attached tips lag, and allow quieter foliage between passes. A common physical event should explain the phase offsets.
3. **Tie every surface change to the leaf's pose.** A turning leaf narrows, changes overlaps and shows a coherent reverse plane. Local cluster adjustments can soften native-pixel transitions, but cannot replace a real pose change or hide an unchanged cutout.

## Supplemental drawing references inspected, not counted among the seven

Saint11's [Vegetation Part 2](https://saint11.art/img/pixel-tutorials/Vegetation2.gif) and [Vegetation Part 3](https://saint11.art/img/pixel-tutorials/Vegetation3.gif) were read visually at frames 0,8,16,24,31. These are 32-frame construction/process cards, **not wind animation examples**. Part 2 demonstrates layered highlights/base/shadow and purposeful detail clustering. Part 3's large leaves use clear folds and dark/light sides; this is a useful shape/plane reference for widening v6's foreground grouping without uniform texture noise.

Heosphorus rotation and growth previews were also inspected to identify the actual wind variant. They were not counted as extra examples. ToffeeCraft's preview returned successfully in this fresh session; this record does not repeat the older project's 404 limitation.

No application code, public asset, Git, push, or deployment work was performed.
