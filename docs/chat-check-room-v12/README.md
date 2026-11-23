# Room lighting and canopy v12 — scoped Chat Check packet

Current local release: **23eef35c0762**. This packet contains the exact current animation player/assets and room-lighting module/fields, plus selected source context and actual integrated local evidence. The repository's main application snapshot differs from the current local Room; opening its Home page is not a reproduction of this candidate.

Start with the [full-Room comparison](evidence/full-room-comparison.png), [desktop screenshot](evidence/desktop.png), [portrait screenshot](evidence/portrait.png), and actual [desktop video](evidence/full-room-desktop.webm) / [portrait video](evidence/full-room-portrait.webm). Both videos contain startup and more than 20.7 seconds after wind readiness. Use normal 1× playback. If WebM decoding is unavailable, the PNGs and [six native moments](evidence/native-six-moments.png) are remotely accessible still evidence; stills cannot establish cadence.

Run the isolated source viewer from the repository root:

```sh
python3 docs/chat-check-room-v12/serve-review.py --port 4190
```

Open [the review harness](http://127.0.0.1:4190/docs/chat-check-room-v12/index.html). It runs the exact copied window player, compares the canonical crop, provides pause/reduced-motion controls, and shows the current shade/bounce fields over the tracked underpainting. It does not reproduce the whole app or interactive props. The server exposes only this packet's assets plus the existing tracked `public/portfolio/assets/room/master/studio-environment-v2.webp`; there is no copied background or access to unrelated workspace files. A plain file URL or ordinary static server will not resolve the player's root-relative `/assets/` URLs correctly.

The animation contains **216 chronological opaque 628×304 cels at 12 fps**, spanning **18 seconds**, exported as six 6×6 lossless WebP atlas pages. The player caches the current and next pages; it does not preload all six at once. Broad original outdoor canopies change silhouette/overlap, including the formerly frozen upper-left sprig and foliage near the laptop. Cottage base, architecture, substantial supports and indoor objects hold. This replaces the earlier decorative 144-leaf overlay. The work uses automatically traced source-color contours and shared branch fields; it is not claimed to be manually hand-drawn animation.

Exact review sources are under [source/](source/README.md), with original paths, byte sizes and SHA-256 values in [manifest.json](manifest.json). The small exact native builder, component model and masks are included for inspection. The generated clean plate is identified by hash but omitted; these relocated copies are not a complete run-in-place authoring reproducer. Extraction receipts retain their earlier candidate/pending wording; final integration checks are separate evidence.

The four active lighting SVGs and `room-lighting.js` are exact copies. Small measured `room-master.js`, guitar and camera registration dependencies are included, without unrelated renderers. The standalone lighting aid shows shade/bounce only; judge the guitar/camera contact shadows, material hierarchy and camera lighting in the actual Room evidence. [Integration excerpts](integration-excerpts.md) describe current placement and lifecycle hooks.

Current Playwright evidence includes [playback/lifecycle checks](evidence/playback.json), [all five category return paths and navigation](evidence/route-regressions.json), [capture conditions](evidence/capture-evidence.json), and the [independent perceptual assessment and limits](evidence/perception.md). The normal-rate assessment used full-viewport screenshots during browser replay through the end, rather than continuous human viewing of every encoded frame. Build and Node logs are included as supporting evidence, not proof of visual quality. `harness-check.json` records the independent packet smoke test.

Full-Room comparison layout: top-left actual desktop capture; top-right native builder full-Room bend; bottom-left native builder full-Room recovery; bottom-right actual late-gust capture. Builder Room composites lack some live props/overlays, so use them for canopy context rather than final lighting. Native six-moment layout is row-major cels **0, 36, 72, 108, 144, 168**, at **0, 3, 6, 9, 12, 14 seconds**; [the owner-produced key sheet](evidence/key-pose-contact-sheet.png) and [canonical/rest/bend/recovery comparison](evidence/canonical-rest-bend-recovery.png) are also included.

Study references were the [USF real tree footage](https://etc.usf.edu/clipvideo/3909-autumn-trees-in-the-wind) and [SLYNYRD's Wind Effects demonstration](https://www.slynyrd.com/blog/2021/7/16/pixelblog-33-wind-effects). These informed unequal bough response, local leaf turns and held supports. No third-party reference media/art was incorporated into this packet or the app.

Only allowlisted relevant source/assets and focused QA evidence are included: no credentials, private decks, raw game builds, browser profiles or caught-all artifact directories. One JSON receipt has its local absolute workspace prefix removed; the manifest identifies that normalization. This packet does not deploy or publish the site. The root task handles GitHub upload and the authorized Chat Check message.
