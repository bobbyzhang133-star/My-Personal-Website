# Current local Room integration — source excerpts

These excerpts describe the current local application. They are documentation, not a complete file, an apply-ready patch, or a claim that the older main GitHub checkout reproduces the local Room. Local cache-version strings identify that local source; they are not a release identifier for this review packet.

- public/portfolio/assets/js/scenes/room.js · SHA-256 7b102ba2c4682b096069aa787ad30ed9b8d14afc7f5e9bd2da670975a2dc34a6
- public/portfolio/assets/js/scenes/camera-live.js · SHA-256 71fca25f6e2628d10b9ede8e0deabfd06215e077eb5c7a1df1f5dea59e931097
- public/portfolio/assets/css/game-shell.css · SHA-256 162135847e1a403c4bd0c2b5a8d99333210dcf79edda452e1566c5212507f647

## Wind and lighting imports, preparation and exact-copy hooks

```js
import { createWindowWind, prepareWindowWind, copyWindowWind } from './window-wind.js?v=7b4e2590651c';
import { renderRoomLighting, renderRoomSupportShadows } from './room-lighting.js?v=7b4e2590651c';
  return Promise.all([prepareRoomJournal(root,options),prepareRoomCamera(root,options),prepareWindowWind(root,options)]);
  copyWindowWind(source,target);
  const windowWind=createWindowWind(root,{signal});
```

## Registered canvas and lifecycle

```html
<canvas class="room-window-wind" data-window-wind width="628" height="304" style="${masterBoxStyle([350,0,628,304])}" aria-hidden="true"></canvas>
```

```js
windowWind.setAvailable(!document.hidden&&!document.body.classList.contains('menu-open')&&!root.closest('[aria-busy="true"]'));
windowWind.destroy();
```

The local render inserts renderRoomSupportShadows() before the interactive object navigation and renderRoomLighting() inside the foreground lighting layer. The canvas is added to .master-background above the same canonical environmental image. Existing category backdrop preparation/copy hooks preserve its pixels and phase.

## Local CSS that places the new layers

```css
.master-room .room-window-wind { position:absolute; pointer-events:none; }
.master-room .master-composition { isolation: isolate; }
.master-room .room-support-lighting { position:absolute; inset:0; z-index:4; pointer-events:none; }
.master-room :is(.room-support-shadow,.room-light-field) { display:block; position:absolute; inset:0; width:100%; height:100%; pointer-events:none; }
.master-room .room-light-shade { mix-blend-mode:multiply; }
.master-room .room-light-bounce { mix-blend-mode:soft-light; }
```

## Current local camera-lighting profile

This camera source also contains later, unrelated model/transport/control work. The scoped wind upload does not include that whole renderer or its v12 assets. This profile is context for the integrated Room evidence.

```js
export const CAMERA_ROOM_LIGHTING=Object.freeze({
  closed:Object.freeze({ambient:.72,fill:.32,key:2.9,environment:.38,keyColor:0xffdfb1}),
  open:Object.freeze({ambient:.65,fill:.55,key:2.85,environment:.4,keyColor:0xffe7c9}),
});

export function sampleCameraLighting(progress) {
  const p=Number.isFinite(Number(progress))?Math.max(0,Math.min(1,Number(progress))):0;
  const {closed,open}=CAMERA_ROOM_LIGHTING;
  const mix=(from,to)=>p===0?from:p===1?to:from+(to-from)*p;
  return {progress:p,ambient:mix(closed.ambient,open.ambient),fill:mix(closed.fill,open.fill),key:mix(closed.key,open.key),environment:mix(closed.environment,open.environment)};
}

```
