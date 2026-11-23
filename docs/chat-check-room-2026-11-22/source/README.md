# Exact native source snapshot

The manifest records each copy's original local path, byte size and SHA-256 hash. Runtime player, utility module, native artwork, editable rigs and generator are copied without changes. Query-version strings inside the player are retained exactly from the local application.

- `assets/js/scenes/window-wind.js`: actual atlas player, lifecycle, loading fallback and exact-canvas-copy support.
- `assets/js/utils.js`: its only JavaScript import dependency.
- `assets/room/master/studio-environment-v2.webp`: approved canonical environmental source; this is existing portfolio artwork, not a downloaded study reference.
- `assets/room/window-foliage-v7/`: previous reviewed atlas, matching still, editable rig and provenance. This source baseline stays intact when v8 becomes current.
- `assets/room/window-foliage-v8/`: current final polish atlas, matching still, editable rig and provenance. The manifest and copied player name v8.
- `assets/room/window-foliage-v6/foliage-rig.json`: small prior source rig read when establishing/resetting protected roots and occlusion. No v6 atlas or raw pose dump is included.
- `scripts/build-window-gust.mjs`: retained exact v7 authoring/export script.
- `scripts/build-window-gust-polish.mjs`: exact current v8 authoring/export script. The manifest selects the builder for the actual candidate; the helper does not assume v7 forever.
- `tests/window-wind.test.mjs`: exact current focused suite copied by the refresher. V8 adds a sixteenth regression comparing its wind envelope, hierarchy, palette, anchors, persistent leaf IDs, lag and flutter contract to the retained v7 rig. The test source is not rewritten for this packet.

Both builders retain their original project-relative paths. Provenance references to `artifacts/` identify generated outputs deliberately absent from this compact packet.

The review server maps `/assets/` to this snapshot. The harness uses the exact player; it adds only its own source-crop comparison, pause control, reduced-motion simulation and metadata display.

To re-export, run the packet's `reproduce-native.mjs` helper with a new scratch destination. It selects the candidate and builder from the manifest, copies the exact player, utility, test and native inputs into the original `public/portfolio/assets/` layout, writes the exact builder under `scripts/`, runs it and then runs the copied tests. For v8, the v7 rig is also present as a required baseline input, alongside v6 and v8. Node and ImageMagick must already be available. This generates the original detailed pose/evidence outputs in the scratch directory; it does not modify the packet or main application.
