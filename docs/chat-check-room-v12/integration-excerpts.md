# Current local integration excerpts

Local release: **23eef35c0762**. These excerpts describe the current local application, not a complete source snapshot or apply-ready patch. The main repository application snapshot may differ. Exact copied modules/assets are listed in manifest.json.

## Window player and lighting registration

```js
import { createWindowWind, prepareWindowWind, copyWindowWind } from './window-wind.js?v=23eef35c0762';
import { renderRoomLighting, renderRoomSupportShadows } from './room-lighting.js?v=23eef35c0762';
```

```html
<canvas class="room-window-wind" data-window-wind width="628" height="304" style="${masterBoxStyle([350,0,628,304])}" aria-hidden="true"></canvas>
```

The Room inserts `renderRoomSupportShadows()` below the interactive objects and `renderRoomLighting()` above the scene. The same source camera supplies the master scene registration. Current integration calls `prepareWindowWind(root,options)` during backdrop preparation, `copyWindowWind(source,target)` for exact handoff pixels/phase, and `createWindowWind(root,{signal})` for the active Room. Availability follows visibility, menu state, and transition-busy state; cleanup calls `windowWind.destroy()`.

```css
.master-room .room-window-wind { position:absolute; pointer-events:none; }
.master-room .master-composition { isolation: isolate; }
.master-room .room-support-lighting { position:absolute; inset:0; z-index:4; pointer-events:none; }
.master-room :is(.room-support-shadow,.room-light-field) { display:block; position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.master-room .room-light-shade { mix-blend-mode:multiply; }
.master-room .room-light-bounce { mix-blend-mode:soft-light; }
```

## Lighting scope

`source/assets/js/scenes/room-lighting.js` and all four generated active SVG fields are exact copies. Shade and bounce exclude the glass interiors and AI screen; the camera and guitar shadows are clipped to their actual desk/floor support receivers. This packet includes the small measured registration dependencies, not the unrelated object renderers.

Current camera renderer lighting profile, included only as context for integrated evidence:

```js
export const CAMERA_ROOM_LIGHTING=Object.freeze({
  closed:Object.freeze({ambient:.72,fill:.32,key:2.9,environment:.38,keyColor:0xffdfb1}),
  open:Object.freeze({ambient:.65,fill:.55,key:2.85,environment:.4,keyColor:0xffe7c9}),
});
```

## Source identity

- `public/portfolio/assets/js/scenes/room.js` · SHA-256 `3ac8011712801dfb8eba1772c581963061e59c1478a25a798050c5114df6f8f1`
- `public/portfolio/assets/css/game-shell.css` · SHA-256 `162135847e1a403c4bd0c2b5a8d99333210dcf79edda452e1566c5212507f647`
- `public/portfolio/assets/js/scenes/camera-live.js` · SHA-256 `8ad8ed34659e4528b692a5386ffba9c78af7390f7e35fad5a3aad3e0aa580799`
