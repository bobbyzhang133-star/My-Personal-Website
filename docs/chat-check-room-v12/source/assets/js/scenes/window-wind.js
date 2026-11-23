import { isReducedMotion } from '../utils.js?v=23eef35c0762';

// Opaque outdoor scene cels, registered to the approved 1672 × 941 room.
// Each cel paints its revealed background as well as the changing foliage.
// Sample whole drawings; never move separate cutouts, warp or crossfade them.
export const WINDOW_WIND=Object.freeze({
  box:[350,0,628,304],fps:12,frames:216,columns:6,rows:6,
  source:'/assets/room/window-foliage-v12/foliage-frames.webp',
  still:'/assets/room/window-foliage-v12/foliage-still.webp',
  // QA aperture landmarks only. Source-derived canopy contours fill the
  // outdoor field; fixed subject masks and house/leaf depth live in the
  // authoring rig/provenance, never broad frozen subject rectangles.
  // The authoritative AI sprite above the canvas supplies the laptop outline.
  // Clipping to conservative glass rectangles would shear nearby foliage.
  panes:[[362,0,125,49],[520,0,266,49],[820,0,147,49],
    [362,78,126,214],[520,78,266,215],[820,78,147,214]],
});
export function windowWindFrame(milliseconds) {
  const time=Number(milliseconds);
  return Number.isFinite(time)?Math.floor(Math.max(0,time)*WINDOW_WIND.fps/1000)%WINDOW_WIND.frames:0;
}
const views=new WeakMap();
const framesPerPage=WINDOW_WIND.columns*WINDOW_WIND.rows;
const pageCount=WINDOW_WIND.frames/framesPerPage;
const pageForFrame=frame=>Math.floor(frame/framesPerPage);
const pageForTime=time=>pageForFrame(windowWindFrame(time));
const nextPage=page=>(page+1)%pageCount;
const sharedPages=new Map();
let windTime=0,stillReady;

async function loadWindowFrames(page) {
  const image=new Image();
  const suffix=String(page+1).padStart(2,'0');
  image.src=page===0?WINDOW_WIND.source:WINDOW_WIND.source.replace('.webp',`-${suffix}.webp`);
  await image.decode();
  if(image.naturalWidth!==WINDOW_WIND.box[2]*WINDOW_WIND.columns||image.naturalHeight!==WINDOW_WIND.box[3]*WINDOW_WIND.rows)throw Error('Invalid window frame atlas');
  return image;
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
  const pages=loadFrames===loadWindowFrames?sharedPages:new Map();
  let still,sourceReady=false,frame=null,last=null,available=false,activated=false,disposed=false;
  let paintedFrame=canvas.dataset.windCopy==='true'?Number(canvas.dataset.windFrame):-1;
  let paintedMode=canvas.dataset.windCopy==='true'?canvas.dataset.windMode:null;
  let paintedSource=canvas.dataset.windCopy==='true'?canvas.dataset.windSource:null;
  const [left,top,width,height]=WINDOW_WIND.box;

  function requestPage(page,retryFailed=false) {
    const existing=pages.get(page);
    if(existing&&(!existing.failed||(!retryFailed&&performance.now()<existing.retryAt)))return existing.ready;
    const entry={image:null,failed:false,retryAt:0};
    entry.ready=Promise.resolve().then(()=>loadFrames(page)).catch(()=>null).then(image=>{
      entry.image=image;
      entry.failed=!image;
      entry.retryAt=performance.now()+1500;
    });
    pages.set(page,entry);
    return entry.ready;
  }

  function retainPlaybackPages(page) {
    const upcoming=nextPage(page);
    for(const key of pages.keys())if(key!==page&&key!==upcoming)pages.delete(key);
  }

  function paint(time) {
    if(!sourceReady||disposed)return;
    const playbackFrame=windowWindFrame(time);
    const sheet=pages.get(pageForFrame(playbackFrame))?.image;
    const mode=sheet&&!isReducedMotion()?'drawn':'still';
    const index=mode==='drawn'?playbackFrame:0;
    const artwork=mode==='drawn'?sheet:still||pages.get(0)?.image;
    const source=!artwork?'canonical':artwork===still?'still':'atlas';
    // A copied camera backdrop remains exact until it becomes the active Room.
    // Never replace a good copied bitmap with the older canonical loading crop.
    if(canvas.dataset.windCopy==='true'&&(!activated||(!isReducedMotion()&&mode==='still'&&paintedMode==='drawn')||(source==='canonical'&&paintedSource!=='canonical')))return;
    canvas.dataset.windTime=String(Math.floor(time));
    if(index===paintedFrame&&mode===paintedMode&&source===paintedSource)return;
    context.clearRect(0,0,width,height);
    context.save();
    context.imageSmoothingEnabled=false;
    const cell=index%framesPerPage;
    if(artwork)context.drawImage(artwork,cell%WINDOW_WIND.columns*width,Math.floor(cell/WINDOW_WIND.columns)*height,width,height,0,0,width,height);
    else context.drawImage(image,left,top,width,height,0,0,width,height);
    context.restore();paintedFrame=index;paintedMode=mode;paintedSource=source;
    delete canvas.dataset.windCopy;
    canvas.dataset.windFrame=String(index);canvas.dataset.windMode=mode;canvas.dataset.windSource=source;canvas.dataset.windReady='true';
  }
  const stop=()=>{if(frame!==null)cancelFrame(frame);frame=null;last=null;};
  const tick=now=>{
    frame=null;if(disposed||!available||!sourceReady)return;
    const target=windTime+(last===null?0:Math.max(0,now-last));
    last=now;
    const page=pageForTime(windTime),targetPage=pageForTime(target);
    if(pages.get(targetPage)?.image){
      windTime=target;
    }else if(targetPage!==page){
      // Hold the last cel of this page if a slow or failed request delays
      // the next page. Keep elapsed animation time separate from that wait.
      const pageMs=framesPerPage*1000/WINDOW_WIND.fps;
      windTime=Math.max(windTime,(Math.floor(windTime/pageMs)+1)*pageMs-1);
    }
    const currentPage=pageForTime(windTime);
    if(currentPage!==page)retainPlaybackPages(currentPage);
    paint(windTime);
    if(windowWindFrame(windTime)%framesPerPage>=10)requestPage(nextPage(currentPage));
    frame=requestFrame(tick);
  };
  const canPlay=()=>available&&!!pages.get(pageForTime(windTime))?.image;
  const start=()=>{if(canPlay()&&sourceReady&&!disposed&&frame===null)frame=requestFrame(tick);};
  const refresh=()=>{
    if(disposed||signal?.aborted||!sourceReady)return;
    paint(isReducedMotion()?0:windTime);
    canvas.dataset.windPlaying=String(canPlay());start();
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
      else if(available){
        const page=pageForTime(windTime);
        if(!pages.has(page)){retainPlaybackPages(page);requestPage(page).then(refresh);}
        start();
      }else stop();
      canvas.dataset.windPlaying=String(canPlay());
    },
    destroy(){disposed=true;available=false;stop();canvas.dataset.windPlaying='false';},
  };
  views.set(canvas,view);signal?.addEventListener('abort',()=>view.destroy(),{once:true});
  // Optional foliage must never hold up a camera move or category navigation.
  view.ready=(image.complete&&image.naturalWidth?Promise.resolve():image.decode())
    .then(()=>{if(disposed||signal?.aborted)return;sourceReady=true;refresh();})
    .catch(()=>{/* The unchanged underlying room remains the loading/error fallback. */});
  const initialPage=isReducedMotion()?0:pageForTime(Number(canvas.dataset.windTime??windTime));
  if(!signal?.aborted){
    retainPlaybackPages(initialPage);
    view.framesReady=requestPage(initialPage,true).then(refresh);
  }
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
