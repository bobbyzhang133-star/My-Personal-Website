# Room foliage — scoped Chat Check packet

Prepared November 22, 2026. Native v8 art polish is the current candidate at local runtime `249462b8cfaf`; its export, integrated Room evidence and independent harness have been verified. The previously reviewed v7 source, artwork and evidence remain preserved. The manifest/player identify the actual included candidate.

This entirely docs-only packet contains exact copies of the actual native foliage player, its small dependency closure, current artwork and editable generator. It is intentionally narrower than the working portfolio. The main application baseline is `91df757` (November 6); this upload does **not** make that application's Home page equivalent to the current local Room. The later Films, bird, AI and other unrelated local changes are outside this upload. No files under the main `public/portfolio` tree are changed by this packet, so its content-derived release remains unchanged.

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

The exact file hashes and source paths in `manifest.json` identify the included native export and selected evidence. When v8 is current, its builder and assets are recorded separately while the previous v7 builder, rig, atlas, still and provenance remain in `source/` unchanged. The packet manifest's local integration hash identifies the source that was excerpted; it does not imply that whole file is committed.

## Reproduce the native export

[Native source notes](source/README.md) explain the copied generator and inputs. The generator remains byte-identical to the local source and retains its original project-relative paths. A small helper reconstructs that layout in a fresh scratch directory:

```sh
node docs/chat-check-room-2026-11-22/reproduce-native.mjs /tmp/room-foliage-reproduction
```

This requires the Node version used by the project and ImageMagick at the generator's documented `/opt/homebrew/bin/magick` path. The destination must not already exist. The helper selects v7's `build-window-gust.mjs` or v8's `build-window-gust-polish.mjs` from the current manifest, reconstructs the original source layout, generates that version's outputs and runs the exact copied wind test file in the scratch directory. V8's focused suite contains 16 regressions, including exact preservation of v7's timing/identity contract. The final local receipt records all 166 site + wind checks passing (150 site plus 16 wind). The checkout and packet remain unchanged. Full re-export is optional for viewing the harness.

## Research

[Twenty-one inspected worked examples](research/index.md) are grouped into pixel artists, vegetation systems and general animation/raster principles. Each source record states whether actual playback, GIF frames, still diagrams or prose was inspected. Extra process GIFs and inaccessible videos are not counted as additional wind examples. The application notes are inferences for this portfolio.

The study refers to the preceding v6 baseline. It was completed before the next candidate. No third-party source screenshots, sprites or video are redistributed.

## Final evidence and verification

The current [v8 verification receipt](evidence/verification.md) records the exact native export, all 72 actual-browser protected-pixel checks, desktop/portrait/landscape views, menu pause, settled reduced motion and exact AI category/Room bitmap continuity. Its evidence includes [desktop](evidence/v8/desktop.png), [portrait](evidence/v8/portrait.png), [native live cels](evidence/v8/actual-native-cycle.png), [actual recorded loop](evidence/v8/actual-window-cycle.webm), [normal repeated playback](evidence/v8/normal-repeated.png), [quarter-speed playback](evidence/v8/quarter-speed.png), [v7/v8 comparison](evidence/v8/v7-v8-native-comparison.png) and [exact category handoff](evidence/v8/handoff.json). The recorded loop was reviewed twice at normal speed and once at 0.25×. All 166 Node regressions, scoped lint, production build, synchronized-release and whitespace checks passed. See the receipt for measurements, visual observations and limits.

The historical [v7 verification receipt](evidence/v7-verification.md) and unversioned evidence files remain available. For that earlier run, all 72 live cels retained protected pixels and 150 site plus 15 wind regressions passed. These older files do not replace the current `evidence/v8/` checks.

The current [v8 route receipt](evidence/v8/route-regressions.json) records 9/9 grouped checks at runtime `249462b8cfaf`: all five direct detail/category/Room families, the normal Games detail/return flow, keyboard Research, supported Films Back/Forward and professional Projects return. Known favicon/Games diagnostics and HEAD-baseline Projects count-placeholder text are identified separately. The historical [v7 route receipt](evidence/route-regressions.json) records 6/6 required flows; its optional Films Forward remained **unverified** at that earlier cutoff. The later v8 supported-history check closes that gap without rewriting the old record.

After updating selected source/evidence, refresh their hashes with:

```sh
node docs/chat-check-room-2026-11-22/refresh-packet.mjs --final
```

This refreshes exact source copies, the docs manifest, research records and local-source excerpts inside this packet only. It reads actual runtime metadata/assets and hashes every selected evidence file. `--final` accepts native v7 or v8 with 72 cels at 12 fps in a 12×6 atlas under 64 MiB decoded, complete current/baseline source inputs, matching-version tests and selected screenshot/video evidence. `evidence/verification.md` must identify the current candidate, preferably with a `Candidate: v8` line for the new polish. The refresher refuses to finalize v8 using the old v7-only receipt. It does not claim tests were run or change Git/application files. Record the actual final checks, viewport sizes, reduced-motion behavior, category return/copy continuity and any limits in that receipt before upload.

### V7 harness checks completed November 22

[Structured harness receipt](harness-check.json). Playwright MCP checked the docs-only harness in its own isolated browser context using the real controls and exact copied player. All 72 cels were observed over 6.03 seconds; six actual native samples were visually compared. A live canvas matched its selected atlas cell with zero differing RGBA bytes. The atlas is 7536×1824, 54,982,656 decoded bytes (52.44 MiB), below the 64 MiB target. The served player SHA-256 matched the manifest and exact local source copy.

These measurements describe the earlier v7 harness. The separate v8 recheck below covers the current packet without overwriting this older receipt.

Pause held both frame and clock; resume advanced. Simulated and system reduced motion selected the matching still, with zero byte differences in the inspected still. Keyboard Space toggled pause/resume. Desktop 1280×720, portrait 390×844 and landscape 844×390 screenshots were inspected: no horizontal overflow, broken images or overlapping controls; both controls are at least 44 px high. The full-source disclosure and all four document links worked. Canvases keep 628×304 backing pixels; the actual player disables smoothing while copying an atlas cell, then restores its context state.

The checked load and interaction sequence had zero page exceptions, console errors, failed requests or HTTP errors. A single Chromium Canvas2D readback performance hint came from the test's pixel comparisons. Scoped ESLint and JavaScript/Python syntax checks passed. Viewport tests use Chromium emulation, not physical devices. These harness checks do not claim that the older main checkout reproduces the local Room, or replace the separate full-Room motion/lighting/route checks.

### V8 harness checks completed November 22

[Structured v8 harness receipt](harness-check-v8.json). The packet was refreshed in draft mode with exact current v8 player, utility, builder, native assets and 16-test source copies. Served module, atlas and still SHA-256 values matched the manifest and local files. Requests loaded only v8 artwork; its atlas hash differs from the retained v7 baseline. The player reports 72 cels at 12 fps over six seconds, with a 7536×1824 atlas and 52.44 MiB decoded footprint.

Playwright MCP observed all 72 cels over 6.04 seconds and visually compared six actual native samples. A live canvas matched its v8 atlas cell with zero differing bytes; simulated reduced motion matched the v8 still with zero differences. Pause held frame/time, resume advanced, and keyboard Space toggled pause/resume. A system-preference transition exposed a docs-wrapper state issue; its explicit reduced flag now includes the system query. Fresh reload and repeat checks then held the exact still at frame/time zero with playing=false and resumed correctly. The exact copied player and main application were not edited for that fix.

Desktop 1280×720, portrait 390×844 and landscape 844×390 screenshots were inspected after the wrapper fix. No horizontal overflow, failed images or overlapping controls; pause and reduced controls remain 44 px high. Source disclosure and all four document links worked. The checked v8 load/interaction sequence had zero page exceptions, console errors, failed requests or HTTP errors. Scoped lint and syntax passed. One Canvas2D readback performance hint arose from test-only pixel comparisons. The old v7 harness receipt remains unchanged.

The final integrated Room receipt with Candidate: v8 and the v8 9/9 route record were found and read. Those separate files establish the full Room checks; the independent harness verifies source identity, canvas playback, controls and responsive presentation. Final packet hashing remains a separate last step by the root task.

No public deployment is part of this packet.
