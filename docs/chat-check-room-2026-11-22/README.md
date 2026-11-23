# Room foliage — scoped Chat Check packet

Prepared November 22, 2026. Native v7 artwork, the review harness and integrated local Room have been verified. Local runtime: `7b4e2590651c`.

This entirely docs-only packet contains exact copies of the actual native foliage player, its small dependency closure, current artwork and editable generator. It is intentionally narrower than the working portfolio. The main repository baseline is `91df757` (November 6); this upload does **not** make that application's Home page equivalent to the current local Room. The later Films, bird, AI and other unrelated local changes are outside this upload. No files under the main `public/portfolio` tree are changed by this packet, so its content-derived release remains unchanged.

## Open the harness

From the repository root:

```sh
python3 docs/chat-check-room-2026-11-22/serve-review.py
```

Open [the local review harness](http://127.0.0.1:4189/docs/chat-check-room-2026-11-22/index.html). The server exposes this packet and its copied assets only, binds to loopback and disables caching and directory listings. Its only optional outside fallback is the already tracked canonical environmental image. It does not serve the repository root or modify the application.

[Harness source](index.html), [harness controller](review.js), [manifest](manifest.json) and [integration excerpts](integration-excerpts.md) are readable directly in GitHub. GitHub's file viewer does not execute this HTML. The harness imports the exact `createWindowWind` copy at `source/assets/js/scenes/window-wind.js`, with its exact `utils.js` dependency; it does not implement a replacement atlas player. `/assets/` requests are mapped to this packet's `source/assets/` directory. The original local query-version strings remain in the copied module and are documented as source context, not as a new main-application release.

## Compare

- Left: the unchanged approved 628×304 window crop from the tracked `studio-environment-v2.webp`.
- Right: the actual player, atlas and matching reduced-motion still named by its exported `WINDOW_WIND` configuration.
- Pause and simulated reduced motion affect this harness only. System reduced-motion preferences remain respected.
- Both canvases use native backing pixels with image smoothing disabled; CSS fits them to narrow screens. The full environmental source can be expanded below.

Judge recognizable roots/leaves, coherent overlapping groups, leaf turn/cup planes, twig-to-tip lag, a readable gust and quiet interval, registration, newly revealed negative space and the last-to-first join. The approved source includes a still deeper canopy. A new foreground layer does not imply that every original leaf has become animated.

## Current local integration

The scoped excerpts document the real local hooks in `room.js`: the canvas at crop [350,0,628,304], readiness that waits only for canonical room decode, exact canvas-copy handoff, availability/visibility/menu/travel guards and cleanup. They are documentation, **not an apply-ready patch or a claim that the old checkout runs the complete local Room**.

Current local Room lighting is separate authored shading/support overlays and live-camera lighting. Its relevant hooks are shown for context. Mixed tracked runtime files, camera v12 assets and unrelated feature changes are not silently included in the wind review upload.

The exact file hashes and source paths in `manifest.json` identify the native export and selected evidence. The packet manifest's local integration hash identifies the source that was excerpted; it does not imply that whole file is committed.

## Reproduce the native export

[Native source notes](source/README.md) explain the copied generator and inputs. The generator remains byte-identical to the local source and retains its original project-relative paths. A small helper reconstructs that layout in a fresh scratch directory:

```sh
node docs/chat-check-room-2026-11-22/reproduce-native.mjs /tmp/room-foliage-reproduction
```

This requires the Node version used by the project and ImageMagick at the generator's documented `/opt/homebrew/bin/magick` path. The destination must not already exist. It generates outputs and runs the 15 copied wind regressions in the scratch directory, leaving the checkout and packet unchanged. Full re-export is optional for viewing the harness.

## Research

[Twenty-one inspected worked examples](research/index.md) are grouped into pixel artists, vegetation systems and general animation/raster principles. Each source record states whether actual playback, GIF frames, still diagrams or prose was inspected. Extra process GIFs and inaccessible videos are not counted as additional wind examples. The application notes are inferences for this portfolio.

The study refers to the preceding v6 baseline. It was completed before the next candidate. No third-party source screenshots, sprites or video are redistributed.

## Final evidence and verification

The [verification receipt](evidence/verification.md) distinguishes observed browser behavior, drawing comparisons and automated checks. Evidence includes [desktop](evidence/desktop.png), [portrait](evidence/portrait.png), [native live cels](evidence/actual-native-cycle.png), [normal-speed samples](evidence/normal-playback-samples.png), [actual recorded loop](evidence/actual-window-cycle.webm), [leaf-form comparison](evidence/leaf-form-6x.png) and [exact category handoff](evidence/handoff.json). All 72 live cels retained every protected canonical pixel; 150 site plus 15 wind regressions, scoped lint, build and synchronized-release checks passed.

After updating selected source/evidence, refresh their hashes with:

```sh
node docs/chat-check-room-2026-11-22/refresh-packet.mjs --final
```

This refreshes exact source copies, the docs manifest, research records and local-source excerpts inside this packet only. It reads actual runtime metadata/assets and hashes every selected evidence file. `--final` requires native v7's 72 cels at 12 fps in a 12×6 atlas under 64 MiB decoded, complete source inputs, selected screenshot/video evidence and `evidence/verification.md`. It does not claim tests were run or change Git/application files. Record the actual final checks, viewport sizes, reduced-motion behavior, category return/copy continuity and any limits in that receipt before upload.

### Harness checks completed November 22

[Structured harness receipt](harness-check.json). Playwright MCP checked the docs-only harness in its own isolated browser context using the real controls and exact copied player. All 72 cels were observed over 6.03 seconds; six actual native samples were visually compared. A live canvas matched its selected atlas cell with zero differing RGBA bytes. The atlas is 7536×1824, 54,982,656 decoded bytes (52.44 MiB), below the 64 MiB target. The served player SHA-256 matched the manifest and exact local source copy.

Pause held both frame and clock; resume advanced. Simulated and system reduced motion selected the matching still, with zero byte differences in the inspected still. Keyboard Space toggled pause/resume. Desktop 1280×720, portrait 390×844 and landscape 844×390 screenshots were inspected: no horizontal overflow, broken images or overlapping controls; both controls are at least 44 px high. The full-source disclosure and all four document links worked. Canvases keep 628×304 backing pixels; the actual player disables smoothing while copying an atlas cell, then restores its context state.

The checked load and interaction sequence had zero page exceptions, console errors, failed requests or HTTP errors. A single Chromium Canvas2D readback performance hint came from the test's pixel comparisons. Scoped ESLint and JavaScript/Python syntax checks passed. Viewport tests use Chromium emulation, not physical devices. These harness checks do not claim that the older main checkout reproduces the local Room, or replace the separate full-Room motion/lighting/route checks.

No public deployment is part of this packet.
