# Vegetation animation study — 2026-11-22

Seven distinct worked demonstrations, counted once each; extra documentation URLs support the same example. Primary creator/technical sources only. No reference asset is reused.

Read the project AGENTS.md, drawn-environment-animation skill, v6 generator, rig/provenance and QA README. V6 retains 18 rooted sprays/144 leaves over fixed deeper scenery; twig bend, yaw and cup currently share one 5-second waveform. These are code observations, not a fresh browser quality or FPS audit.

Inspection levels below distinguish actual normal-playback samples from still diagrams. Media timestamps are reference navigation aids. Sources were read beyond search snippets.

## 1. Crysis main bending and leaf detail bending

Creator: Tiago Sousa / Crytek. [Primary source](https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis).

**Inspection:** Read prose/code; inspected still diagrams, no playback.

**Evidence:** Read sections 16.1–16.1.1. Figures 16-1–16-3 visibly separate whole-plant bend, per-leaf phase/stiffness masks, and differently paced edge versus whole-leaf waves.

**Lesson:** Separate the supporting motion from leaf-surface detail.

**Native application (proposal):** Give native twig bend and leaf turning distinct frequency bands; retain rooted geometry and orientation-dependent contour changes.

**Limit:** 3D deformation formulas are reference concepts; no bitmap deformation is proposed.

Visual material inspected: [1](https://developer.download.nvidia.com/books/gpugems3/16fig01.jpg), [2](https://developer.download.nvidia.com/books/gpugems3/16fig02.jpg), [3](https://developer.download.nvidia.com/books/gpugems3/16fig03.jpg).

## 2. EA/DICE procedural tree hierarchy and wind response

Creator: Renaldas Zioma / Electronic Arts, Digital Illusions CE. [Primary source](https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees).

**Inspection:** Read prose/algorithm; inspected still diagrams, no playback.

**Evidence:** Read sections 6.3–6.5. Figures 6-1–6-6 show connected branch hierarchy, contrasting stiffness curves, and different responses for windward, leeward and perpendicular branches.

**Lesson:** Related branches inherit motion; stiffness and exposure change their response.

**Native application (proposal):** Use parent groups and restrained correlated delays. Keep thick approved supports fixed; vary smaller twigs by length, orientation and shelter.

**Limit:** A diagram study cannot establish the implementation's live timing.

Visual material inspected: [1](https://developer.download.nvidia.com/books/gpugems3/06fig01.jpg), [2](https://developer.download.nvidia.com/books/gpugems3/06fig02.jpg), [3](https://developer.download.nvidia.com/books/gpugems3/06fig03.jpg), [4](https://developer.download.nvidia.com/books/gpugems3/06fig04.jpg), [5](https://developer.download.nvidia.com/books/gpugems3/06fig05.jpg), [6](https://developer.download.nvidia.com/books/gpugems3/06fig06.jpg).

## 3. SpeedTree Wind v6.2.3 white birch demonstration

Creator: SpeedTree / IDV. [Primary source](https://www.youtube.com/watch?v=jA3yMnVzrdw). [Supporting primary source 1](https://docs9.speedtree.com/modeler/doku.php?id=windgames) [Supporting primary source 2](https://docs9.speedtree.com/modeler/doku.php?id=windlegacy)

**Inspection:** Read creator description and official docs; sampled normal playback.

**Evidence:** At 0.01, 6.10, 12.23, 18.56 and 24.97 seconds, the rooted birch retains its branch structure while smaller leaf surfaces flutter. Official Games/Legacy docs distinguish slow shared sway, faster branches and faster leaf motion.

**Lesson:** Frequency hierarchy and changing surface exposure matter more than adding random phases.

**Native application (proposal):** Use a slow common gust plus small faster leaf oscillations. Avoid copying this demonstration's stronger wind amplitude.

**Limit:** Docs explicitly describe continuous, non-looping simulation; a portfolio loop needs separately designed periodic closure.

Visual material inspected: [1](https://docs9.speedtree.com/modeler/lib/exe/fetch.php?media=wind_overlay.jpg).

## 4. Book of the Dead forest and three wind rig types

Creator: Julien Heijmans, Torbjorn Laedre / Unity Demo Team. [Primary source](https://legacy-activation-v2.unity3d.com/blog/industry/book-of-the-dead-quixel-wind-scene-building-and-content-optimization-tricks).

**Inspection:** Read creator production article; inspected normal GIF playback and diagram.

**Evidence:** Read Wind section. Three forest GIF samples show broad coordinated vegetation movement. A separate GIF identifies hierarchy-pivot, single-pivot and procedural rigs; the vertex-color diagram marks tree structure.

**Lesson:** Choose rig structure by plant anatomy and coordinate the scene's gust.

**Native application (proposal):** Group connected native sprays into coherent canopy masses, with quieter sheltered/deeper regions and fixed substantial supports.

**Limit:** The three-rig GIF toggles structure overlays; that alone is not evidence of wind timing.

Visual material inspected: [1](https://cdn.sanity.io/images/fuvbjjlp/production/311487a25997963699a83a77e00c4813e59092f3-800x294.gif), [2](https://cdn.sanity.io/images/fuvbjjlp/production/98d7f2b3101982beb67bb2949bb4f28443c75f9e-1200x388.gif), [3](https://cdn.sanity.io/images/fuvbjjlp/production/4a6cf0c3d62fc03a9ada30a08f73744324f62845-465x685.png).

## 5. Pivot Painter 2.0 Content Examples foliage

Creator: Epic Games; Jonathan Lindquist, tool creator. [Primary source](https://dev.epicgames.com/documentation/en-us/unreal-engine/pivot-painter-tool-2.0-in-unreal-engine). [Supporting primary source 1](https://vimeo.com/266619974)

**Inspection:** Read official technical page and creator description; inspected still images, playback unavailable.

**Evidence:** Inspected the Content Examples scene, pivot/hierarchy editor image and per-level wind controls. Official text describes child motion inherited from parents and rotated surface normals.

**Lesson:** A leaf needs a real attachment hierarchy and a matching visible surface orientation.

**Native application (proposal):** Persist twig/petiole/leaf relationships. Turn the front/back seam and shading with the contour; review overlap changes without disconnecting leaf roots.

**Limit:** Epic live page returned 403; linked images loaded separately. Vimeo playback was unavailable. No claim that the demo animation was watched.

Visual material inspected: [1](https://d1iv7db44yhgxn.cloudfront.net/documentation/images/7d186812-6645-4b74-a661-a17ffd8f6595/ce_pivotpainter2map.png), [2](https://d1iv7db44yhgxn.cloudfront.net/documentation/images/f81cd8ba-2b62-4ded-b42c-b9cf051afb69/scriptmotion_ui.png), [3](https://d1iv7db44yhgxn.cloudfront.net/documentation/images/456d640c-0fcf-4ae0-9a1e-62a0f7c289ac/enablewindsettings.png).

## 6. Roystan Unity Grass Shader worked scene

Creator: Erik Roystan Ross. [Primary source](https://roystan.net/articles/grass-shader/).

**Inspection:** Read code/tutorial; sampled normal video playback; inspected grounding error diagram.

**Evidence:** Read Wind and Blade curvature. Final scene video samples at 0.00, 1.91, 3.51 and 5.09 seconds show coordinated grass bending beneath a fixed bench. The error diagram explicitly exposes detached blade bases.

**Lesson:** Sample one spatial wind field and keep bases outside bend transforms.

**Native application (proposal):** Pin native spray roots, derive gust phase from world position, and bend the editable stem progressively toward its tip.

**Limit:** The article's older Gfycat wind embed was not needed; the creator's embedded final video played.

Visual material inspected: [1](https://i.imgur.com/U9FysDt.mp4), [2](https://roystan.net/media/tutorials/grass/blade-intersection-error.png).

## 7. AMD GPUOpen procedural grass meadow

Creator: Carsten Faber, Bastian Kuth, Quirin Meyer, Max Oberberger. [Primary source](https://gpuopen.com/learn/mesh_shaders/mesh_shaders-procedural_grass_rendering/).

**Inspection:** Read algorithm/code; sampled normal video playback.

**Evidence:** Read curve construction and Wind animation. Top-down meadow playback shows broad travelling light/dark wind regions. The separate patch clip rotates the camera, so its changing silhouette mixes wind and viewpoint.

**Lesson:** Spatial coherence can coexist with restrained local variation.

**Native application (proposal):** Use a travelling periodic gust across nearby native clusters, then small fixed per-leaf deviations; preserve projected mass and stable pixel clusters.

**Limit:** Media wrapped during normal playback. No inference of FPS, physical accuracy or exact loop continuity was made.

Visual material inspected: [1](https://gpuopen.com/_astro/mesh_shaders-html-images-grass-wind-top-down.DmV-P294.webm), [2](https://gpuopen.com/_astro/mesh_shaders-html-images-grass-rotating-grass-wind.Bh0iHxj3.webm).

## Essential v7 revisions

1. Keep the native editable rig. Build one spatially coherent periodic gust envelope with a short rise, readable bend, delayed tip response, longer recovery and a quiet interval. A 6-second/72-frame/12-fps candidate is reasonable authoring scope, not a reference-derived optimum.
2. Separate frequency and phase: low-frequency common forcing, slower supporting-twig response, and tiny faster leaf flutter. Phase offsets alone retain one oscillation frequency. All added components must be periodic over the chosen export duration.
3. Make connected sprays share a parent response and vary exposure by orientation/shelter. Keep approved substantial supports, architecture and foreground occluders registered.
4. Replace repeated rosette-like site patterns with authored branch-specific arrangements and a few related irregular leaf-contour variants. Preserve each leaf's identity, attachment, approximate area and palette across poses. Let leaves overlap naturally.
5. Show actual orientation through width, cupping, front/back-plane area and overlap. Keep light-facing highlights attached to the turning surface. Avoid arbitrary brightness noise, periodic color swaps and detached clusters.
6. Check both position and velocity across the last-to-first pair. An identical synthetic pose at t=T does not by itself prove a smooth sampled 71-to-0 transition. Inspect the rendered native pixels and normal-speed room playback.
7. Retain the scene's quieter deeper canopy and fixed supports. Judge foreground motion at real display scale so faster detail does not become pixel sparkle or a sharp new layer floating over the painting.

These are synthesis proposals for the existing native geometry, not instructions to reproduce 3D shaders. Keep chronological drawing order, original artwork identity, whole opaque coverage, registered fixed occluders, integer sampling, lifecycle pauses and reduced-motion fallback. The proposal should pass native contact-sheet/onion-skin review and actual normal-speed room review before integration is considered successful.

## Study boundaries

Only this Markdown and its paired JSON report are authored by this study. No app edits, Git actions, publication, runtime media reuse or page FPS benchmark were performed. Browser work used a separately created context identified as vegetation-study-20261122 and did not navigate the app preview. The one owned context was closed after inspection; other contexts remained open.
