import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve, relative } from 'node:path';

// Native source-color contours, not sampled/warped raster animation. All fine
// paint planes share a small continuous tree/limb field, including shared edges.
const root=resolve(import.meta.dirname,'..'),art=resolve(root,'artifacts/window-canopy-v12'),out=resolve(root,'public/portfolio/assets/room/window-foliage-v12');
const W=628,H=304,N=W*H,FRAMES=216,COLS=6,ROWS=6,PAGE_FRAMES=36,PAGES=6,FPS=12,LOOP_MS=18000,draft=process.argv.includes('--draft');
const magick='/opt/homebrew/bin/magick',run=(args,input)=>execFileSync(magick,args,{input,maxBuffer:160*1024*1024});
const sha=b=>createHash('sha256').update(b).digest('hex'),local=p=>relative(root,p),save=(p,x)=>writeFileSync(p,`${JSON.stringify(x,null,2)}\n`);
const png=(b,w,h,p)=>run(['-size',`${w}x${h}`,'-depth','8','rgba:-',p],b);
const rgba=p=>run([p,'-alpha','on','-depth','8','rgba:-']);
const option=(name,fallback)=>process.argv.find(x=>x.startsWith(`--${name}=`))?.slice(name.length+3)||fallback;
const helper=resolve(root,option('source-dir','artifacts/window-canopy-v12-extraction'));
const normalized=!helper.endsWith('window-canopy-v11-extraction');
const input=name=>resolve(helper,name);
const modelPath=input(option('model',normalized?'components-model.json':'components-model-v3.json'));
const foliageMaskPath=input(normalized?'foliage-mask.png':'foliage-mask-v3.png'),fixedMaskPath=input(normalized?'fixed-mask.png':'fixed-mask-v3.png'),approvedRestPath=input(normalized?'rest-composite-96.png':'rest-composite-96-v3.png');
const model=JSON.parse(readFileSync(modelPath,'utf8')),source=resolve(root,'public/portfolio/assets/room/master/studio-environment-v2.webp');
mkdirSync(art,{recursive:true});mkdirSync(out,{recursive:true});mkdirSync(resolve(art,'poses'),{recursive:true});
const canonical=rgba(resolve(helper,'canonical-native.png')),maskRGBA=rgba(foliageMaskPath),fixedRGBA=rgba(fixedMaskPath);
if(canonical.length!==N*4)throw Error('Canonical crop is not native628×304');
const fixed=Uint8Array.from({length:N},(_,i)=>fixedRGBA[i*4]>127?1:0),foliage=Uint8Array.from({length:N},(_,i)=>maskRGBA[i*4]>127&&!fixed[i]?1:0);
// Clear exactly the traced source surface coverage. A clear-only halo was
// rejected: it exposed unpainted hairline channels even at rest. Any future
// fringe must be added as real source contours before it can be cleared.
const clear=Uint8Array.from(foliage);
const houseMaskPath=resolve(helper,'house-base-visible-mask.png'),houseMaskRGBA=rgba(houseMaskPath),hiddenHousePath=resolve(helper,'hidden-house-fill.png'),hiddenHouse=rgba(hiddenHousePath);
const houseVisible=Uint8Array.from({length:N},(_,i)=>houseMaskRGBA[i*4]>127?1:0);
const palette=model.palette.map(hex=>[parseInt(hex.slice(1,3),16),parseInt(hex.slice(3,5),16),parseInt(hex.slice(5,7),16),255]);
const safeGreen=([r,g,b])=>g>=r-3&&b>=g*.65&&g-b>=5&&r<195&&g<205;
const safeSky=([r,g,b])=>r>225&&g>210&&b>155;
let backgroundPalette=palette.filter(c=>safeGreen(c)||safeSky(c));
if(!backgroundPalette.length)throw Error('No vetted background colors');
const cleanPath=resolve(root,'artifacts/window-frames-v2/window-clean-plate-generated.png');
const clean=run([cleanPath,'-filter','point','-resize',`${W}x${H}!`,'-alpha','on','-depth','8','rgba:-']);
// Retain vetted native distant-green/cream texture. Generated roof/wood
// texels are excluded, then filled from nearest vetted texture samples.
const nearest=new Int32Array(N).fill(-1),queue=new Int32Array(N);
let tail=0;
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const p=y*W+x,i=p*4,c=[clean[i],clean[i+1],clean[i+2]],house=x>=175&&x<=310&&y>=110&&y<=242;
  if(!fixed[p]&&!house&&(safeGreen(c)||safeSky(c))){nearest[p]=p;queue[tail++]=p;}
}
if(!tail)throw Error('No vetted distant texture samples');
for(let head=0;head<tail;head++){
  const p=queue[head],x=p%W,y=Math.floor(p/W);
  for(const [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]])if(xx>=0&&xx<W&&yy>=0&&yy<H){const q=yy*W+xx;if(nearest[q]<0){nearest[q]=nearest[p];queue[tail++]=q;}}
}
const under=Buffer.from(canonical);
for(let p=0;p<N;p++)if(clear[p]){
  const i=nearest[p]*4,c=[clean[i],clean[i+1],clean[i+2]];
  let best=backgroundPalette[0],distance=Infinity;
  for(const b of backgroundPalette){const d=(b[0]-c[0])**2+(b[1]-c[1])**2+(b[2]-c[2])**2;if(d<distance){distance=d;best=b;}}
  under.set(best,p*4);
}
const hiddenPath=resolve(helper,'hidden-support-fill.png'),hiddenSupport=rgba(hiddenPath);
for(let p=0;p<N;p++)if(clear[p]&&!fixed[p]&&hiddenSupport[p*4+3]){
  const alpha=hiddenSupport[p*4+3]/255;
  for(let c=0;c<3;c++)under[p*4+c]=Math.round(hiddenSupport[p*4+c]*alpha+under[p*4+c]*(1-alpha));
}
png(under,W,H,resolve(art,'cleared-underpainting.png'));png(canonical,W,H,resolve(art,'canonical.png'));png(canonical,W,H,resolve(art,'canonical-export.png'));writeFileSync(resolve(art,'fixed-mask.png'),readFileSync(fixedMaskPath));writeFileSync(resolve(art,'house-base-visible-mask.png'),readFileSync(houseMaskPath));
const bones=[
  {id:'left-upper',tree:'left-tree',root:[43,184],tip:[48,93],center:[74,130],radius:[95,110],gain:10,phase:0},
  {id:'left-lower',tree:'left-tree',root:[47,236],tip:[104,195],center:[77,231],radius:[95,95],gain:8,phase:.025},
  {id:'upper-center',tree:'upper-tree',root:[423,109],tip:[350,12],center:[386,50],radius:[110,110],gain:9,phase:.035},
  {id:'right-upper',tree:'right-tree',root:[489,116],tip:[576,28],center:[549,77],radius:[115,130],gain:10,phase:.045},
  {id:'right-lower',tree:'right-tree',root:[539,210],tip:[594,158],center:[554,210],radius:[115,115],gain:9,phase:.065},
  {id:'center-left-distant',tree:'distant-tree',root:[201,174],tip:[196,111],center:[199,144],radius:[72,80],gain:4,phase:.055},
  {id:'center-under-cottage',tree:'center-tree',root:[265,285],tip:[283,223],center:[263,254],radius:[135,110],gain:6,phase:.075},
  {id:'center-right',tree:'center-tree',root:[418,232],tip:[372,153],center:[379,222],radius:[120,145],gain:7,phase:.08},
  {id:'right-bottom-understory',tree:'right-tree',root:[500,297],tip:[483,269],center:[493,280],radius:[45,40],gain:4,phase:.09,localWeight:5,anchorProvenance:'Inferred beneath fixed bottom sill; no exposed support is drawn.'},
  {id:'left-backlit-sprig',tree:'left-tree',root:[73,53],tip:[72,29],center:[72,37],radius:[20,26],gain:2.5,phase:.01,localWeight:9},
];
const TAU=Math.PI*2;
const gusts=[
  {id:'early-warm-push',center:2.35,duration:5.7,strength:1.02,attack:.39,dy:.21,travel:.65,overshoot:.16},
  {id:'cross-breeze',center:6.6,duration:4.6,strength:-.57,attack:.52,dy:-.28,travel:-.48,overshoot:.12},
  {id:'long-late-gust',center:10.7,duration:7.0,strength:1.17,attack:.46,dy:.31,travel:.83,overshoot:.20},
  {id:'settling-return',center:15.55,duration:5.0,strength:-.74,attack:.38,dy:.11,travel:-.57,overshoot:.17},
];
const periodicDistance=(time,center)=>((time-center+27)%18)-9;
const smooth=u=>u*u*(3-2*u);
function pulse(time,center,duration,attack){
  const q=periodicDistance(time,center)+duration*attack;
  if(q<=0||q>=duration)return 0;
  const peak=duration*attack;
  return q<peak?smooth(q/peak):1-smooth((q-peak)/(duration-peak));
}
function windAt(time,b){
  const depth=b.tree==='distant-tree'?.26:b.tree==='center-tree'?.60:1;
  let x=0,y=0;
  for(const g of gusts){
    const delay=g.travel*(b.center[0]/W)+b.phase*3;
    const main=pulse(time,g.center+delay,g.duration,g.attack);
    const release=pulse(time,g.center+delay+g.duration*.46,g.duration*.57,.4);
    const response=g.strength*(main-g.overshoot*release);
    x+=response;y+=response*g.dy;
  }
  const phase=time/18;
  const breeze=.14*Math.sin(TAU*(2*phase-b.phase))+.075*Math.sin(TAU*(5*phase-b.phase*1.4))+.025*Math.sin(TAU*(11*phase-b.phase*2));
  x+=breeze;y+=breeze*.17;
  return {x,y,roll:depth*(.026*Math.sin(TAU*(3*phase-b.phase-.07))+.014*Math.sin(TAU*(7*phase-b.phase*1.2)))};
}

const rig={version:12,kind:'source-derived-native-canopy-contours',frameSize:[W,H],frames:FRAMES,fps:12,loopMs:LOOP_MS,sourceModel:local(modelPath),sourceModelSha256:sha(readFileSync(modelPath)),sourceCanonical:local(source),sourceCanonicalSha256:sha(readFileSync(source)),canonicalCropRGBASha256:sha(canonical),generator:'scripts/build-window-canopy-v12.mjs',generatorSha256:sha(readFileSync(resolve(root,'scripts/build-window-canopy-v12.mjs'))),sourceBox:[350,0,W,H],palette:model.palette,bones,
  authoring:'Automatically traced native96-color source paint-plane contours, bound to ten related semantic tree/limb fields. This is source-derived/traced geometry, not hand-drawn leaves or independent pixel motion. Original decorative144-leaf overlay is absent.',
  topology:{semanticMasses:bones.length,sourcePaintPlanes:model.components.length,sourceVertices:model.components.reduce((n,c)=>n+c.loops.reduce((s,r)=>s+r.length,0),0),sourceCoverageNativePixels:foliage.reduce((a,b)=>a+b,0)},
  motion:{phaseOffset:0,timelineSeconds:18,gusts,packing:'Six contiguous3-second pages; no per-page pose reset.',secondary:{cyclesPerLoop:[2,5,11],localRollCycles:[3,7],localFlutterCycles:[7,11],note:'Integer cycles over the complete18-second loop, continuous spatially coherent plane response, no independent singleton-pixel noise.'},cause:'One continuous18-second timeline: four unequal traveling gusts, branch-delayed release/elastic overshoot, persistent multi-band breeze and local coherent cupping/roll. Shared continuous lattice prevents artificial extraction boundaries opening.',fixedSubjects:'Canonical final mask: window, indoor foreground and substantial original wood. Stationary house base is composited between background canopy and legitimate foreground leaf planes.',limitations:'Generated native drawing candidate. A coherent field can still read too rubbery; actual native and full-Room review must reject unsuitable deformation.'},
  underpainting:{source:local(cleanPath),sourceSha256:sha(readFileSync(cleanPath)),hiddenSupportFill:{source:local(hiddenPath),sha256:sha(readFileSync(hiddenPath)),geometry:local(resolve(helper,'support-geometry-v2.json')),note:'Separate inferred narrow connections behind original foliage only; observed source bark is fixed canonical, not color-selected.'},hiddenHouseFill:{source:local(hiddenHousePath),sha256:sha(readFileSync(hiddenHousePath)),observedHouseMask:local(houseMaskPath),maskSha256:sha(readFileSync(houseMaskPath)),note:'Stationary observed house paint plus inferred occluded wall/roof, beneath legitimate moving foreground leaves.'},method:'Native green/cream texture from vetted clean-plate samples, mapped into the original source palette. Unsafe generated roof/wood/house texels are replaced from nearest vetted distant texture; no averaged bands or clear-only halo.'}};
rig.fixedSubjects={mask:local(fixedMaskPath),maskSha256:sha(readFileSync(fixedMaskPath)),source:'Full-tone authored source support silhouettes plus exact window/indoor foreground, not brown-only color selection or broad cottage guard. House has its own stationary base layer.'};
save(resolve(out,'foliage-rig.json'),rig);
// Cache geometric bindings once. All regions sharing a source vertex retrieve
// the SAME posed vertex, so straight extraction labels cannot open cracks.
const points=new Map();
const bind=([x,y])=>{
  const key=`${x},${y}`;if(points.has(key))return points.get(key);
  const weights=bones.map(b=>(b.localWeight||1)*Math.exp(-(((x-b.center[0])/b.radius[0])**2+((y-b.center[1])/b.radius[1])**2)*2));
  const sum=weights.reduce((a,b)=>a+b,0)||1;
  const nearest=Math.min(...bones.map(b=>Math.hypot(x-b.root[0],y-b.root[1]))),anchor=Math.min(1,nearest/13)**1.4;
  const record={x,y,anchor,fields:bones.map((b,i)=>{
    const ax=b.tip[0]-b.root[0],ay=b.tip[1]-b.root[1],len=Math.hypot(ax,ay),t=Math.max(0,Math.min(1.35,((x-b.root[0])*ax+(y-b.root[1])*ay)/(len*len)));
    return {weight:weights[i]/sum,t,normal:((x-b.root[0])*(-ay)+(y-b.root[1])*ax)/len,nx:-ay/len,ny:ax/len};
  })};points.set(key,record);return record;
};
// Conforming unit-edge tessellation: long simplified boundaries and their
// subdivided neighbors must follow exactly the same nonlinear lattice curve.
const unitRing=ring=>ring.flatMap((a,i)=>{
  const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.max(Math.abs(dx),Math.abs(dy));
  return Array.from({length:n},(_,k)=>[a[0]+dx*k/n,a[1]+dy*k/n]);
});
const components=model.components.map(c=>({...c,loops:c.loops.map(r=>unitRing(r).map(bind))}));
// Add source-cell corners only for the independent coverage audit. Runtime
// drawings are still rendered from traced paint-plane contours, not these cells.
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(foliage[y*W+x])for(const q of [[x,y],[x+1,y],[x+1,y+1],[x,y+1]])bind(q);
for(const b of bones)bind(b.root);
let latestLattice;
rig.topology.conformingNativeLatticeVertices=points.size;
rig.topology.tessellation='Every source contour segment subdivided at each integer native edge before nonlinear posing.';
save(resolve(out,'foliage-rig.json'),rig);
function pose(frame,rest=false){
  const phase=((frame%FRAMES)+FRAMES)%FRAMES/FRAMES,time=phase*18;
  const winds=bones.map(b=>{const at=windAt(time,b),zero=windAt(0,b);return {x:at.x-zero.x,y:at.y-zero.y,roll:at.roll-zero.roll};});
  const posed=new Map();
  for(const [key,p] of points){let dx=0,dy=0;
    if(!rest){
      for(let i=0;i<bones.length;i++){
        const b=bones[i],f=p.fields[i],g=winds[i],bend=b.gain*f.t*(.40+.60*f.t),turn=g.roll*f.t;
        dx+=f.weight*(bend*g.x-f.nx*f.normal*turn);
        dy+=f.weight*(bend*g.y-f.ny*f.normal*turn+Math.sin(f.t*Math.PI)*g.x*b.gain*.10);
      }
      // Smooth spatial plane rolls change widths/overlaps within each broad
      // bending mass. All color planes use this same lattice, never separate
      // random jitter. Quiet motion remains subordinate to the supporting limb.
      const local=(t)=>.50*Math.sin(TAU*(7*t-p.x/330-p.y/285))+.26*Math.sin(TAU*(11*t+p.x/245-p.y/370));
      const flutter=local(phase)-local(0),shoulder=Math.sin(p.x/13+p.y/29);
      dx+=flutter*shoulder*.65;dy+=flutter*Math.cos(p.y/17-p.x/41)*.45;
    }
    posed.set(key,[p.x+dx*p.anchor,p.y+dy*p.anchor]);
  }
  latestLattice=posed;
  return components.map(c=>({id:c.id,massId:c.massId,layer:c.layer||'background',colorIndex:c.colorIndex,pixels:c.pixels,loops:c.loops.map(r=>r.map(p=>posed.get(`${p.x},${p.y}`)))}));
}

function paint(shapes){
  const image=Buffer.from(under),painted=new Uint8Array(N),visiblePainted=new Uint8Array(N),foregroundPainted=new Uint8Array(N);
  const draw=s=>{
    const ys=s.loops.flatMap(r=>r.map(p=>p[1])),lo=Math.max(0,Math.ceil(Math.min(...ys)-.5)),hi=Math.min(H-1,Math.floor(Math.max(...ys)-.5));
    for(let y=lo;y<=hi;y++){
      const scan=y+.5,hits=[];
      for(const ring of s.loops)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
        const a=ring[j],b=ring[i];if((a[1]>scan)!==(b[1]>scan))hits.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));
      }
      hits.sort((a,b)=>a-b);
      for(let i=0;i+1<hits.length;i+=2)for(let x=Math.max(0,Math.ceil(hits[i]-.5));x<Math.min(W,Math.ceil(hits[i+1]-.5));x++){
        const p=y*W+x;if(!fixed[p]){image.set(palette[s.colorIndex],p*4);painted[p]=1;visiblePainted[p]=1;if(s.layer==='foreground')foregroundPainted[p]=1;}
      }
    }
  };
  for(const s of shapes)if(s.layer!=='foreground')draw(s);
  // The house paint is stationary, but foreground foliage can legitimately
  // cover formerly exposed brick. It is not a final, forest-freezing guard.
  for(let p=0;p<N;p++){
    if(houseVisible[p]){canonical.copy(image,p*4,p*4,p*4+4);visiblePainted[p]=0;}
    else if(hiddenHouse[p*4+3]){
      const a=hiddenHouse[p*4+3]/255;
      for(let c=0;c<3;c++)image[p*4+c]=Math.round(hiddenHouse[p*4+c]*a+image[p*4+c]*(1-a));
      if(a===1)visiblePainted[p]=0;
    }
  }
  let houseBaseChanged=0;
  for(let p=0;p<N;p++)if(houseVisible[p]&&!canonical.subarray(p*4,p*4+4).equals(image.subarray(p*4,p*4+4)))houseBaseChanged++;
  for(const s of shapes)if(s.layer==='foreground')draw(s);
  for(let p=0;p<N;p++)if(fixed[p]){canonical.copy(image,p*4,p*4,p*4+4);visiblePainted[p]=0;foregroundPainted[p]=0;}
  let exposedHouseChanged=0,occludedHousePixels=0;
  for(let p=0;p<N;p++)if(houseVisible[p]){
    if(foregroundPainted[p])occludedHousePixels++;
    else if(!canonical.subarray(p*4,p*4+4).equals(image.subarray(p*4,p*4+4)))exposedHouseChanged++;
  }
  return {image,painted,visiblePainted,foregroundPainted,houseChecks:{houseBaseChangedPixels:houseBaseChanged,unoccludedHouseChangedPixels:exposedHouseChanged,foregroundOccludedHousePixels:occludedHousePixels}};
}
function coverageAudit(actual){
  const expected=new Uint8Array(N);
  for(let sy=0;sy<H;sy++)for(let sx=0;sx<W;sx++)if(foliage[sy*W+sx]){
    const ring=[[sx,sy],[sx+1,sy],[sx+1,sy+1],[sx,sy+1]].map(p=>latestLattice.get(`${p[0]},${p[1]}`));
    const lo=Math.max(0,Math.ceil(Math.min(...ring.map(p=>p[1]))-.5)),hi=Math.min(H-1,Math.floor(Math.max(...ring.map(p=>p[1]))-.5));
    for(let y=lo;y<=hi;y++){
      const scan=y+.5,hits=[];
      for(let i=0,j=3;i<4;j=i++){const a=ring[j],b=ring[i];if((a[1]>scan)!==(b[1]>scan))hits.push(a[0]+(scan-a[1])*(b[0]-a[0])/(b[1]-a[1]));}
      hits.sort((a,b)=>a-b);
      for(let i=0;i+1<hits.length;i+=2)for(let x=Math.max(0,Math.ceil(hits[i]-.5));x<Math.min(W,Math.ceil(hits[i+1]-.5));x++)if(!fixed[y*W+x])expected[y*W+x]=1;
    }
  }
  let gaps=0,extra=0;
  for(let p=0;p<N;p++){if(expected[p]&&!actual[p])gaps++;if(actual[p]&&!expected[p])extra++;}
  return {internalGapPixels:gaps,extraCoveragePixels:extra,expectedNativePixels:expected.reduce((a,b)=>a+b,0)};
}
const fmt=v=>Math.round(v*1000)/1000;
function svg(shapes,title){
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges"><title>${title}</title>${shapes.map(s=>`<path id="${s.id}" data-mass="${s.massId}" data-layer="${s.layer}" fill="${model.palette[s.colorIndex]}" fill-rule="evenodd" d="${s.loops.map(r=>`M${r.map(p=>p.map(fmt).join(',')).join('L')}Z`).join('')}"/>`).join('')}</svg>`;
}
const restShapes=pose(0,true),rest=paint(restShapes).image,restLatticeSha256=sha(Buffer.from(JSON.stringify([...latestLattice.values()])));
const approvedRest=rgba(approvedRestPath);if(!rest.equals(approvedRest))throw Error('Rest does not reconstruct approved source/depth model');
png(rest,W,H,resolve(art,'rest.png'));writeFileSync(resolve(art,'rest-model.svg'),svg(restShapes,'Source-derived native canopy rest contours'));
const draftFrames=[0,28,72,112,156,198];
const numbers=draft?draftFrames:Array.from({length:FRAMES},(_,i)=>i),images=[],reports=[],foregroundMasks=[],sweptGeometry=new Uint8Array(N),sweptVisible=new Uint8Array(N);
let previousGeometry=null,firstGeometry=null;
const vertexTravelBounds=new Float64Array(points.size*4).fill(NaN);
const maximum=array=>array.reduce((a,b)=>Math.max(a,b),0);
const quantile=(array,q)=>{const a=Array.from(array).sort((a,b)=>a-b);return fmt(a[Math.floor((a.length-1)*q)]||0);};
for(const frame of numbers){
  const shapes=pose(frame),{image,painted,visiblePainted,foregroundPainted,houseChecks}=paint(shapes),coverage=coverageAudit(painted);let fixedChanged=0,opaque=0;
  for(let p=0;p<N;p++){if(image[p*4+3]===255)opaque++;if(fixed[p]&&!canonical.subarray(p*4,p*4+4).equals(image.subarray(p*4,p*4+4)))fixedChanged++;}
  if(fixedChanged||houseChecks.houseBaseChangedPixels||houseChecks.unoccludedHouseChangedPixels||opaque!==N)throw Error('Canonical fixed subjects/house-base/opaque contract failed');
  if(!draft&&(coverage.internalGapPixels||coverage.extraCoveragePixels))throw Error('Non-conforming native contour coverage');
  const name=String(frame).padStart(3,'0');png(image,W,H,resolve(art,`whole-cel-${name}.png`));
  {const b=Buffer.alloc(N*4);for(let p=0;p<N;p++)b.set([foregroundPainted[p]*255,foregroundPainted[p]*255,foregroundPainted[p]*255,255],p*4);png(b,W,H,resolve(art,`foreground-occlusion-${name}.png`));}
  if(draft||frame%36===0)writeFileSync(resolve(art,'poses',`pose-${name}.svg`),svg(shapes,`Native full-canopy pose${frame}`));
  const geometry=Float64Array.from([...latestLattice.values()].flat()),distances=[],adjacent=[];
  let vertex=0;
  for(const p of points.values()){
    const x=geometry[vertex*2],y=geometry[vertex*2+1],base=vertex*4;
    distances.push(Math.hypot(x-p.x,y-p.y));
    if(previousGeometry)adjacent.push(Math.hypot(x-previousGeometry[vertex*2],y-previousGeometry[vertex*2+1]));
    if(Number.isNaN(vertexTravelBounds[base]))vertexTravelBounds.set([x,y,x,y],base);
    else {vertexTravelBounds[base]=Math.min(vertexTravelBounds[base],x);vertexTravelBounds[base+1]=Math.min(vertexTravelBounds[base+1],y);vertexTravelBounds[base+2]=Math.max(vertexTravelBounds[base+2],x);vertexTravelBounds[base+3]=Math.max(vertexTravelBounds[base+3],y);}
    vertex++;
  }
  if(!firstGeometry)firstGeometry=geometry;
  previousGeometry=geometry;
  const geometryMotion={medianDistanceFromRestNativePx:quantile(distances,.5),p95DistanceFromRestNativePx:quantile(distances,.95),maxDistanceFromRestNativePx:fmt(maximum(distances)),maxAdjacentLatticeTravelNativePx:adjacent.length?fmt(maximum(adjacent)):0,medianAdjacentLatticeTravelNativePx:quantile(adjacent,.5)};
  let rootDrift=0;for(const b of bones){const at=latestLattice.get(`${b.root[0]},${b.root[1]}`);rootDrift=Math.max(rootDrift,Math.hypot(at[0]-b.root[0],at[1]-b.root[1]));}
  if(rootDrift)throw Error('Root drift');
  for(let p=0;p<N;p++){sweptGeometry[p]|=painted[p];sweptVisible[p]|=visiblePainted[p];}
  foregroundMasks.push(foregroundPainted);images.push(image);reports.push({frame,rootDrift,geometryMotion,...coverage,...houseChecks,visibleCanopyNativePixels:visiblePainted.reduce((a,b)=>a+b,0),paintedNativePixels:painted.reduce((a,b)=>a+b,0),fixedChangedPixels:fixedChanged,fullOpaquePixels:opaque,sha256:sha(image)});
  if(!draft&&frame%12===0)console.log(`Rendered and checked native canopy frame ${frame}/${FRAMES-1}`);
}
const contact=(array,name)=>{const b=Buffer.alloc(W*array.length*H*4);array.forEach((a,s)=>{for(let y=0;y<H;y++)a.copy(b,(y*W*array.length+s*W)*4,y*W*4,(y+1)*W*4);});png(b,W*array.length,H,resolve(art,name));};
contact([canonical,rest,images[draft?1:28],images[draft?4:156]],'canonical-rest-bend-recovery.png');contact(draft?images:draftFrames.map(i=>images[i]),'key-pose-contact-sheet.png');
const master=rgba(source),masterWidth=1672,masterHeight=941;
for(const [name,image] of [['rest',rest],['bend',images[draft?1:28]],['recovery',images[draft?4:156]]]){const b=Buffer.from(master);for(let y=0;y<H;y++)image.copy(b,(y*masterWidth+350)*4,y*W*4,(y+1)*W*4);png(b,masterWidth,masterHeight,resolve(art,`full-room-${name}.png`));}
save(resolve(art,'draft-report.json'),{draft,maxInternalGapPixels:Math.max(...reports.map(r=>r.internalGapPixels)),maxExtraCoveragePixels:Math.max(...reports.map(r=>r.extraCoveragePixels)),sourceScope:rig.topology,clearedNativePixels:clear.reduce((a,b)=>a+b,0),fixedNativePixels:fixed.reduce((a,b)=>a+b,0),reports,underpainting:rig.underpainting,note:'Static full-Room composites use canonical master art, not live application captures. No perceptual success claim.'});
if(draft){console.log(JSON.stringify({draft:true,rest:local(resolve(art,'rest.png')),keys:local(resolve(art,'key-pose-contact-sheet.png')),comparison:local(resolve(art,'canonical-rest-bend-recovery.png')),fullRoom:local(resolve(art,'full-room-bend.png')),coverage:reports.map(r=>r.paintedNativePixels)},null,2));process.exit(0);}
const maskPNG=(mask,name)=>{const b=Buffer.alloc(N*4);for(let p=0;p<N;p++)b.set([mask[p]*255,mask[p]*255,mask[p]*255,255],p*4);png(b,W,H,resolve(art,name));};
maskPNG(foliage,'source-foliage-mask.png');maskPNG(sweptGeometry,'swept-geometry-mask.png');maskPNG(sweptVisible,'swept-visible-mask.png');
const pages=[];
for(let page=0;page<PAGES;page++){
  const startFrame=page*PAGE_FRAMES,atlas=Buffer.alloc(W*COLS*H*ROWS*4);
  for(let cel=0;cel<PAGE_FRAMES;cel++)for(let y=0;y<H;y++)images[startFrame+cel].copy(atlas,((Math.floor(cel/COLS)*H+y)*W*COLS+(cel%COLS)*W)*4,y*W*4,(y+1)*W*4);
  const suffix=page?`-${String(page+1).padStart(2,'0')}`:'',basename=`foliage-frames${suffix}.webp`,preview=resolve(art,`preview-atlas${suffix}.png`);
  png(atlas,W*COLS,H*ROWS,preview);
  console.log(JSON.stringify({previewPageReady:local(preview),startFrame,frames:PAGE_FRAMES}));
  run(['-size',`${W*COLS}x${H*ROWS}`,'-depth','8','rgba:-','-define','webp:lossless=true',resolve(out,basename)],atlas);
  const decoded=rgba(resolve(out,basename));if(!decoded.equals(atlas))throw Error(`Lossless page${page+1} readback mismatch`);
  for(let cel=0;cel<PAGE_FRAMES;cel++){
    const frame=startFrame+cel,image=Buffer.alloc(N*4);
    for(let y=0;y<H;y++)decoded.copy(image,y*W*4,((Math.floor(cel/COLS)*H+y)*W*COLS+cel%COLS*W)*4,((Math.floor(cel/COLS)*H+y)*W*COLS+(cel%COLS+1)*W)*4);
    let opaque=0,fixedChanged=0,houseChanged=0;
    for(let p=0;p<N;p++){
      if(image[p*4+3]===255)opaque++;
      const changed=!image.subarray(p*4,p*4+4).equals(canonical.subarray(p*4,p*4+4));
      if(changed&&fixed[p])fixedChanged++;
      if(changed&&houseVisible[p]&&!foregroundMasks[frame][p])houseChanged++;
    }
    if(!image.equals(images[frame])||opaque!==N||fixedChanged||houseChanged)throw Error(`Decoded native/fixed/house/opaque failure at${frame}`);
    reports[frame]={...reports[frame],fullOpaquePixels:opaque,fixedChangedPixels:fixedChanged,unoccludedHouseChangedPixels:houseChanged,sha256:sha(image),validatedAgainstShippedAtlas:true,page:page+1,cel};
  }
  pages.push({source:basename,sha256:sha(readFileSync(resolve(out,basename))),startFrame,frames:PAGE_FRAMES,dimensions:[W*COLS,H*ROWS],decodedBytes:decoded.length});
  save(resolve(art,'preview-receipt.json'),{frames:FRAMES,fps:FPS,loopMs:LOOP_MS,columns:COLS,rows:ROWS,frameSize:[W,H],pages,readyPages:pages.length,still:local(resolve(art,'whole-cel-000.png')),note:'Contiguous chronological native contour cels; private candidate, not perceptual approval.'});
}
run(['-size',`${W}x${H}`,'-depth','8','rgba:-','-define','webp:lossless=true',resolve(out,'foliage-still.webp')],rest);
const still=rgba(resolve(out,'foliage-still.webp'));if(!still.equals(rest))throw Error('Lossless still readback mismatch');
const streamingDecodedBytes=pages[0].decodedBytes*2+still.length,totalDecodedBytes=pages.reduce((n,p)=>n+p.decodedBytes,0)+still.length;
if(streamingDecodedBytes>=64*1024*1024)throw Error('Current+next+still streaming decode budget exceeded');
const closureShapes=pose(FRAMES),closureLatticeSha256=sha(Buffer.from(JSON.stringify([...latestLattice.values()]))),closure=paint(closureShapes).image;
if(!closure.equals(images[0])||closureLatticeSha256!==restLatticeSha256||!images[0].equals(rest))throw Error('Exact periodic source/raster/rest closure failed');
const motion=images.map((a,frame)=>{
  const b=images[(frame+1)%FRAMES];let adjacent=0,fromRest=0;
  for(let p=0;p<N;p++){if(!a.subarray(p*4,p*4+3).equals(b.subarray(p*4,p*4+3)))adjacent++;if(!a.subarray(p*4,p*4+3).equals(rest.subarray(p*4,p*4+3)))fromRest++;}
  return {frame,to:(frame+1)%FRAMES,adjacentChangedPixels:adjacent,changedFromRest:fromRest};
});
const boundaryGeometryTravel=[];for(let i=0;i<firstGeometry.length;i+=2)boundaryGeometryTravel.push(Math.hypot(firstGeometry[i]-previousGeometry[i],firstGeometry[i+1]-previousGeometry[i+1]));
const fullLoopVertexSpan=[];for(let i=0;i<vertexTravelBounds.length;i+=4)fullLoopVertexSpan.push(Math.hypot(vertexTravelBounds[i+2]-vertexTravelBounds[i],vertexTravelBounds[i+3]-vertexTravelBounds[i+1]));
const geometryEvidence={units:'Native628×304 source pixels; computed from actual shared posed contour lattice, not a perceptual certification.',maxAdjacentLatticeTravelNativePx:fmt(Math.max(maximum(reports.map(r=>r.geometryMotion.maxAdjacentLatticeTravelNativePx)),maximum(boundaryGeometryTravel))),boundaryLastToFirst:{maxTravelNativePx:fmt(maximum(boundaryGeometryTravel)),medianTravelNativePx:quantile(boundaryGeometryTravel,.5)},fullLoopVertexBoundsSpan:{medianNativePx:quantile(fullLoopVertexSpan,.5),p95NativePx:quantile(fullLoopVertexSpan,.95),maxNativePx:fmt(maximum(fullLoopVertexSpan))},noPageResets:[36,72,108,144,180].map(frame=>({frame,changedFromRest:motion[frame].changedFromRest,adjacentChangedPixels:motion[frame-1].adjacentChangedPixels}))};
save(resolve(art,'geometry-motion-report.json'),geometryEvidence);
const unique=new Set(reports.map(r=>r.sha256)).size;if(unique!==FRAMES)throw Error('Chronological source cels are not all distinct');
const coverage={sourceNativePixels:foliage.reduce((a,b)=>a+b,0),sourcePercentWindow:fmt(foliage.reduce((a,b)=>a+b,0)/N*100),sweptGeometryNativePixels:sweptGeometry.reduce((a,b)=>a+b,0),sweptVisibleNativePixels:sweptVisible.reduce((a,b)=>a+b,0),perFramePaintedRange:[Math.min(...reports.map(r=>r.paintedNativePixels)),Math.max(...reports.map(r=>r.paintedNativePixels))],perFrameVisibleRange:[Math.min(...reports.map(r=>r.visibleCanopyNativePixels)),Math.max(...reports.map(r=>r.visibleCanopyNativePixels))]};
const provenance={version:12,format:'opaque-window-cels',sourceBox:[350,0,W,H],frameSize:[W,H],frames:FRAMES,columns:COLS,rows:ROWS,fps:12,loopMs:LOOP_MS,dimensions:[W*COLS,H*ROWS],timeline:numbers,keyDrawings:FRAMES,uniqueKeyHashes:unique,sourceGeometry:rig,rig:{path:local(resolve(out,'foliage-rig.json')),sha256:sha(readFileSync(resolve(out,'foliage-rig.json')))},canonical:{source:local(source),sourceSha256:sha(readFileSync(source)),crop:local(resolve(art,'canonical-export.png')),cropRGBASha256:sha(canonical)},masks:{fixed:local(resolve(art,'fixed-mask.png')),fixedSha256:sha(readFileSync(resolve(art,'fixed-mask.png'))),source:local(resolve(art,'source-foliage-mask.png')),swept:local(resolve(art,'swept-visible-mask.png')),observedHouse:local(resolve(art,'house-base-visible-mask.png')),foregroundOcclusion:'artifacts/window-canopy-v12/foreground-occlusion-XXX.png'},coverage,frameReports:reports,pages,atlasSha256:pages[0].sha256,stillSha256:sha(readFileSync(resolve(out,'foliage-still.webp'))),decodedAtlasBytes:pages[0].decodedBytes,combinedDecodedBytes:streamingDecodedBytes,combinedDecodedMiB:fmt(streamingDecodedBytes/1024/1024),totalAllPagesDecodedBytes:totalDecodedBytes,streamingDecodeBudget:'Current and next36-cel pages plus one still; never decode all six pages simultaneously.',shippedLosslessReadback:{atlasMatchesNativeRGBA:true,stillMatchesApprovedRestRGBA:true,stillMatchesFrame0RGBA:true,allFrameReportsFromDecodedAtlas:true},loopClosure:{pose:FRAMES,referencePose:0,exactRasterMatch:true,exactConformingGeometryMatch:true,geometrySha256:closureLatticeSha256,frame0EqualsApprovedRest:true},nativeCoverageAudit:{method:'Independent QA-only union of mapped source1×1native cells versus actual traced-plane union; not the animation renderer.',maxInternalGapPixels:Math.max(...reports.map(r=>r.internalGapPixels)),maxExtraCoveragePixels:Math.max(...reports.map(r=>r.extraCoveragePixels))},geometryEvidence,motionEvidence:motion,limitations:rig.motion.limitations};
save(resolve(out,'provenance.json'),provenance);save(resolve(art,'build-result.json'),{out:local(out),frames:FRAMES,unique,coverage,combinedDecodedMiB:provenance.combinedDecodedMiB});
console.log(JSON.stringify({finalReady:local(out),frames:FRAMES,unique,coverage,combinedDecodedMiB:provenance.combinedDecodedMiB},null,2));
