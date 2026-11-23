import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { WINDOW_WIND, windowWindFrame, createWindowWind, prepareWindowWind, copyWindowWind } from '../public/portfolio/assets/js/scenes/window-wind.js';

const root = new URL('../public/portfolio/', import.meta.url);
const repoRoot = new URL('../', import.meta.url);

test('Outdoor foliage frames retain the approved window registration with twelve chronological drawings per second over six seconds',()=>{
  assert.deepEqual(WINDOW_WIND.box,[350,0,628,304]);
  assert.deepEqual(WINDOW_WIND.panes,[[362,0,125,49],[520,0,266,49],[820,0,147,49],[362,78,126,214],[520,78,266,215],[820,78,147,214]]);
  assert.deepEqual(WINDOW_WIND.fixed,[[395,214,194,122],[515,90,145,176],[837,259,406,257]]);
  assert.equal(WINDOW_WIND.source,'/assets/room/window-foliage-v8/foliage-frames.webp');
  assert.equal(WINDOW_WIND.still,'/assets/room/window-foliage-v8/foliage-still.webp');
  assert.equal(WINDOW_WIND.fps,12);assert.equal(WINDOW_WIND.frames,72);
  assert.equal(WINDOW_WIND.columns,12);assert.equal(WINDOW_WIND.rows,6);
  assert.equal(WINDOW_WIND.frames/WINDOW_WIND.fps*1000,6000);
  for(const [time,frame] of [[-100,0],[NaN,0],[Infinity,0],[-Infinity,0],[undefined,0],[0,0],[.1,0],[83.333,0],[83.334,1],[166.666,1],[166.667,2],[999.999,11],[1000,12],[4999.999,59],[5000,60],[5999.999,71],[6000,0],[6083.334,1]]){
    assert.equal(windowWindFrame(time),frame,`time ${time} must select a whole held artwork frame`);
  }
});

test('Outdoor animation exports seventy-two chronological opaque whole-scene cels and a clean still',async()=>{
  const manifest=JSON.parse(await readFile(new URL('assets/room/window-foliage-v8/provenance.json',root),'utf8'));
  const atlas=await readFile(new URL(WINDOW_WIND.source.slice(1),root));
  const still=await readFile(new URL(WINDOW_WIND.still.slice(1),root));
  assert.equal(manifest.version,8);assert.equal(manifest.format,'opaque-window-cels');
  assert.deepEqual(manifest.sourceBox,WINDOW_WIND.box);assert.deepEqual(manifest.frameSize,[628,304]);
  assert.deepEqual(manifest.dimensions,[WINDOW_WIND.columns*628,WINDOW_WIND.rows*304]);
  assert.equal(manifest.frames,WINDOW_WIND.frames);assert.equal(manifest.columns,WINDOW_WIND.columns);assert.equal(manifest.rows,WINDOW_WIND.rows);assert.equal(manifest.fps,WINDOW_WIND.fps);
  assert.equal(manifest.keyDrawings,72,'the outdoor field needs seventy-two complete chronological drawings, not repeated or reordered holds');
  assert.equal(manifest.uniqueKeyHashes,72);assert(Math.abs(manifest.loopMs-WINDOW_WIND.frames/WINDOW_WIND.fps*1000)<.001);
  assert.deepEqual(manifest.timeline,Array.from({length:WINDOW_WIND.frames},(_,i)=>i),'each exposure must use its own authored drawing');
  const geometry=manifest.sourceGeometry,chronology=manifest.chronologicalPose,support=manifest.anchoredSupport;
  const rigBytes=await readFile(new URL(geometry.editableRig,repoRoot)),rig=JSON.parse(rigBytes);
  assert.equal(createHash('sha256').update(rigBytes).digest('hex'),geometry.rigSha256,'the provenance must identify the exact editable geometry shipped with the frames');
  assert.equal(rig.version,8);assert.equal(rig.kind,'native-editable-foliage-rig');assert.deepEqual(rig.frameSize,[628,304]);
  assert.equal(rig.motion.frames,WINDOW_WIND.frames);assert.equal(rig.motion.fps,WINDOW_WIND.fps);assert.equal(rig.motion.loopMs,6000);
  const leaves=rig.sprays.flatMap(spray=>spray.leaves),leafIds=leaves.map(leaf=>leaf.id),twigIds=rig.sprays.map(spray=>`${spray.id}-twig`);
  assert(rig.sprays.length>0&&leaves.length>0,'wind motion needs persistent source geometry');
  assert.equal(geometry.sprays,rig.sprays.length);assert.equal(geometry.persistentLeaves,leaves.length);
  assert.equal(new Set(leafIds).size,leaves.length,'leaf identities must remain unique across the whole rig');
  assert.equal(new Set(twigIds).size,twigIds.length,'each support must retain a distinct twig identity');
  assert.deepEqual(geometry.persistentLeafIds,leafIds);assert.deepEqual(geometry.persistentTwigIds,twigIds);
  assert(rig.drawing.leafContour.length>=8&&rig.drawing.leafContour.every(point=>point.length===2&&point.every(Number.isFinite)),'the editable leaves need finite shaped contours rather than rectangular bitmap cutouts');
  assert(leaves.every(leaf=>leaf.length>0&&leaf.width>0),'each persistent leaf needs positive source dimensions');
  assert.deepEqual(chronology.sourceOrder,manifest.timeline,'source poses must remain in authored chronological order');
  assert.equal(chronology.reordered,false);assert.equal(chronology.tsp,false);assert.equal(chronology.crossfade,false);
  assert.equal(support.canonical,true);assert(support.staticPixels>0&&support.heldOutdoorPixels>0,'window architecture and canonical woody supports need protected pixels');
  assert.deepEqual(support.roots.map(({id,nativeRoot,displacement})=>({id,nativeRoot,displacement})),rig.sprays.map(spray=>({id:spray.id,nativeRoot:spray.anchor,displacement:[0,0]})),'every twig stays attached to its original canonical junction throughout the gust');
  assert(support.roots.every(root=>root.protectedByCanonicalSupportMask&&root.canonicalRGBA.length===4&&root.canonicalRGBA.every(channel=>Number.isInteger(channel)&&channel>=0&&channel<=255)&&root.canonicalRGBA[3]===255),'every root must be protected by the actual opaque canonical support');
  assert.match(support.staticMaskSha256,/^[a-f0-9]{64}$/);assert.match(support.heldOutdoorMaskSha256,/^[a-f0-9]{64}$/);
  assert.equal(manifest.unchangedStaticPixelChecks.canonicalRef,true);assert.equal(manifest.unchangedStaticPixelChecks.allFramesPassed,true);
  const underpainting=manifest.canonicalUnderpainting,canonicalBytes=await readFile(new URL(underpainting.source,repoRoot));
  assert.equal(createHash('sha256').update(canonicalBytes).digest('hex'),underpainting.sourceSha256,'static pixels must be checked against the approved canonical room artwork');
  assert.equal(rig.underpainting.source,underpainting.source);assert.deepEqual(rig.underpainting.sourceBox,WINDOW_WIND.box);
  assert.equal(underpainting.noPartialCleanup,true);assert.equal(underpainting.noBroadLaptopGuard,true);
  assert.equal(manifest.perSprayPatches,false);assert(!Object.hasOwn(manifest,'sprays'));assert(!Object.hasOwn(manifest,'cleanupMask'),'whole-scene artwork must not depend on cutout cleanup patches');
  assert.equal(manifest.fullOpaquePixels,628*304,'each complete exported drawing must fill every background pixel');
  assert.equal(createHash('sha256').update(atlas).digest('hex'),manifest.atlasSha256,'coverage reports must describe the exact shipped atlas bytes');
  assert.equal(createHash('sha256').update(still).digest('hex'),manifest.stillSha256,'reduced motion must use the matching clean exterior');
  assert.equal(manifest.frameReports.length,WINDOW_WIND.frames);
  assert.deepEqual(manifest.frameReports.map(report=>report.frame),Array.from({length:WINDOW_WIND.frames},(_,i)=>i));
  for(const report of manifest.frameReports){
    assert.equal(report.fullOpaquePixels,628*304,`frame ${report.frame} cannot expose gaps beneath its foliage`);
    assert.equal(report.staticChangedPixels,0,`frame ${report.frame} must retain the canonical window architecture and fern`);
    assert.equal(report.heldOutdoorChangedPixels,0,`frame ${report.frame} cannot jitter the cottage or substantial tree supports`);
  }
});

test('Spatial gust hierarchy retains fixed attachments, designed recovery and sampled loop continuity',async()=>{
  const manifest=JSON.parse(await readFile(new URL('assets/room/window-foliage-v8/provenance.json',root),'utf8'));
  const rig=JSON.parse(await readFile(new URL(manifest.sourceGeometry.editableRig,repoRoot),'utf8'));
  const {geometryAudit:audit}=manifest.hierarchy;
  assert(manifest.combinedDecodedBytes<64*1024*1024,'atlas and fallback together must stay within the native decode budget');
  assert.equal(manifest.shippedLosslessReadback.atlasMatchesNativeRGBA,true);
  assert.equal(manifest.shippedLosslessReadback.stillMatchesFrame0RGBA,true);
  assert(rig.parents.length>1&&new Set(rig.parents.map(p=>p.id)).size===rig.parents.length);
  for(const spray of rig.sprays){
    assert(rig.parents.some(parent=>parent.id===spray.parent),'every supporting twig belongs to the shared hierarchy');
    assert(spray.stiffness>0);
    for(const leaf of spray.leaves){
      assert(leaf.petioleLag<leaf.midribLag&&leaf.midribLag<leaf.tipLag,'flexible response must proceed from attachment toward tip');
      assert(Number.isInteger(leaf.flutterCycles)&&leaf.flutterCycles>1,'small leaf detail must close periodically over the loop');
      assert(rig.drawing.leafContours[leaf.contour],'persistent leaves use a declared native contour');
    }
  }
  assert.deepEqual(rig.wind.envelope[0],[0,0]);assert.deepEqual(rig.wind.envelope.at(-1),[1,0]);
  assert(rig.wind.envelope.some(([time,value])=>time>0&&time<1&&value===0),'the gust includes quiet time');
  assert(rig.wind.envelope.some(([,value])=>value<0),'recovery includes restrained recoil');
  assert.equal(audit.rootsFixed,true);assert.equal(audit.rootDrift,0);assert.equal(audit.allPolygonsSimple,true);
  assert.equal(audit.exactGeometryClosure,true);assert.equal(audit.exactRasterClosure,true);
  assert(audit.maxAdjacentLeafTipTravel<1.25,'no chronological exposure can jump a leaf tip');
  assert(audit.boundary.incomingVelocityChange<=audit.boundary.maxInteriorVelocityChange);
  assert(audit.boundary.outgoingVelocityChange<=audit.boundary.maxInteriorVelocityChange);
  assert.equal(manifest.lastFirstMotionCheck.from,71);assert.equal(manifest.lastFirstMotionCheck.to,0);
});

test('The Chat Check art pass preserves the approved gust timing, attachments and response hierarchy',async()=>{
  const prior=JSON.parse(await readFile(new URL('assets/room/window-foliage-v7/foliage-rig.json',root),'utf8'));
  const current=JSON.parse(await readFile(new URL('assets/room/window-foliage-v8/foliage-rig.json',root),'utf8'));
  assert.deepEqual(current.wind,prior.wind,'art integration cannot silently retime the shared gust');
  assert.deepEqual(current.parents,prior.parents,'related supports retain their response hierarchy');
  assert.deepEqual(current.drawing.palette,prior.drawing.palette,'the room palette stays authoritative');
  assert.equal(current.sprays.length,prior.sprays.length);
  for(const [i,spray]of current.sprays.entries()){
    const old=prior.sprays[i];assert.equal(spray.id,old.id);assert.deepEqual(spray.anchor,old.anchor);
    for(const field of ['parent','amplitude','stiffness'])assert.equal(spray[field],old[field]);
    assert.deepEqual(spray.leaves.map(l=>l.id),old.leaves.map(l=>l.id),'polish changes overlap, not leaf identity/count');
    for(const [j,leaf]of spray.leaves.entries())for(const field of ['petioleLag','midribLag','tipLag','flutterCycles','flutterPhase']){
      assert.equal(leaf[field],old.leaves[j][field],`${leaf.id}: preserve ${field}`);
    }
  }
});

function windCanvasFixture({image,frames,still,loadFrames,loadStill,copy=false}={}) {
  const calls={draw:[],clear:0,transforms:0,loads:0,stillLoads:0};
  const context={imageSmoothingEnabled:true,globalAlpha:1,filter:'none',save(){},restore(){},beginPath(){},rect(){},clip(){},moveTo(){},lineTo(){},closePath(){},transform(){calls.transforms++;},setTransform(){calls.transforms++;},translate(){calls.transforms++;},rotate(){calls.transforms++;},scale(){calls.transforms++;},clearRect(){calls.clear++;},drawImage(...args){calls.draw.push({args,clear:calls.clear,smoothing:this.imageSmoothingEnabled,alpha:this.globalAlpha,filter:this.filter});}};
  const document={createElement(){return windCanvasFixture().canvas;}};
  const canvas={width:628,height:304,dataset:copy?{windCopy:'true',windReady:'true',windTime:'100',windFrame:'1',windMode:'drawn',windSource:'atlas'}:{},ownerDocument:document,getContext:()=>context};
  const sourceImage=image||{complete:true,naturalWidth:1672,naturalHeight:941};
  const sheet=frames||{complete:true,naturalWidth:WINDOW_WIND.columns*628,naturalHeight:WINDOW_WIND.rows*304,width:WINDOW_WIND.columns*628,height:WINDOW_WIND.rows*304};
  const cleanStill=still||{complete:true,naturalWidth:628,naturalHeight:304,width:628,height:304};
  const root={querySelector:selector=>selector==='[data-window-wind]'?canvas:selector==='.master-background > img'?sourceImage:null};
  const queue=new Map();let next=0;
  const options={requestFrame:fn=>{queue.set(++next,fn);return next;},cancelFrame:id=>queue.delete(id),loadFrames:async()=>{calls.loads++;return loadFrames?loadFrames():sheet;},loadStill:async()=>{calls.stillLoads++;return loadStill?loadStill():cleanStill;}};
  const tick=time=>{assert.equal(queue.size,1,'one animation clock per live Room');const [id,fn]=queue.entries().next().value;queue.delete(id);fn(time);};
  return {canvas,root,calls,queue,options,tick,sheet,cleanStill,sourceImage};
}

async function withWindDocument(run) {
  const saved=Object.getOwnPropertyDescriptor(globalThis,'document');
  const document={documentElement:{dataset:{motion:'reduced'}}};
  Object.defineProperty(globalThis,'document',{configurable:true,value:document});
  try{return await run(document);}finally{if(saved)Object.defineProperty(globalThis,'document',saved);else delete globalThis.document;}
}

const windReady=view=>Promise.all([view.ready,view.framesReady,view.stillReady]);

test('Outdoor foliage canonical readiness never waits for an optional delayed atlas or clean still',async()=>withWindDocument(async document=>{
  let resolveFrames,resolveStill;
  const pendingFrames=new Promise(resolve=>{resolveFrames=resolve;}),pendingStill=new Promise(resolve=>{resolveStill=resolve;});
  const f=windCanvasFixture({loadFrames:()=>pendingFrames,loadStill:()=>pendingStill}),view=createWindowWind(f.root,f.options);
  view.setAvailable(false);delete document.documentElement.dataset.motion;view.setAvailable(true);
  let atlasSettled=false,stillSettled=false;view.framesReady.then(()=>{atlasSettled=true;});view.stillReady.then(()=>{stillSettled=true;});
  const categoryReadiness=prepareWindowWind(f.root,f.options);await Promise.all([view.ready,categoryReadiness]);
  assert.equal(atlasSettled,false);assert.equal(stillSettled,false,'optional exterior assets remain independent of navigation readiness');
  assert.equal(f.canvas.dataset.windReady,'true');assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windSource,'canonical');
  assert.deepEqual(f.calls.draw.at(-1).args,[f.sourceImage,350,0,628,304,0,0,628,304]);
  assert.equal(f.queue.size,0,'a pending atlas cannot start an empty animation loop');
  resolveStill(f.cleanStill);await view.stillReady;
  assert.equal(f.canvas.dataset.windSource,'still');assert.deepEqual(f.calls.draw.at(-1).args,[f.cleanStill,0,0,628,304,0,0,628,304]);
  resolveFrames(f.sheet);await view.framesReady;
  assert.equal(f.queue.size,1,'animation becomes available after the optional atlas arrives');
  f.tick(0);f.tick(100);assert.equal(f.canvas.dataset.windFrame,'1');view.destroy();
}));

test('Outdoor foliage retries the shared atlas after a transient loading failure on a later Room',async()=>withWindDocument(async document=>{
  const saved=Object.getOwnPropertyDescriptor(globalThis,'Image');let attempts=0;
  class RetryImage {
    constructor(){this.naturalWidth=WINDOW_WIND.columns*628;this.naturalHeight=WINDOW_WIND.rows*304;}
    decode(){return ++attempts===1?Promise.reject(Error('transient atlas failure')):Promise.resolve();}
  }
  Object.defineProperty(globalThis,'Image',{configurable:true,value:RetryImage});
  let first,second;
  try{
    const {createWindowWind:createRetryWind}=await import('../public/portfolio/assets/js/scenes/window-wind.js?atlas-retry-test');
    const failed=windCanvasFixture(),failedOptions={...failed.options};delete failedOptions.loadFrames;
    first=createRetryWind(failed.root,failedOptions);first.setAvailable(false);await windReady(first);
    assert.equal(failed.canvas.dataset.windFrame,'0');assert.equal(failed.queue.size,0);first.destroy();
    const retry=windCanvasFixture(),retryOptions={...retry.options};delete retryOptions.loadFrames;
    second=createRetryWind(retry.root,retryOptions);second.setAvailable(false);await windReady(second);
    assert.equal(attempts,2,'a failed shared atlas promise must not permanently poison later Rooms');
    delete document.documentElement.dataset.motion;second.setAvailable(true);retry.tick(0);retry.tick(100);
    assert.equal(retry.canvas.dataset.windFrame,'1');
  }finally{
    first?.destroy();second?.destroy();
    if(saved)Object.defineProperty(globalThis,'Image',saved);else delete globalThis.Image;
  }
}));

test('Outdoor foliage draws exact atlas cells without interpolation, crossfading or geometry transforms',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture(),view=createWindowWind(f.root,f.options);await windReady(view);
  view.setAvailable(false);delete document.documentElement.dataset.motion;view.setAvailable(true);
  const seen=new Set();
  for(let time=0;time<=WINDOW_WIND.frames/WINDOW_WIND.fps*1000;time+=25){
    f.tick(time);
    const frame=windowWindFrame(time),draw=f.calls.draw.at(-1);
    const expected=[f.sheet,(frame%WINDOW_WIND.columns)*628,Math.floor(frame/WINDOW_WIND.columns)*304,628,304,0,0,628,304];
    assert.deepEqual(draw.args,expected,'all normal-motion cels, including zero, use the actual redrawn artwork');
    assert.equal(f.calls.draw.filter(call=>call.clear===draw.clear).length,1,'an opaque cel replaces the full field without a redundant canonical underdraw');
    assert.equal(draw.smoothing,false,'pixel artwork must not be interpolated');
    assert.equal(draw.alpha,1,'frames must not crossfade');assert.equal(draw.filter,'none','filters must not spread or blur foliage');
    assert.equal(f.canvas.dataset.windFrame,String(frame));assert.equal(f.canvas.dataset.windSource,'atlas');seen.add(frame);
  }
  assert.equal(seen.size,72,'the full authored loop is reachable');assert.equal(f.calls.transforms,0);
  assert.equal(f.calls.loads,1);assert.equal(f.calls.stillLoads,1);view.destroy();
}));

test('Outdoor foliage keeps its real loop duration at 100 ms render intervals and after a delayed frame',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture(),view=createWindowWind(f.root,f.options);await windReady(view);
  view.setAvailable(false);delete document.documentElement.dataset.motion;view.setAvailable(true);
  for(let time=0;time<=6000;time+=100){
    f.tick(time);assert.equal(f.canvas.dataset.windTime,String(time),'slow render intervals cannot halve the animation clock');
    assert.equal(f.canvas.dataset.windFrame,String(windowWindFrame(time)));
  }
  const loopMs=WINDOW_WIND.frames/WINDOW_WIND.fps*1000;f.tick(loopMs);
  assert.equal(f.canvas.dataset.windTime,String(Math.round(loopMs)));assert.equal(f.canvas.dataset.windFrame,'0','the loop wraps at its authored wall-clock duration');
  f.tick(loopMs+250);assert.equal(f.canvas.dataset.windTime,String(Math.round(loopMs+250)));assert.equal(f.canvas.dataset.windFrame,'3','a delayed render skips missed exposures instead of stretching the loop');
  view.destroy();
}));

test('Outdoor foliage uses one clock, holds whole frames and excludes paused or hidden time',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture(),view=createWindowWind(f.root,f.options);await windReady(view);
  view.setAvailable(false);delete document.documentElement.dataset.motion;
  assert.equal(f.queue.size,0);assert.equal(createWindowWind(f.root,f.options),view);
  view.setAvailable(true);view.setAvailable(true);f.tick(0);const heldDraws=f.calls.draw.length;
  for(const time of [20,40,60,80])f.tick(time);
  assert.equal(f.calls.draw.length,heldDraws,'hold artwork between 83⅓ ms boundaries');assert.equal(f.canvas.dataset.windFrame,'0');
  f.tick(100);assert.equal(f.canvas.dataset.windFrame,'1');f.tick(200);f.tick(250);
  assert.equal(f.canvas.dataset.windTime,'250');assert.equal(f.canvas.dataset.windFrame,'3');
  view.setAvailable(false);assert.equal(f.queue.size,0);const pause=f.canvas.dataset.windTime,pose=f.canvas.dataset.windFrame;
  view.setAvailable(true);f.tick(10000);
  assert.equal(f.canvas.dataset.windTime,pause);assert.equal(f.canvas.dataset.windFrame,pose,'hidden/menu/travel time is excluded');
  f.tick(10100);assert.equal(f.canvas.dataset.windTime,'350');assert.equal(f.canvas.dataset.windFrame,'4');
  view.destroy();assert.equal(f.queue.size,0);const final=f.calls.draw.length;
  view.setAvailable(true);assert.equal(f.queue.size,0);assert.equal(f.calls.draw.length,final);
}));

test('Reduced motion uses the clean still rather than restoring the old blurred computer edge',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture(),view=createWindowWind(f.root,f.options);await windReady(view);
  view.setAvailable(false);delete document.documentElement.dataset.motion;view.setAvailable(true);f.tick(0);f.tick(100);
  assert.equal(f.canvas.dataset.windFrame,'1');document.documentElement.dataset.motion='reduced';view.setAvailable(true);
  assert.equal(f.queue.size,0);assert.equal(f.canvas.dataset.windTime,'0');assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windPlaying,'false');
  assert.equal(f.canvas.dataset.windSource,'still');assert.equal(f.calls.transforms,0);
  assert.deepEqual(f.calls.draw.at(-1).args,[f.cleanStill,0,0,628,304,0,0,628,304]);
  delete document.documentElement.dataset.motion;view.setAvailable(true);f.tick(20000);
  assert.equal(f.canvas.dataset.windTime,'0');assert.equal(f.canvas.dataset.windFrame,'0');view.destroy();
}));

test('Outdoor appearance identity repaints delayed clean stills even at the same frame and mode',async()=>withWindDocument(async()=>{
  let resolveStill;const pendingStill=new Promise(resolve=>{resolveStill=resolve;});
  const f=windCanvasFixture({loadStill:()=>pendingStill}),view=createWindowWind(f.root,f.options);
  view.setAvailable(false);await Promise.all([view.ready,view.framesReady]);
  assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windMode,'still');assert.equal(f.canvas.dataset.windSource,'atlas');
  assert.deepEqual(f.calls.draw.at(-1).args,[f.sheet,0,0,628,304,0,0,628,304],'cel zero provides a clean fallback while the still decodes');
  const before=f.calls.clear;resolveStill(f.cleanStill);await view.stillReady;
  assert.equal(f.calls.clear,before+1,'same-index, same-mode asset replacement still requires a repaint');
  assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windMode,'still');assert.equal(f.canvas.dataset.windSource,'still');
  assert.deepEqual(f.calls.draw.at(-1).args,[f.cleanStill,0,0,628,304,0,0,628,304]);view.destroy();
}));

test('Redrawn cel zero and the matching reduced still remain separate appearances at the same phase',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture(),view=createWindowWind(f.root,f.options);await windReady(view);
  view.setAvailable(false);assert.equal(f.canvas.dataset.windMode,'still');assert.equal(f.canvas.dataset.windSource,'still');
  delete document.documentElement.dataset.motion;view.setAvailable(true);f.tick(0);
  assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windMode,'drawn');assert.equal(f.canvas.dataset.windSource,'atlas');
  document.documentElement.dataset.motion='reduced';view.setAvailable(true);
  assert.equal(f.canvas.dataset.windFrame,'0');assert.equal(f.canvas.dataset.windMode,'still');assert.equal(f.canvas.dataset.windSource,'still');
  assert.deepEqual(f.calls.draw.at(-1).args,[f.cleanStill,0,0,628,304,0,0,628,304]);
  delete document.documentElement.dataset.motion;view.setAvailable(true);f.tick(10000);
  assert.equal(f.canvas.dataset.windMode,'drawn');assert.equal(f.calls.draw.at(-1).args[0],f.sheet);view.destroy();
}));

test('Aborted or failed source, atlas and still readiness cannot resurrect animation or reject navigation',async()=>withWindDocument(async document=>{
  delete document.documentElement.dataset.motion;
  let resolve;const pending=new Promise(r=>{resolve=r;});
  const f=windCanvasFixture({image:{complete:false,naturalWidth:0,decode:()=>pending}}),controller=new AbortController();
  const view=createWindowWind(f.root,{...f.options,signal:controller.signal});view.setAvailable(true);
  assert.equal(f.queue.size,0);controller.abort();const before=f.calls.draw.length;resolve();await windReady(view);
  assert.equal(f.calls.draw.length,before);assert.equal(f.queue.size,0);
  let resolveFrames,resolveStill;
  const pendingFrames=new Promise(r=>{resolveFrames=r;}),pendingStill=new Promise(r=>{resolveStill=r;});
  const atlas=windCanvasFixture({loadFrames:()=>pendingFrames,loadStill:()=>pendingStill}),atlasAbort=new AbortController();
  const atlasView=createWindowWind(atlas.root,{...atlas.options,signal:atlasAbort.signal});atlasView.setAvailable(true);await atlasView.ready;
  atlasAbort.abort();const atlasBefore=atlas.calls.draw.length;resolveFrames(atlas.sheet);resolveStill(atlas.cleanStill);await windReady(atlasView);
  assert.equal(atlas.calls.draw.length,atlasBefore);assert.equal(atlas.queue.size,0,'late optional readiness cannot repaint a detached Room');
  const failedRoom=windCanvasFixture({image:{complete:false,naturalWidth:0,decode:()=>Promise.reject(Error('room image unavailable'))}});
  const roomFallback=createWindowWind(failedRoom.root,failedRoom.options);roomFallback.setAvailable(true);await windReady(roomFallback);
  assert.equal(failedRoom.calls.draw.length,0);assert.equal(failedRoom.queue.size,0);roomFallback.destroy();
  const failedAtlas=windCanvasFixture({loadFrames:()=>Promise.reject(Error('sheet unavailable'))});
  const atlasFallback=createWindowWind(failedAtlas.root,failedAtlas.options);atlasFallback.setAvailable(true);await windReady(atlasFallback);
  assert.equal(failedAtlas.queue.size,0);assert.equal(failedAtlas.calls.transforms,0);
  assert.deepEqual(failedAtlas.calls.draw.at(-1).args,[failedAtlas.cleanStill,0,0,628,304,0,0,628,304],'atlas failure keeps the clean still');
  assert.equal(failedAtlas.canvas.dataset.windPlaying,'false');atlasFallback.destroy();
  document.documentElement.dataset.motion='reduced';
  const failedStill=windCanvasFixture({loadStill:()=>Promise.reject(Error('still unavailable'))});
  const stillFallback=createWindowWind(failedStill.root,failedStill.options);stillFallback.setAvailable(true);await windReady(stillFallback);
  assert.equal(failedStill.queue.size,0);assert.equal(failedStill.canvas.dataset.windSource,'atlas');
  assert.deepEqual(failedStill.calls.draw.at(-1).args,[failedStill.sheet,0,0,628,304,0,0,628,304]);stillFallback.destroy();
  const failedBoth=windCanvasFixture({loadFrames:()=>Promise.reject(Error('sheet unavailable')),loadStill:()=>Promise.reject(Error('still unavailable'))});
  const canonical=createWindowWind(failedBoth.root,failedBoth.options);canonical.setAvailable(true);await windReady(canonical);
  assert.deepEqual(failedBoth.calls.draw.at(-1).args,[failedBoth.sourceImage,350,0,628,304,0,0,628,304]);assert.equal(failedBoth.canvas.dataset.windSource,'canonical');canonical.destroy();
  const missing=createWindowWind({querySelector:()=>null},f.options);await missing.ready;missing.setAvailable(true);missing.destroy();
}));

test('Cloned Room backdrops retain bitmap, frame, phase, mode and appearance through delayed preparation',async()=>withWindDocument(async document=>{
  const from=windCanvasFixture(),active=createWindowWind(from.root,from.options);await windReady(active);active.setAvailable(false);
  delete document.documentElement.dataset.motion;active.setAvailable(true);from.tick(0);from.tick(250);active.setAvailable(false);
  let resolveFrames,resolveStill;
  const pendingFrames=new Promise(r=>{resolveFrames=r;}),pendingStill=new Promise(r=>{resolveStill=r;});
  const to=windCanvasFixture({loadFrames:()=>pendingFrames,loadStill:()=>pendingStill});copyWindowWind(from.root,to.root);
  assert.equal(to.calls.draw.length,1);assert.equal(to.calls.draw[0].args[0],from.canvas);
  for(const key of ['windTime','windFrame','windMode','windSource'])assert.equal(to.canvas.dataset[key],from.canvas.dataset[key],`copy ${key} with the pixels`);
  assert.equal(to.canvas.dataset.windCopy,'true');const snapshot={...to.canvas.dataset},draws=to.calls.draw.length;
  const backdrop=createWindowWind(to.root,to.options);await backdrop.ready;
  resolveFrames(to.sheet);await backdrop.framesReady;resolveStill(to.cleanStill);await backdrop.stillReady;
  assert.equal(to.calls.clear,0);assert.equal(to.calls.draw.length,draws,'optional decode cannot flash a replacement into the frozen category backdrop');
  for(const key of ['windTime','windFrame','windMode','windSource'])assert.equal(to.canvas.dataset[key],snapshot[key]);
  assert.equal(to.queue.size,0);
  const empty=windCanvasFixture(),untouched=windCanvasFixture();copyWindowWind(empty.root,untouched.root);assert.equal(untouched.calls.draw.length,0);
  active.destroy();backdrop.destroy();
}));

test('An activated copied Room never flashes its old canonical crop while optional replacements are pending',async()=>withWindDocument(async document=>{
  const f=windCanvasFixture({copy:true,loadFrames:()=>null,loadStill:()=>null}),view=createWindowWind(f.root,f.options);
  delete document.documentElement.dataset.motion;view.setAvailable(true);await windReady(view);
  assert.equal(f.calls.clear,0);assert.equal(f.calls.draw.length,0);assert.equal(f.canvas.dataset.windSource,'atlas');assert.equal(f.canvas.dataset.windFrame,'1');
  assert.equal(f.queue.size,0);view.destroy();
}));

test('An activated copied Room resumes its copied phase and an already aborted Room stays inert',async()=>withWindDocument(async document=>{
  const reset=windCanvasFixture(),inactive=createWindowWind(reset.root,reset.options);inactive.setAvailable(false);await windReady(inactive);inactive.destroy();
  const f=windCanvasFixture({copy:true}),view=createWindowWind(f.root,f.options);
  delete document.documentElement.dataset.motion;view.setAvailable(true);await windReady(view);f.tick(10000);
  assert.equal(f.canvas.dataset.windTime,'100');assert.equal(f.canvas.dataset.windFrame,'1','activation cannot restart a copied camera pose at zero');
  f.tick(10100);assert.equal(f.canvas.dataset.windTime,'200');assert.equal(f.canvas.dataset.windFrame,'2');view.destroy();
  const controller=new AbortController();controller.abort();const aborted=windCanvasFixture();
  const unavailable=createWindowWind(aborted.root,{...aborted.options,signal:controller.signal});await windReady(unavailable);unavailable.setAvailable(true);
  assert.equal(aborted.calls.draw.length,0);assert.equal(aborted.queue.size,0);unavailable.destroy();
}));
