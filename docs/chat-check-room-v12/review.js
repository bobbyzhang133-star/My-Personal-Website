import { WINDOW_WIND, createWindowWind } from './source/assets/js/scenes/window-wind.js';

const root=document.querySelector('#live');
const canvas=root.querySelector('[data-window-wind]');
const source=document.querySelector('#source');
const canonical=document.querySelector('#canonical');
const pause=document.querySelector('#pause');
const reduced=document.querySelector('#reduced');
const status=document.querySelector('#status');
const media=matchMedia('(prefers-reduced-motion: reduce)');
const controller=new AbortController();
let paused=false;
let loadFailure='';
const view=createWindowWind(root,{signal:controller.signal});
const version=/window-foliage-([^/]+)/.exec(WINDOW_WIND.source)?.[1]||'current';
const duration=WINDOW_WIND.frames/WINDOW_WIND.fps;
const metadata=document.querySelector('#metadata');
const pageCount=WINDOW_WIND.frames/(WINDOW_WIND.columns*WINDOW_WIND.rows);
for(const [label,value] of [['Artwork',version],['Cels',WINDOW_WIND.frames],['Rate',WINDOW_WIND.fps+' fps'],['Loop',duration+' seconds'],['Pages',pageCount],['Each page',WINDOW_WIND.columns+' × '+WINDOW_WIND.rows],['Decoded per page',(WINDOW_WIND.box[2]*WINDOW_WIND.columns*WINDOW_WIND.box[3]*WINDOW_WIND.rows*4/1024/1024).toFixed(2)+' MiB']]){
 const item=document.createElement('span');const name=document.createElement('b');name.textContent=label+': ';item.append(name,document.createTextNode(String(value)));metadata.append(item);
}
metadata.firstElementChild?.remove();

function availability(){
  document.documentElement.dataset.motion=reduced.checked||media.matches?'reduced':'full';
  view.setAvailable(!paused&&!document.hidden);
  pause.setAttribute('aria-pressed',String(paused));
  pause.textContent=paused?'Resume animation':'Pause animation';
}
function updateStatus(){
  if(loadFailure){status.textContent=loadFailure;return;}
  const ready=canvas.dataset.windReady==='true';
  const system=media.matches?' · system reduced motion':'';
  status.textContent=ready
    ?'Frame '+(Number(canvas.dataset.windFrame||0)+1)+' / '+WINDOW_WIND.frames+' · '+(canvas.dataset.windSource||'loading')+' · '+(canvas.dataset.windPlaying==='true'?'playing':reduced.checked||media.matches?'reduced still':'paused')+system
    :'Loading native artwork…';
}
pause.addEventListener('click',()=>{paused=!paused;availability();updateStatus();});
reduced.addEventListener('change',()=>{availability();updateStatus();});
document.addEventListener('visibilitychange',availability,{signal:controller.signal});
media.addEventListener('change',()=>{availability();updateStatus();},{signal:controller.signal});

try{
  await source.decode();
  const [x,y,w,h]=WINDOW_WIND.box;
  const ctx=canonical.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(source,x,y,w,h,0,0,w,h);
  await Promise.all([view.ready,view.framesReady,view.stillReady]);
  pause.disabled=false;
  availability();updateStatus();
  if(canvas.dataset.windSource==='canonical'){
    status.classList.add('error');
    loadFailure='Candidate artwork unavailable; showing the canonical fallback.';
    updateStatus();
  }
}catch(error){
  status.classList.add('error');
  loadFailure='Artwork could not load. Start the review server; see README.';
  updateStatus();
  console.error(error);
}
const timer=setInterval(updateStatus,125);
addEventListener('pagehide',()=>{clearInterval(timer);controller.abort();},{once:true});

try{
  const response=await fetch('./manifest.json',{cache:'no-store'});
  const manifest=await response.json();
  const items=manifest.evidence||[];
  document.querySelector('#evidence-note').textContent=items.length
    ?'Selected integrated Room evidence. Capture dates, conditions and limitations are recorded in the packet README.'
    :'Draft packet: final integrated Room screenshots, motion evidence and verification receipt have not been attached.';
  for(const item of items){
    const link=document.createElement('a');link.href=item.path;link.textContent=item.title;document.querySelector('#evidence').append(link);
  }
}catch{/* Playback remains usable without the optional review manifest. */}

const lighting=document.querySelector('#lighting');lighting.addEventListener('change',()=>document.querySelector('#light-source').classList.toggle('fields-off',!lighting.checked));
