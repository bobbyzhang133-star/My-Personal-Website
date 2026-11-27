# Chat Check — Room return control

Review focus: How should the Room return control look and feel as though it belongs to each project's internal UI?

## Reproduction

Current local source and visual evidence come from release `abe3819a1cdd`. The working branch contains earlier website files. The evidence and selected current source excerpts in this folder capture the version reviewed.

The persistent shell renders one Room button next to the menu. The existing scene manager sets `data-scene` on the shell and hides the control in Home. Its single handler always navigates to Home. Playwright measured the same translucent navy surface, pale cyan border, and uppercase mint text in Films, Research, Music, and AI. Games already uses a scene-specific deep teal variant. See the [actual shared rules and route lifecycle](source-excerpts.txt).

[Five desktop scenes side by side](comparison.webp) · [Full-size button crops](controls.png)

## Review questions

- For each scene, identify a nearby native control that should inform Room's surface, border, typography, icon, and press feedback. Consider the Games roster, Films transport, Research binding, Music performance interface, and AI desktop chrome.
- Recommend a compact and predictable location and label, plus a distinct visual treatment for each scene. Flag any placement that interferes with the film aperture or playback, page curling, guitar controls, AI windows, or the character roster.
- Describe resting, hover, keyboard-focus, and pressed states, with enough detail to implement against the existing scene styles. Keep 44px targets, legible contrast, safe-area insets, and a visually calm hierarchy.
- Explain when theme tokens should change during in-place transitions, direct entry, and browser history. Carry the current style through the return while the source scene is still visible. Preserve the destination, camera choreography, and focus restoration.
- Keep the character-return flow in individual game worlds. Cat/Rat specifically uses its approved character return and inventory controls. Fullscreen Films playback has a separate back flow.

## Checks

[Playwright short-landscape receipt](short-landscape-check.json) records 844×390 with reduced motion. Real keyboard actions entered and returned from all five scenes. Each button had a 44px minimum height and clear keyboard focus, and every return restored focus to the corresponding Room object. AI Back and Forward restored the scene and Room respectively. The check logged zero page exceptions or local HTTP errors. The review concerns visual fit. Website source is unchanged by this packet.
