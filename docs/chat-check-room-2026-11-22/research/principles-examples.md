# Seven inspected animation worked examples

Seven distinct worked examples. The two Becker entries are separate official videos with different concrete exercises, each counted once. No single compilation is counted by its number of principles.

Research scope: Research only. No application code, assets, Git state, publication, or deployment changed. Recommendations refer to the existing v6 foreground leaf/twig rig over the static canonical canopy.

Inspection limits: Animation Mentor article prose was available through web reading; browser access to the main blog could be Cloudflare-blocked, while direct official illustrations loaded. The linked Sir Wade Vimeo example was privacy-blocked and is not counted. A Nathaniel Seymour video seek failed; it is not counted. Richard Williams and Pixar in a Box catalog descriptions were located but their worked media were not inspected and are not counted. No external artwork was imported into the site.

## 1. Three frame-1-to-frame-17 spacing charts

Creator: **Kevin Koch / Animation Mentor**. [Primary source](https://www.animationmentor.com/blog/slow-in-and-slow-out-the-12-basic-principles-of-animation/).

Actual inspected media: [asset 1](https://www.animationmentor.com/wp-content/uploads/2017/06/SloInSloOut.jpg).

**Observed:** Read the article and inspected its actual spacing drawing. Three charts use the same numbered endpoints but different clustering of intermediate marks: symmetric, slower departure, and a much quicker arrival. This is a worked timing drawing, not an inspected moving clip.

**Moves, holds, and limits:** The drawing specifies progressive spacing; it does not show an object, fixed root, overlap, or a loop.

**Visual density:** Sparse timing marks make unequal spacing easy to compare.

**Lesson:** An equal total duration can still have a different acceleration profile. Smoothness requires meaningful progression of spacing.

**Concrete v6 application:** For the v6 foreground rig, author a gust envelope with a quiet interval, progressive departure, a readable bend, and shrinking recovery. Track native-pixel tip positions to reject one-frame speed spikes. Keep the canonical canopy static. Change the generated poses and exposure plan; do not reorder existing cels.

**Inspection level:** Primary article read; actual static illustration inspected in isolated Playwright browser. No source video claimed.

## 2. Bouncing-ball and rotating-arm arc drawing

Creator: **Anthony Wong / Animation Mentor**. [Primary source](https://www.animationmentor.com/blog/arc-the-12-basic-principles-of-animation/).

Actual inspected media: [asset 1](https://www.animationmentor.com/wp-content/uploads/2017/06/Image-1-Arc.jpg).

**Observed:** Read the article and inspected the actual illustrated ball-and-arm example. Diminishing ball bounces follow connected curved paths above a held ground. Three hand orientations follow a curved sweep. These are static drawn positions, not live playback.

**Moves, holds, and limits:** The ball changes height; the ground holds. The arm drawing presents a sweep; no loop or overlap timing is established.

**Visual density:** The path and few key positions remain readable.

**Lesson:** Track the visible extremity along an intentional curve; a smooth control value alone does not prove a smooth visible path.

**Concrete v6 application:** Trace selected v6 leaf tips and midrib bends through chronological poses. Hold each twig root, use a small arc around its support, and make recovery continue coherently through the loop boundary. Inspect pixel-quantized tip paths so contour steps do not become lateral jitter. Do not move the entire canonical canopy.

**Inspection level:** Primary article read; actual static ball/arm drawing inspected in isolated Playwright browser. Embedded film examples were not counted.

## 3. Head with a flexible antenna: follow-through, overlap, and drag

Creator: **Alan Becker / verified AlanBeckerTutorials channel**. [Primary source](https://www.youtube.com/watch?v=4OxphYV8W3E).

Actual inspected media: [asset 1](https://www.youtube.com/watch?v=4OxphYV8W3E).

**Observed:** Inspected muted normal-playback samples around 00:20–00:41 of the separate follow-through tutorial. A moving head carries a curved antenna with a ball tip; labelled comparisons show different tip positions and lag relative to the head. Red guides compare the attachment-to-tip relationship.

**Moves, holds, and limits:** The antenna stays attached while its curve and tip respond differently from the driving head. The sampled passage is explanatory, not a verified seamless loop.

**Visual density:** One appendage isolates the cause and response.

**Lesson:** The attachment drives the action; flexible extremities respond later and continue through a reversal.

**Concrete v6 application:** Make a small number of v6 sprays legible before adding more. Separate twig bending, petiole response, midrib curvature, and final tip turn. Give distal parts a short delayed peak and smaller settling response, with fixed root and persistent leaf identity. Preserve canonical depth and avoid lockstep leaf motion.

**Inspection level:** Actual official video playback sampled at approximately 00:20–00:41; screenshots inspected. Not the full 2:32 video and not twelve examples from the compilation.

## 4. Sebastian: two contrasting line-of-action poses

Creator: **Jay Jackson / Animation Mentor; his animated scene from The Little Mermaid**. [Primary source](https://www.animationmentor.com/blog/solid-drawing-the-12-basic-principles-of-animation/).

Actual inspected media: [asset 1](https://www.animationmentor.com/wp-content/uploads/2017/07/Sebastian01.jpg), [asset 2](https://www.animationmentor.com/wp-content/uploads/2017/07/Sebastian02.png).

**Observed:** Read Jackson’s explanation and inspected both actual annotated Sebastian images. One pose follows a tall curved action line; the other spreads into a low horizontal curve. The claws, torso, and face support a coherent whole-body pose rather than an unchanged silhouette moved elsewhere.

**Moves, holds, and limits:** Two posed drawings were compared. Their intermediate spacing, attachment registration, overlap timing, and loop were not observed.

**Visual density:** The yellow action curve exposes the main gesture despite detailed character drawing.

**Lesson:** A new pose should change the form coherently, with readable silhouette and depth.

**Concrete v6 application:** Draw a few explicit v6 leaf key shapes: broad light-facing blade, curved bend, narrow edge-on turn, and partial underside. Change near/far lobe overlaps and the visible surface plane while keeping blade identity and attachment. Use action curves to unify each spray; do not merely rotate the same contour.

**Inspection level:** Primary creator article read; actual pair of annotated still drawings visually compared in isolated Playwright browser. No continuous scene playback claimed.

## 5. Blimp versus jet: different spacing establishes different motion

Creator: **Alan Becker / verified AlanBeckerTutorials channel**. [Primary source](https://www.youtube.com/watch?v=BarOk2p38LQ).

Actual inspected media: [asset 1](https://www.youtube.com/watch?v=BarOk2p38LQ).

**Observed:** Inspected muted normal-playback samples around 00:20–00:27 in the separate timing tutorial. A blimp and jet traverse the screen with differently spaced ghosted positions. Later samples at roughly 00:40–00:46 showed a head movement and begin/end timing markers. Only this blimp/jet worked comparison is counted here.

**Moves, holds, and limits:** Aircraft travel across a plain held background; no fixed joint, appendage overlap, or seamless loop is demonstrated in the sample.

**Visual density:** Ghosted drawings are an analysis aid, not finished-scene detail.

**Lesson:** Spacing and duration establish perceived mass and energy; more drawings alone do not create a calmer action.

**Concrete v6 application:** Give the room a calm gust rhythm: a longer quiet phase, short coherent response, and restrained recovery. Use denser poses only where curvature or orientation changes require them. Judge one live five-second cycle at room scale before increasing frame count; keep trails and analysis marks out of the runtime.

**Inspection level:** Actual official video playback sampled at approximately 00:20–00:27 and 00:40–00:46; screenshots inspected. Not the full 2:42 video.

## 6. Krita’s four-frame drawn walk cycle

Creator: **Krita Documentation / Krita contributors**. [Primary source](https://docs.krita.org/en/user_manual/animation.html).

Actual inspected media: [asset 1](https://docs.krita.org/en/_images/animation_walkcycle_2021_4_frames.gif).

**Observed:** Read the worked walk-cycle instructions and inspected live GIF samples showing bent passing legs and extended contact poses over a fixed ground line. The instructions build opposing leg phases and erase conflicting lines to clarify which leg is in front. The GIF was sampled repeatedly; its individual encoded frames were not extracted.

**Moves, holds, and limits:** The body and legs change pose while the ground holds. The cyclic example repeats; no leaf-like fixed root is implied.

**Visual density:** Simple line drawing makes pose and front/back order clear.

**Lesson:** Key poses, onion comparisons, and explicit overlap order should precede drawing cleanup.

**Concrete v6 application:** Block the v6 leaf action in sparse silhouette poses first. Compare adjacent and opposite extremes using persistent IDs; clarify which blade or lobe passes in front. Draw new intermediate contours where that order changes. Inspect the last-to-first pair as an ordinary adjacent pose pair over the unchanged canopy.

**Inspection level:** Official worked instructions read; actual four-frame GIF viewed through multiple live normal-playback samples in isolated Playwright browser.

## 7. Aseprite’s ball on a curved slope: onion-skin comparison

Creator: **Aseprite Documentation / Igara Studio**. [Primary source](https://aseprite.org/docs/onion-skinning/).

Actual inspected media: [asset 1](https://aseprite.org/docs/animation/enable-onion-skinning.gif).

**Observed:** Read the official instructions and sampled the actual UI GIF repeatedly. A small white ball occupies different positions on an orange curved slope. At one selected timeline frame, gray neighboring ball positions are visible on either side; later samples show the current ball lower on the curve.

**Moves, holds, and limits:** The slope holds while ball positions change. The sample demonstrates neighboring-frame reference, not attachment mechanics or a verified seamless action loop.

**Visual density:** Only a small number of neighboring silhouettes are overlaid.

**Lesson:** Neighboring frames expose path and spacing errors that unique frame hashes cannot reveal.

**Concrete v6 application:** Add an authoring-only comparison of v6 leaf contours at frames n−1, n, and n+1, plus the 59→0 boundary. Mark the same root and tip and distinguish near/far surfaces. Reject popping lobes, changing leaf count, root drift, and unrelated pixel sparkle. The runtime still displays exactly one clean cel.

**Inspection level:** Official documentation read; actual onion-skin UI GIF sampled in normal live playback in isolated Playwright browser.

## Practical changes to carry into the next drawing pass

- Reduce the foreground study to a few readable sprays before adding density; retain the canonical canopy and all substantial supports as the visual baseline.
- Establish a fixed root, a small curved twig path, a delayed petiole, and a later tip turn. A single gust should explain their relationship.
- Author contrasting key forms with changed contour, overlap, and front/back plane. Use persistent identities across every newly drawn cel.
- Design quiet time and recovery spacing deliberately. Increasing frame count or reordering existing frames does not repair a weak action.
- Compare native-pixel silhouettes and tip paths, neighboring cels, and the loop boundary, then judge a complete live cycle at actual room scale.
