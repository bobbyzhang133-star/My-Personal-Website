# Exact review source

`assets/js/scenes/window-wind.js`, `assets/js/utils.js`, all six `assets/room/window-foliage-v12/foliage-frames*.webp` files, still, rig and provenance are byte-for-byte copies from local release **23eef35c0762**. Lighting module, four active SVG fields and the three small measured registration dependencies are also exact copies. `manifest.json` at packet root records hashes and original paths.

`scripts/build-window-canopy-v12.mjs` and `authoring-inputs/window-canopy-v12-extraction/` expose the actual native contour authoring method, mask corrections and component geometry. These are relocated inspection copies. The generated clean-plate input and a run-in-place authoring environment are omitted; the provenance records the omitted input's hash. The native model is source-derived traced geometry, not hand-drawn leaves.

The canonical underpainting is intentionally not duplicated. The scoped review server serves the existing tracked `public/portfolio/assets/room/master/studio-environment-v2.webp` at its normal `/assets/room/master/studio-environment-v2.webp` URL.
