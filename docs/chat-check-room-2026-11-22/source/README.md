# Exact native source snapshot

The manifest records each copy's original local path, byte size and SHA-256 hash. Runtime player, utility module, native artwork, editable rigs and generator are copied without changes. Query-version strings inside the player are retained exactly from the local application.

- `assets/js/scenes/window-wind.js`: actual atlas player, lifecycle, loading fallback and exact-canvas-copy support.
- `assets/js/utils.js`: its only JavaScript import dependency.
- `assets/room/master/studio-environment-v2.webp`: approved canonical environmental source; this is existing portfolio artwork, not a downloaded study reference.
- `assets/room/window-foliage-v7/`: current atlas, matching still, editable rig and provenance.
- `assets/room/window-foliage-v6/foliage-rig.json`: small prior source rig read by the generator when establishing/resetting v7's protected roots and occlusion. No earlier atlas or pose dump is included.
- `scripts/build-window-gust.mjs`: exact native authoring/export script. Its original output paths refer to the original project layout; provenance references to `artifacts/` identify generated outputs that are deliberately absent from this compact packet.

The review server maps `/assets/` to this snapshot. The harness uses the exact player; it adds only its own source-crop comparison, pause control, reduced-motion simulation and metadata display.

To re-export, run the packet's `reproduce-native.mjs` helper with a new scratch destination. It copies these inputs into the generator's original `public/portfolio/assets/` layout, writes the exact generator under `scripts/`, and runs it. Node and ImageMagick must already be available. This generates the original detailed pose/evidence outputs in the scratch directory; it does not modify the packet or main application.
