import { isReducedMotion } from '../utils.js?v=7b4e2590651c';

// Opaque outdoor scene cels, registered to the approved 1672 × 941 room.
// Each cel paints its revealed background as well as the changing foliage.
// Sample whole drawings; never move separate cutouts, warp or crossfade them.
export const WINDOW_WIND=Object.freeze({
  box:[350,0,628,304],fps:12,frames:72,columns:12,rows:6,
  source:'/assets/room/window-foliage-v7/foliage-frames.webp',
  still:'/assets/room/window-foliage-v7/foliage-still.webp',
  // QA landmarks only. Cels retain the canonical underpainting and anchors;
  // persistent leaf and twig geometry supplies chronological foliage poses;
  // the authoritative AI sprite above the canvas supplies the laptop outline.
  // Clipping to conservative glass rectangles would shear nearby foliage.
  panes:[[362,0,125,49],[520,0,266,49],[820,0,147,49],
    [362,78,126,214],[520,78,266,215],[820,78,147,214]],
  fixed:[[395,214,194,122],[515,90,145,176],[837,259,406,257]],
});
export function windowWindFrame(milliseconds) {
  const time=Number(milliseconds);
  return Number.isFinite(time)?Math.floor(Math.max(0,time)*WINDOW_WIND.fps/1000)%WINDOW_WIND.frames:0;
}
const views=new WeakMap();
let windTime=0,framesReady,stillReady;

function loadWindowFrames() {
  if(!framesReady)framesReady=(async()=>{
    const image=new Image();image.src=WINDOW_WIND.source;await image.decode();
    if(image.naturalWidth!==WINDOW_WIND.box[2]*WINDOW_WIND.columns||image.naturalHeight!==WINDOW_WIND.box[3]*WINDOW_WIND.rows)throw Error('Invalid window frame atlas');
    return image;
  })().catch(()=>{framesReady=null;return null;});
  return framesReady;
}

function loadWindowStill() {
  if(!stillReady)stillReady=(async()=>{
    const image=new Image();image.src=WINDOW_WIND.still;await image.decode();
    if(image.naturalWidth!==WINDOW_WIND.box[2]||image.naturalHeight!==WINDOW_WIND.box[3])throw Error('Invalid window still');
    return image;
  })().catch(()=>{stillReady=null;return null;});
  return stillReady;
}

export function createWindowWind(root,{signal,requestFrame=requestAnimationFrame,cancelFrame=cancelAnimationFrame,loadFrames=loadWindowFrames,loadStill=loadWindowStill}={}) {
  const canvas=root?.querySelector?.('[data-window-wind]');
  if(!canvas)return {ready:Promise.resolve(),setAvailable(){},destroy(){}};
  if(views.has(canvas))return views.get(canvas);
  const image=root.querySelector('.master-background > img'),context=canvas.getContext('2d');
  if(!context||!image)return {ready:Promise.resolve(),setAvailable(){},destroy(){}};
  let sheet,still,sourceReady=false,frame=null,last=null,available=false,activated=false,disposed=false;
  let paintedFrame=canvas.dataset.windCopy==='true'?Number(canvas.dataset.windFrame):-1;
  let paintedMode=canvas.dataset.windCopy==='true'?canvas.dataset.windMode:null;
  let paintedSource=canvas.dataset.windCopy==='true'?canvas.dataset.windSource:null;
  const [left,top,width,height]=WINDOW_WIND.box;
  function paint(time) {
    if(!sourceReady||disposed)return;
    const mode=!sheet||isReducedMotion()?'still':'drawn';
    const index=mode==='drawn'?windowWindFrame(time):0;
    const artwork=mode==='drawn'?sheet:still||sheet;
    const source=artwork===sheet&&sheet?'atlas':artwork===still&&still?'still':'canonical';
    // A copied camera backdrop remains exact until it becomes the active Room.
    // Never replace a good copied bitmap with the older canonical loading crop.
    if(canvas.dataset.windCopy==='true'&&(!activated||(source==='canonical'&&paintedSource!=='canonical')))return;
    canvas.dataset.windTime=String(Math.round(time));
    if(index===paintedFrame&&mode===paintedMode&&source===paintedSource)return;
    context.clearRect(0,0,width,height);
    context.save();
    context.imageSmoothingEnabled=false;
    if(artwork)context.drawImage(artwork,index%WINDOW_WIND.columns*width,Math.floor(index/WINDOW_WIND.columns)*height,width,height,0,0,width,height);
    else context.drawImage(image,left,top,width,height,0,0,width,height);
    context.restore();paintedFrame=index;paintedMode=mode;paintedSource=source;
    delete canvas.dataset.windCopy;
    canvas.dataset.windFrame=String(index);canvas.dataset.windMode=mode;canvas.dataset.windSource=source;canvas.dataset.windReady='true';
  }
  const stop=()=>{if(frame!==null)cancelFrame(frame);frame=null;last=null;};
  const tick=now=>{
    frame=null;if(disposed||!available||!sourceReady||!sheet)return;
    if(last!==null)windTime+=Math.max(0,now-last);last=now;
    paint(windTime);frame=requestFrame(tick);
  };
  const start=()=>{if(available&&sourceReady&&sheet&&!disposed&&frame===null)frame=requestFrame(tick);};
  const refresh=()=>{
    if(disposed||signal?.aborted||!sourceReady)return;
    paint(isReducedMotion()?0:windTime);
    canvas.dataset.windPlaying=String(available&&!!sheet);start();
  };
  const view={
    ready:Promise.resolve(),framesReady:Promise.resolve(),stillReady:Promise.resolve(),
    setAvailable(value){
      if(disposed)return;
      if(value&&!activated&&canvas.dataset.windCopy==='true'){
        const copiedTime=Number(canvas.dataset.windTime);
        if(Number.isFinite(copiedTime))windTime=Math.max(0,copiedTime);
      }
      activated=activated||!!value;
      available=!!value&&!isReducedMotion();
      if(isReducedMotion()){windTime=0;stop();paint(0);}
      else if(available)start();else stop();
      canvas.dataset.windPlaying=String(available&&!!sheet);
    },
    destroy(){disposed=true;available=false;stop();canvas.dataset.windPlaying='false';},
  };
  views.set(canvas,view);signal?.addEventListener('abort',()=>view.destroy(),{once:true});
  // Optional foliage must never hold up a camera move or category navigation.
  view.ready=(image.complete&&image.naturalWidth?Promise.resolve():image.decode())
    .then(()=>{if(disposed||signal?.aborted)return;sourceReady=true;refresh();})
    .catch(()=>{/* The unchanged underlying room remains the loading/error fallback. */});
  view.framesReady=Promise.resolve().then(loadFrames).catch(()=>null)
    .then(loaded=>{if(disposed||signal?.aborted)return;sheet=loaded;refresh();});
  view.stillReady=Promise.resolve().then(loadStill).catch(()=>null)
    .then(loaded=>{if(disposed||signal?.aborted)return;still=loaded;refresh();});
  return view;
}

export const prepareWindowWind=(root,options)=>createWindowWind(root,options).ready;
export function copyWindowWind(source,target) {
  const from=source?.querySelector?.('[data-window-wind]'),to=target?.querySelector?.('[data-window-wind]');
  if(!from||!to||from.dataset.windReady!=='true')return;
  to.getContext('2d')?.drawImage(from,0,0);
  to.dataset.windCopy='true';to.dataset.windReady='true';to.dataset.windTime=from.dataset.windTime;to.dataset.windFrame=from.dataset.windFrame;to.dataset.windMode=from.dataset.windMode;to.dataset.windSource=from.dataset.windSource;
}
