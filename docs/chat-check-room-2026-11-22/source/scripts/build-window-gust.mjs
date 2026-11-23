import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

// v7 is an original editable native drawing driven by a coherent spatial gust.
// Every cel begins with the unchanged native canonical crop. The foreground
// geometry is rebuilt from persistent twig/leaf identities at each exposure.
const root = resolve(import.meta.dirname, '..');
const argument = flag => process.argv.find(value => value.startsWith(flag))?.slice(flag.length);
const art = resolve(root, argument('--artifact-dir=') || 'artifacts/window-gust-v7');
const out = resolve(root, 'public/portfolio/assets/room/window-foliage-v7');
const rigPath = argument('--rig=') ? resolve(root, argument('--rig=')) : resolve(out, 'foliage-rig.json');
const source = resolve(root, 'public/portfolio/assets/room/master/studio-environment-v2.webp');
const magick = '/opt/homebrew/bin/magick';
const W = 628, H = 304, N = W * H, FRAMES = 72, COLUMNS = 12, ROWS = 6;
const draft = process.argv.includes('--draft');
const run = (args, input) => execFileSync(magick, args, { input, maxBuffer: 128 * 1024 * 1024 });
const hash = data => createHash('sha256').update(data).digest('hex');
const local = path => relative(root, path);
const saveJSON = (path, value) => writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
const png = (pixels, w, h, path) => run(['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', path], pixels);
const webp = (pixels, w, h, path) => run(['-size', `${w}x${h}`, '-depth', '8', 'rgba:-', '-define', 'webp:lossless=true', '-quality', '100', path], pixels);
const finite = n => Math.round(n * 1000) / 1000;
const pt = ([x, y]) => `${finite(x)},${finite(y)}`;
const polygonPath = points => `M${points.map(pt).join('L')}Z`;
const inside = (x, y, polygon) => {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const [ax, ay] = polygon[i], [bx, by] = polygon[j];
    if ((ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax) hit = !hit;
  }
  return hit;
};
const distance = (x, y, [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - t * dx, y - ay - t * dy);
};
const rgba = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16), 255];
mkdirSync(art, { recursive: true });
mkdirSync(out, { recursive: true });
mkdirSync(resolve(art, 'poses'), { recursive: true });

function createRig() {
  // Roots and conservative canonical occluders retain the approved registration.
  // All leaf contours/sites below are newly authored geometry, not v6 cutouts.
  const approved = JSON.parse(readFileSync(resolve(root, 'public/portfolio/assets/room/window-foliage-v6/foliage-rig.json'), 'utf8'));
  const layouts = [
    ['L01', [47, 236], [18, 208], 'left-low', 0], ['L02', [47, 236], [25, 268], 'left-low', 1],
    ['L03', [85, 221], [48, 194], 'left-middle', 2], ['L04', [85, 221], [82, 181], 'left-middle', 3],
    ['L05', [119, 201], [127, 161], 'left-upper', 4],
    ['R01', [489, 116], [474, 82], 'right-upper', 1], ['R02', [489, 116], [526, 94], 'right-upper', 5],
    ['R03', [500, 163], [471, 141], 'right-middle', 3], ['R04', [500, 163], [538, 146], 'right-middle', 4],
    ['R05', [500, 163], [513, 124], 'right-middle', 0],
    ['R06', [539, 210], [508, 184], 'right-low', 5], ['R07', [539, 210], [557, 174], 'right-low', 2],
    ['R08', [539, 210], [579, 208], 'right-low', 1],
    ['R09', [566, 233], [539, 215], 'right-tip', 4], ['R10', [566, 233], [594, 201], 'right-tip', 0],
    ['R11', [566, 233], [605, 245], 'right-tip', 3],
    ['U01', [423, 109], [388, 91], 'upper-center', 2], ['U02', [423, 109], [407, 142], 'upper-center', 5],
  ];
  // Uneven, overlapping groupings. Each row is a different branch arrangement;
  // side/angle are deliberately not repeated opposite pairs or radial rosettes.
  const sites = [
    [[.12,-1,.2,-.53],[.23,1,.3,.42],[.30,1,.2,.14],[.36,-1,.2,-.62],[.56,-1,.2,-.40],[.65,1,.3,.63],[.73,1,.1,.22],[.88,0,0,.04]],
    [[.14,1,.3,.49],[.21,-1,.2,-.42],[.29,-1,.3,-.61],[.38,1,.2,.25],[.55,1,.2,.43],[.64,-1,.3,-.34],[.75,-1,.1,-.51],[.89,0,0,-.08]],
    [[.10,-1,.2,-.39],[.20,-1,.3,-.63],[.31,1,.2,.38],[.37,1,.2,.15],[.57,-1,.3,-.47],[.66,1,.1,.55],[.74,1,.2,.20],[.87,0,0,.11]],
    [[.13,1,.3,.37],[.24,-1,.2,-.55],[.29,1,.3,.22],[.39,1,.2,.48],[.54,-1,.2,-.24],[.65,-1,.1,-.57],[.76,1,.2,.43],[.90,0,0,-.05]],
    [[.11,-1,.2,-.23],[.22,1,.3,.55],[.32,-1,.2,-.51],[.38,-1,.2,-.25],[.58,1,.3,.32],[.63,1,.2,.56],[.75,-1,.2,-.36],[.88,0,0,.08]],
    [[.14,1,.3,.37],[.22,1,.2,.59],[.30,-1,.3,-.42],[.37,1,.2,.20],[.56,-1,.2,-.60],[.67,-1,.2,-.27],[.74,1,.3,.43],[.89,0,0,-.10]],
  ];
  // Broad angular shoulders and uneven lobes form painted pixel clusters, not
  // smooth repeated oval tokens. The related variants keep consistent anatomy.
  const contours = [
    [[0,0],[.17,-.23],[.22,-.46],[.43,-.42],[.51,-.57],[.73,-.42],[.86,-.39],[1,0],[.82,.31],[.65,.29],[.59,.49],[.28,.40],[.12,.21]],
    [[0,0],[.16,-.20],[.27,-.44],[.41,-.35],[.57,-.51],[.70,-.35],[.89,-.25],[1,0],[.84,.25],[.67,.43],[.48,.47],[.28,.34],[.12,.22]],
    [[0,0],[.13,-.27],[.30,-.39],[.43,-.54],[.58,-.43],[.77,-.42],[.89,-.20],[1,0],[.84,.33],[.66,.42],[.46,.35],[.27,.46],[.12,.23]],
  ];
  const parents = [
    { id:'left-low', family:'left', origin:[47,236], lag:.026, stiffness:.96, exposure:.84 },
    { id:'left-middle', family:'left', origin:[85,221], lag:.034, stiffness:1.02, exposure:.88 },
    { id:'left-upper', family:'left', origin:[119,201], lag:.042, stiffness:1.10, exposure:.93 },
    { id:'right-upper', family:'right', origin:[489,116], lag:.024, stiffness:1.04, exposure:1.0 },
    { id:'right-middle', family:'right', origin:[500,163], lag:.031, stiffness:.98, exposure:.91 },
    { id:'right-low', family:'right', origin:[539,210], lag:.039, stiffness:1.08, exposure:.88 },
    { id:'right-tip', family:'right', origin:[566,233], lag:.048, stiffness:1.16, exposure:.95 },
    { id:'upper-center', family:'upper', origin:[423,109], lag:.037, stiffness:1.12, exposure:.70 },
  ];
  const sprays = layouts.map(([id, anchor, tip, parent, pattern], s) => {
    const tonal = s % 5 === 3 ? [3,4,3,5,7,3,8,3] : s % 3 === 0 ? [7,8,2,7,0,2,1,0] : [8,7,2,8,2,0,1,2];
    return { id, anchor, tip, parent, pattern, phase:0, depth: s % 3,
      twigWidth:.9, amplitude:.90 + (s % 4) * .065,
      stiffness:.94 + (s % 5) * .055, curvature:(s % 2 ? -1 : 1) * (1.15 + s % 3 * .48),
      leaves:sites[pattern].map(([at,side,arm,angle],j)=>({
        id:`${id}-leaf-${String(j+1).padStart(2,'0')}`,
        at:at + ((s+j)%3-1)*.006, side, arm, angle:angle + ((s+2*j)%5-2)*.055,
        length:([17.0,11.5,12.8,10.3,16.2,12.1,10.7,12.9][j]) + ((s+j)%4)*.42, width:([13.1,10.2,10.8,9.7,12.5,10.6,10.1,10.5][j]) + ((s+j*2)%3)*.35,
        contour:(s+j)%contours.length, asymmetry:((s+j)%3-1)*.09,
        yaw:((s*2+j)%7-3)*.055, cup:.16 + ((s+j)%4)*.028,
        petioleLag:.010 + at*.014, midribLag:.020 + at*.025, tipLag:.036 + at*.030,
        flutterCycles:j%3===0?4:3, flutterPhase:(s*.29+j*.53),
        edgeTurn:j===5 || j===7, palette:tonal[j], detail:false,
        depth:((s+j*2)%3-1)*.11,
      })),
    };
  });
  return {
    version:7, kind:'native-editable-foliage-rig', frameSize:[W,H],
    authoring:'Original agent-authored irregular branch-specific leaf groupings and related contour variants. No raster foliage transform, tracing, generated cels or third-party asset input.',
    underpainting:{source:local(source),sourceBox:[350,0,W,H],treatment:'Byte-identical native canonical crop in every opaque cel; no erasure, recoloring, warping, resampling, or cleanup.'},
    drawing:{...approved.drawing,leafContour:contours[0],leafContours:contours},
    motion:{frames:FRAMES,fps:12,loopMs:6000,cause:'One spatially travelling gust drives related parent groups; rooted twigs bend slowly, then attached petioles, midribs and tips follow. Restrained leaf flutter uses integer 3/4-cycle components.',displacement:'Twigs predominantly 1–3 native pixels; substantial supports and deeper canonical canopy remain fixed.',chronology:['quiet','gust attack','coherent bend','delayed tip follow-through','longer recovery','small recoil','quiet']},
    wind:{direction:[.94,.342],travelCyclesAcrossScene:.075,twigLag:.016,flutterAmplitude:.12,envelope:[[0,0],[.13,0],[.29,.90],[.40,1],[.60,.26],[.72,-.10],[.84,0],[1,0]],interpolation:'Piecewise quintic smootherstep, with zero first and second derivatives at all keys; exact periodic closure.'},
    parents,occlusion:approved.occlusion,sprays,
  };
}
if (!existsSync(rigPath) || process.argv.includes('--reset-rig')) saveJSON(rigPath, createRig());
const rig = JSON.parse(readFileSync(rigPath, 'utf8'));
const original = run([source, '-crop', `${W}x${H}+350+0`, '+repage', '-alpha', 'on', '-depth', '8', 'rgba:-']);
if (original.length !== N * 4) throw Error('Wrong native canonical source dimensions');
for (let i = 3; i < original.length; i += 4) if (original[i] !== 255) throw Error('Underpainting must be opaque');
png(original, W, H, resolve(art, 'canonical-export.png'));
const originalPNG = readFileSync(resolve(art, 'canonical-export.png')).toString('base64');
const staticMask = new Uint8Array(N), supportMask = new Uint8Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const p = y * W + x, [r, g, b] = original.subarray(p * 4, p * 4 + 3);
  if (rig.occlusion.timber.some(([a, c, w, h]) => x >= a && x < a + w && y >= c && y < c + h) || inside(x + .5, y + .5, rig.occlusion.fern) || inside(x + .5, y + .5, rig.occlusion.laptop)) staticMask[p] = 1;
  if (inside(x + .5, y + .5, rig.occlusion.cottage)) supportMask[p] = 1;
  for (const woody of rig.occlusion.woodyPaths) {
    const isWood = woody.color === 'brown' ? r - g > 2 && g - b < 28 && r < 150 && b > 44 : g - r < 16 && g - b < 24 && r < 117 && b > 50;
    if (isWood && woody.points.some((a, i) => i && distance(x + .5, y + .5, woody.points[i - 1], a) <= woody.radius)) supportMask[p] = 1;
  }
}
const maskPNG = mask => {
  const bytes = Buffer.alloc(N * 4);
  for (let i = 0; i < N; i++) { bytes.fill(mask[i] ? 255 : 0, i * 4, i * 4 + 3); bytes[i * 4 + 3] = 255; }
  return bytes;
};
png(maskPNG(staticMask), W, H, resolve(art, 'static-mask.png'));
png(maskPNG(supportMask), W, H, resolve(art, 'held-outdoor-mask.png'));
saveJSON(resolve(art, 'occlusion.json'), rig.occlusion);

const TAU = Math.PI * 2;
const wrap = value => ((value % 1) + 1) % 1;
const smooth = x => x * x * x * (x * (x * 6 - 15) + 10);
const gust = phase => {
  const p = wrap(phase), keys = rig.wind.envelope;
  for (let i=1;i<keys.length;i++) if(p<=keys[i][0]) {
    const a=keys[i-1],b=keys[i],t=smooth((p-a[0])/(b[0]-a[0]));
    return a[1]+(b[1]-a[1])*t;
  }
  return 0;
};
const spatialDelay = point => (point[0]*rig.wind.direction[0]+point[1]*rig.wind.direction[1])/W*rig.wind.travelCyclesAcrossScene;
function drawPose(frame) {
  const phase = (frame % FRAMES) / FRAMES, shapes = [], leaves = [], branches = [];
  const push = (id, points, color, kind, depth=0) => shapes.push({id,points,color,kind,depth,order:shapes.length});
  const ribbon = (id, points, width, color, depth) => {
    for(let i=1;i<points.length;i++) {
      const a=points[i-1],b=points[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
      const nx=-(b[1]-a[1])/d*width/2,ny=(b[0]-a[0])/d*width/2;
      push(`${id}-${i}`,[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]],color,'twig',depth);
    }
  };
  for(const spray of rig.sprays) {
    const parent=rig.parents.find(p=>p.id===spray.parent),delay=spatialDelay(parent.origin);
    const parentAt = t => (.68*gust(t-delay-parent.lag)+.32*gust(t-delay-parent.lag-.018))/parent.stiffness*parent.exposure;
    const twigAtTime = t => (.70*parentAt(t-rig.wind.twigLag)+.30*parentAt(t-rig.wind.twigLag-.015))/spray.stiffness;
    const bend=twigAtTime(phase)*spray.amplitude;
    const [ax,ay]=spray.anchor,dx=spray.tip[0]-ax,dy=spray.tip[1]-ay,length=Math.hypot(dx,dy),nx=-dy/length,ny=dx/length;
    const twigAt = t => {
      const curve=spray.curvature*Math.sin(t*Math.PI),response=t*t*(.55+.45*t);
      return [ax+dx*t+nx*curve+rig.wind.direction[0]*bend*2.35*response,ay+dy*t+ny*curve+rig.wind.direction[1]*bend*2.35*response];
    };
    const twigPoints=Array.from({length:13},(_,i)=>twigAt(i/12));
    if(twigPoints[0][0]!==ax || twigPoints[0][1]!==ay)throw Error(`Root drift in ${spray.id}`);
    ribbon(`${spray.id}-twig`,twigPoints,spray.twigWidth,rig.drawing.twig,spray.depth-.45);
    branches.push({id:spray.id,parent:spray.parent,root:[ax,ay],tip:twigAt(1).map(finite),bend:finite(bend),points:twigPoints.map(p=>p.map(finite))});
    for(const leaf of spray.leaves) {
      const at=twigAt(leaf.at),before=twigAt(Math.max(0,leaf.at-.005)),after=twigAt(Math.min(1,leaf.at+.005));
      const tangent=Math.atan2(after[1]-before[1],after[0]-before[0]);
      const petiole=twigAtTime(phase-leaf.petioleLag),midrib=twigAtTime(phase-leaf.midribLag),tipResponse=twigAtTime(phase-leaf.tipLag);
      const envelope=Math.max(0,parentAt(phase));
      const flutter=Math.sin(TAU*leaf.flutterCycles*phase-leaf.flutterPhase)*rig.wind.flutterAmplitude*(.18+.82*envelope);
      const armAngle=tangent+leaf.side*1.04+petiole*.055;
      const base=[at[0]+Math.cos(armAngle)*leaf.arm,at[1]+Math.sin(armAngle)*leaf.arm],depth=spray.depth+leaf.depth;
      ribbon(`${leaf.id}-petiole`,[at,base],.8,rig.drawing.twig,depth-.02);
      const theta=tangent+leaf.angle+midrib*.095+flutter*.070,cos=Math.cos(theta),sin=Math.sin(theta);
      const yaw=leaf.yaw+midrib*(leaf.edgeTurn?.47:.16)+flutter*(leaf.edgeTurn?.34:.18);
      const projectedWidth=leaf.width*(.62+.38*Math.cos(yaw*1.7)),cup=leaf.cup+midrib*.09+flutter*.035;
      const map=([t,v])=>{
        const spine=Math.sin(Math.PI*t)*cup*leaf.length*.15;
        const sideCup=v<0?1-Math.max(0,yaw)*.43:1+Math.min(0,yaw)*.43;
        const xx=t*leaf.length-Math.abs(v)*Math.sin(yaw)*.5;
        const yy=v*projectedWidth*sideCup*(1+leaf.asymmetry*t)+spine+t*t*((tipResponse-midrib)*.30+flutter*.30);
        return [base[0]+xx*cos-yy*sin,base[1]+xx*sin+yy*cos];
      };
      const sourceContour=rig.drawing.leafContours[leaf.contour],contour=sourceContour.map(map),palette=rig.drawing.palette;
      const front=palette[leaf.palette],underside=palette[leaf.palette<3?7:leaf.palette===3?4:3];
      push(`${leaf.id}-outline`,contour,front,'leaf',depth);
      const reveal=(leaf.edgeTurn?(rig.drawing.edgeReveal??.37):(rig.drawing.interiorReveal??0))*Math.min(1,Math.abs(yaw)/.8);
      const farEdge=yaw>=0?sourceContour.slice(0,8):[sourceContour[0],...sourceContour.slice(8).reverse(),sourceContour[7]];
      const innerEdge=farEdge.slice(1,-1).reverse().map(([t,v])=>[t,v*(1-reveal)]),reversePlane=[...farEdge,...innerEdge,[0,0]];
      push(`${leaf.id}-turned-plane`,reversePlane.map(map),underside,'plane',depth);
      if(leaf.detail && leaf.palette<3)push(`${leaf.id}-fixed-detail`,[[.32,-.13],[.48,-.20],[.61,-.13],[.43,-.04]].map(map),palette[leaf.palette===0?1:0],'detail',depth);
      leaves.push({id:leaf.id,root:at.map(finite),base:base.map(finite),tip:map([1,0]).map(finite),yaw:finite(yaw),projectedWidth:finite(projectedWidth),cup:finite(cup),contour:contour.map(p=>p.map(finite))});
    }
  }
  // All fine support ribbons sit below every leaf mass; a later branch must
  // never write exposed twig spokes across an earlier foreground leaf.
  shapes.sort((a,b)=>(rig.drawing.supportsBehindLeaves===false?0:(a.kind==='twig'?0:1)-(b.kind==='twig'?0:1))||a.depth-b.depth||a.order-b.order);
  return {frame,phase:finite(phase),shapes,leaves,branches};
}
function assertSimplePolygons(pose) {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (const shape of pose.shapes.filter(s => s.kind === 'leaf' || s.kind === 'plane')) {
    const p = shape.points, count = p.length;
    for (let i = 0; i < count; i++) for (let j = i + 2; j < count; j++) {
      if ((j + 1) % count === i) continue;
      const a = p[i], b = p[(i + 1) % count], c = p[j], d = p[(j + 1) % count];
      const abC = cross(a, b, c), abD = cross(a, b, d), cdA = cross(c, d, a), cdB = cross(c, d, b);
      if (abC * abD < -1e-9 && cdA * cdB < -1e-9) throw Error(`Self-intersecting ${shape.id} in chronological pose ${pose.frame}`);
    }
  }
}
function render(pose) {
  const image = Buffer.from(original), painted = new Uint8Array(N);
  for (const { points, color } of pose.shapes) {
    const rgb = rgba(color);
    const minX = Math.max(0, Math.floor(Math.min(...points.map(p => p[0])))), maxX = Math.min(W - 1, Math.ceil(Math.max(...points.map(p => p[0]))));
    const minY = Math.max(0, Math.floor(Math.min(...points.map(p => p[1])))), maxY = Math.min(H - 1, Math.ceil(Math.max(...points.map(p => p[1]))));
    for (let y = minY; y <= maxY; y++) for (let x = minX; x <= maxX; x++) {
      const p = y * W + x;
      if (!staticMask[p] && !supportMask[p] && inside(x + .5, y + .5, points)) { image.set(rgb, p * 4); painted[p] = 1; }
    }
  }
  return { image, painted };
}
function sourceSVG(pose) {
  // One rect per protected source pixel is exact and keeps model.svg standalone.
  const staticRuns = [];
  for (let y = 0; y < H; y++) {
    let start = -1;
    for (let x = 0; x <= W; x++) {
      const held = x < W && (staticMask[y * W + x] || supportMask[y * W + x]);
      if (held && start < 0) start = x;
      else if (!held && start >= 0) { staticRuns.push(`<rect x="${start}" y="${y}" width="${x - start}" height="1"/>`); start = -1; }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges"><title>Native editable window foliage — chronological pose ${pose.frame}</title><desc>Original parametric contours; unchanged canonical underpainting. Every named leaf, petiole, twig and front/reverse plane is persistent across the 72 chronological drawings.</desc><defs><image id="canonical" width="${W}" height="${H}" xlink:href="data:image/png;base64,${originalPNG}"/><clipPath id="fixed-canonical-pixels">${staticRuns.join('')}</clipPath></defs><use xlink:href="#canonical"/><g id="authored-foliage">${pose.shapes.map(s => `<path id="${s.id}" data-kind="${s.kind}" d="${polygonPath(s.points)}" fill="${s.color}"/>`).join('')}</g><g clip-path="url(#fixed-canonical-pixels)"><use xlink:href="#canonical"/></g></svg>\n`;
}
const frameNumbers = draft ? [0, 12, 24, 36, 48, 60] : Array.from({ length: FRAMES }, (_, i) => i);
const images = [], reports = [], poses = [];
for (const frame of frameNumbers) {
  const pose = drawPose(frame);
  assertSimplePolygons(pose);
  const { image, painted } = render(pose);
  const name = String(frame).padStart(2, '0');
  writeFileSync(resolve(art, 'poses', `pose-${name}.svg`), sourceSVG(pose));
  saveJSON(resolve(art, 'poses', `pose-${name}.json`), { frame, phase: pose.phase, branches: pose.branches, leaves: pose.leaves });
  png(image, W, H, resolve(art, `whole-cel-${name}.png`));
  if (!frame) { writeFileSync(resolve(art, 'model.svg'), sourceSVG(pose)); png(image, W, H, resolve(art, 'draft-rest.png')); }
  let staticChanged = 0, heldChanged = 0, changed = 0;
  for (let p = 0; p < N; p++) {
    const differs = original[p * 4] !== image[p * 4] || original[p * 4 + 1] !== image[p * 4 + 1] || original[p * 4 + 2] !== image[p * 4 + 2];
    if (differs) { changed++; if (staticMask[p]) staticChanged++; if (supportMask[p]) heldChanged++; }
  }
  images.push(image); poses.push(pose);
  if (staticChanged || heldChanged) throw Error(`Canonical protected pixels changed in pose ${frame}`);
  reports.push({ frame, fullOpaquePixels: N, staticChangedPixels: staticChanged, heldOutdoorChangedPixels: heldChanged, paintedNativePixels: painted.reduce((a, b) => a + b, 0), canonicalChangedPixels: changed, sha256: hash(image) });
}
const contacts = Buffer.alloc(W * 3 * H * 2 * 4);
for (let slot = 0; slot < 6; slot++) {
  const which = draft ? slot : slot * 12;
  const image = images[which];
  for (let y = 0; y < H; y++) image.copy(contacts, ((Math.floor(slot / 3) * H + y) * W * 3 + (slot % 3) * W) * 4, y * W * 4, (y + 1) * W * 4);
}
png(contacts, W * 3, H * 2, resolve(art, 'key-pose-contact-sheet.png'));
saveJSON(resolve(art, 'draft-report.json'), reports);
// Audit all chronological geometry even in draft mode, so visual iteration does
// not hide an unrendered fold, drifting root, or a special loop-boundary jump.
const auditPoses = draft ? Array.from({ length: FRAMES }, (_, frame) => drawPose(frame)) : poses;
for (const pose of auditPoses) assertSimplePolygons(pose);
const auditClosure = drawPose(FRAMES);
assertSimplePolygons(auditClosure);
const persistentLeafIds = rig.sprays.flatMap(s => s.leaves.map(l => l.id));
const leafTipMaps = auditPoses.map(pose => new Map(pose.shapes.filter(s => s.kind === 'leaf').map(s => [s.id.replace(/-outline$/, ''), s.points[7]])));
const velocityVectors = leafTipMaps.map((tips, frame) => persistentLeafIds.map(id => {
  const a = tips.get(id), b = leafTipMaps[(frame + 1) % FRAMES].get(id);
  if (!a || !b) throw Error(`Missing persistent leaf ${id} in pose ${frame}`);
  return [b[0] - a[0], b[1] - a[1]];
}));
const travel = velocityVectors.map(vectors => Math.max(...vectors.map(v => Math.hypot(...v))));
const acceleration = velocityVectors.map((vectors, frame) => Math.max(...vectors.map((v, i) => {
  const previous = velocityVectors[(frame + FRAMES - 1) % FRAMES][i];
  return Math.hypot(v[0] - previous[0], v[1] - previous[1]);
})));
const rootsFixed = auditPoses.every(pose => pose.branches.every((branch, i) => branch.root[0] === rig.sprays[i].anchor[0] && branch.root[1] === rig.sprays[i].anchor[1]));
const anchorsProtected = rig.sprays.every(spray => {
  const p = spray.anchor[1] * W + spray.anchor[0];
  return staticMask[p] || supportMask[p];
});
const closureGeometryMatches = JSON.stringify(auditClosure.leaves) === JSON.stringify(auditPoses[0].leaves) && JSON.stringify(auditClosure.branches) === JSON.stringify(auditPoses[0].branches);
const interiorMaxAcceleration = Math.max(...acceleration.slice(1, -1));
const seamMaxAcceleration = Math.max(acceleration[0], acceleration.at(-1));
const geometryAudit = {
  frames: FRAMES, allPolygonsSimple: true, rootsFixed, rootDrift: 0, anchorsProtected,
  persistentLeafIds: persistentLeafIds.length,
  exactGeometryClosure: closureGeometryMatches,
  exactRasterClosure: render(auditClosure).image.equals(images[0]),
  maxAdjacentLeafTipTravel: finite(Math.max(...travel)),
  lastFirstTipTravel: finite(travel.at(-1)),
  boundary: { precedingTravel: finite(travel.at(-2)), lastFirstTravel: finite(travel.at(-1)), followingTravel: finite(travel[0]), incomingVelocityChange: finite(acceleration.at(-1)), outgoingVelocityChange: finite(acceleration[0]), maxInteriorVelocityChange: finite(interiorMaxAcceleration), comparedUsing: 'Unrounded modeled leaf tips, native pixels per chronological exposure.' },
  parentGroups: rig.parents.length, contourVariants: rig.drawing.leafContours.length,
  twigRibbonsBehindEveryLeaf: rig.drawing.supportsBehindLeaves !== false,
};
if (!rootsFixed || !anchorsProtected || !closureGeometryMatches || !geometryAudit.exactRasterClosure) throw Error('Native geometry/root/closure audit failed');
if (geometryAudit.maxAdjacentLeafTipTravel >= 1.25) throw Error('Adjacent native leaf-tip travel exceeded 1.25 px');
if (seamMaxAcceleration > interiorMaxAcceleration * 1.25 + 1e-6) throw Error('Loop seam has an exceptional velocity change');
saveJSON(resolve(art, 'geometry-validation.json'), geometryAudit);
if (draft) {
  console.log(JSON.stringify({ draft: true, rest: local(resolve(art, 'draft-rest.png')), keyPoses: local(resolve(art, 'key-pose-contact-sheet.png')), sprays: rig.sprays.length, leaves: rig.sprays.reduce((n, s) => n + s.leaves.length, 0), paintedPixels: reports.map(r => r.paintedNativePixels) }, null, 2));
  process.exit(0);
}
if (new Set(reports.map(r => r.sha256)).size !== FRAMES) throw Error('All 72 chronological source drawings must have unique native pixels');
const atlas = Buffer.alloc(W * COLUMNS * H * ROWS * 4);
for (let frame = 0; frame < FRAMES; frame++) for (let y = 0; y < H; y++) images[frame].copy(atlas, ((Math.floor(frame / COLUMNS) * H + y) * W * COLUMNS + (frame % COLUMNS) * W) * 4, y * W * 4, (y + 1) * W * 4);
const atlasPath = resolve(out, 'foliage-frames.webp'), stillPath = resolve(out, 'foliage-still.webp');
webp(atlas, W * COLUMNS, H * ROWS, atlasPath);
webp(images[0], W, H, stillPath);
// Verify the exact shipped lossless WebP bytes, not only pre-encode canvases.
const decodedAtlas = run([atlasPath, '-alpha', 'on', '-depth', '8', 'rgba:-']);
const decodedStill = run([stillPath, '-alpha', 'on', '-depth', '8', 'rgba:-']);
if (!decodedAtlas.equals(atlas) || !decodedStill.equals(images[0])) throw Error('Lossless WebP readback does not match authored native pixels');
const combinedDecodedBytes = decodedAtlas.length + decodedStill.length;
if (combinedDecodedBytes >= 64 * 1024 * 1024) throw Error('Combined atlas + still exceeds 64 MiB decode budget');
for (let frame = 0; frame < FRAMES; frame++) {
  const decodedCel = Buffer.alloc(N * 4);
  for (let y = 0; y < H; y++) decodedAtlas.copy(decodedCel, y * W * 4, ((Math.floor(frame / COLUMNS) * H + y) * W * COLUMNS + (frame % COLUMNS) * W) * 4, ((Math.floor(frame / COLUMNS) * H + y) * W * COLUMNS + (frame % COLUMNS + 1) * W) * 4);
  let opaque = 0, fixed = 0, held = 0;
  for (let p = 0; p < N; p++) {
    if (decodedCel[p * 4 + 3] === 255) opaque++;
    const changed = !decodedCel.subarray(p * 4, p * 4 + 4).equals(original.subarray(p * 4, p * 4 + 4));
    if (changed && staticMask[p]) fixed++;
    if (changed && supportMask[p]) held++;
  }
  if (opaque !== N || fixed || held || !decodedCel.equals(images[frame])) throw Error(`Shipped cel ${frame} violates opaque/native/static contract`);
  reports[frame] = { ...reports[frame], fullOpaquePixels: opaque, staticChangedPixels: fixed, heldOutdoorChangedPixels: held, sha256: hash(decodedCel), validatedAgainstShippedAtlas: true };
}
const closurePose = drawPose(FRAMES), closurePixels = render(closurePose).image;
assertSimplePolygons(closurePose);
const closureContoursMatch = closurePose.leaves.every((leaf, i) => JSON.stringify(leaf) === JSON.stringify(poses[0].leaves[i]));
if (!closurePixels.equals(images[0]) || !closureContoursMatch) throw Error('The 6-second closing pose fails exact geometry/raster closure');
const differences = images.map((image, frame) => {
  const other = images[(frame + 1) % FRAMES]; let pixels = 0, rgb = 0;
  for (let p = 0; p < N; p++) { let changed = false; for (let c = 0; c < 3; c++) { const delta = Math.abs(image[p * 4 + c] - other[p * 4 + c]); rgb += delta; changed ||= delta > 0; } if (changed) pixels++; }
  let maxTipTravel = 0;
  for (let l = 0; l < poses[frame].leaves.length; l++) { const a = poses[frame].leaves[l].tip, b = poses[(frame + 1) % FRAMES].leaves[l].tip; maxTipTravel = Math.max(maxTipTravel, Math.hypot(a[0] - b[0], a[1] - b[1])); }
  return { from: frame, to: (frame + 1) % FRAMES, changedPixels: pixels, rgbAbsolute: rgb, maxLeafTipTravel: finite(maxTipTravel) };
});
const maxAdjacentTipTravel = Math.max(...differences.map(d => d.maxLeafTipTravel));
if (maxAdjacentTipTravel > 1.25) throw Error(`Leaf tip jumps ${maxAdjacentTipTravel}px between chronological neighbors`);
const provenance = {
  version: 7, format: 'opaque-window-cels', sourceBox: [350, 0, W, H], frameSize: [W, H], frames: FRAMES, columns: COLUMNS, rows: ROWS, dimensions: [W * COLUMNS, H * ROWS], fps: 12, loopMs: 6000,
  keyDrawings: FRAMES, uniqueKeyHashes: new Set(reports.map(r => r.sha256)).size, timeline: frameNumbers,
  fullOpaquePixels: N, perSprayPatches: false, atlasSha256: hash(readFileSync(atlasPath)), stillSha256: hash(readFileSync(stillPath)),
  decodedAtlasBytes: decodedAtlas.length, decodedAtlasMiB: finite(decodedAtlas.length / 1024 / 1024), combinedDecodedBytes, combinedDecodedMiB: finite(combinedDecodedBytes / 1024 / 1024), shippedLosslessReadback: { atlasMatchesNativeRGBA: true, stillMatchesFrame0RGBA: true, allFrameReportsFromDecodedAtlas: true },
  sourceGeometry: { editableRig: local(rigPath), rigSha256: hash(readFileSync(rigPath)), restModel: local(resolve(art, 'model.svg')), poseSources: local(resolve(art, 'poses')), sprays: rig.sprays.length, persistentLeaves: rig.sprays.reduce((n, s) => n + s.leaves.length, 0), persistentLeafIds: rig.sprays.flatMap(s => s.leaves.map(l => l.id)), persistentTwigIds: rig.sprays.map(s => `${s.id}-twig`), kind: 'Original authored parametric contours, not hand-painted or image-generated', topology: 'Persistent named twig ribbons, petioles, irregular branch-specific leaf arrangements, three related contour variants, front/reverse planes and stable normalized surface details in every pose.', rendering: rig.drawing.sampling },
  chronologicalPose: { sourceOrder: frameNumbers, reordered: false, tsp: false, crossfade: false, cause: rig.motion.cause, mechanism: 'A spatially travelling six-second gust envelope drives connected parent responses and progressively bending rooted twigs. Attached petioles, midribs and tips use increasing delays. Small integer-cycle leaf flutter changes native contours and surface planes. Branch-specific overlapping leaf arrangements retain persistent IDs. No crossfade, TSP, sheet reorder, bitmap warp or old atlas input.', loop: 'Quintic periodic gust envelope, quiet interval, delayed response and integer 3/4-cycle leaf detail. Every component closes exactly after six seconds.' },
  hierarchy: { parentGroups: rig.parents, worldWind: rig.wind, geometryAudit },
  anchoredSupport: { canonical: true, anchorSource: 'Canonical visible woody junctions; native roots are held exactly at every exposure.', staticMaskSha256: hash(readFileSync(resolve(art, 'static-mask.png'))), heldOutdoorMaskSha256: hash(readFileSync(resolve(art, 'held-outdoor-mask.png'))), roots: rig.sprays.map(s => { const p = s.anchor[1] * W + s.anchor[0]; return { id: s.id, nativeRoot: s.anchor, displacement: [0, 0], canonicalRGBA: Array.from(original.subarray(p * 4, p * 4 + 4)), protectedByCanonicalSupportMask: Boolean(staticMask[p] || supportMask[p]) }; }), fixedRoots: true, supportMaskRestoredEachFrame: true, restoration: 'Canonical source pixels restored above authored geometry within timber/fern/laptop silhouette masks and conservative source-color-selected woody-support paths; cottage and roof held exactly.', staticPixels: staticMask.reduce((a, b) => a + b, 0), heldOutdoorPixels: supportMask.reduce((a, b) => a + b, 0) },
  canonicalUnderpainting: { source: local(source), sourceSha256: hash(readFileSync(source)), cropSha256: hash(original), treatment: rig.underpainting.treatment, deeperCanopy: 'Original distant canopy remains still and unmodified beneath new foreground geometry. New geometry does not trace identical underlying sprays.', noPartialCleanup: true, noBroadLaptopGuard: true },
  unchangedStaticPixelChecks: { canonicalRef: true, allFramesPassed: reports.every(r => !r.staticChangedPixels && !r.heldOutdoorChangedPixels), maskSource: local(resolve(art, 'occlusion.json')), staticMask: local(resolve(art, 'static-mask.png')), heldOutdoorMask: local(resolve(art, 'held-outdoor-mask.png')), comparison: 'RGBA byte comparison against canonical crop for every protected pixel, every cel.' },
  adjacentMotionChecks: differences, maxAdjacentLeafTipTravel: maxAdjacentTipTravel, lastFirstMotionCheck: differences.at(-1), loopClosure: { checkedPose: FRAMES, referencePose: 0, exactRasterMatch: true, exactPersistentLeafGeometryMatch: closureContoursMatch, allLeafAndReversePlanePolygonsSimple: true, closureSha256: hash(closurePixels) }, frameReports: reports,
  provenance: 'The canonical studio environment is pre-existing approved project artwork. Newly added leaf/twig geometry is agent-authored native parametric vector artwork. No generated raster cels, third-party sprites, prior atlases or bitmap foliage transforms were used. Canonical occlusion definitions and root coordinates are retained from v6.',
};
saveJSON(resolve(out, 'provenance.json'), provenance);
// Review packets use actual chronological cels and freshly drawn, root-aligned
// native geometry. They never reorder or change the runtime atlas sequence.
const reviewContact = (selected, name, crop = [0, 0, W, H]) => {
  const [cx, cy, cw, ch] = crop, bytes = Buffer.alloc(cw * selected.length * ch * 4);
  selected.forEach((frame, slot) => {
    for (let y = 0; y < ch; y++) images[frame].copy(bytes, (y * cw * selected.length + slot * cw) * 4, ((cy + y) * W + cx) * 4, ((cy + y) * W + cx + cw) * 4);
  });
  png(bytes, cw * selected.length, ch, resolve(art, name));
};
reviewContact([70, 71, 0, 1], 'boundary-native-contact.png');
reviewContact([70, 71, 0, 1], 'boundary-right-native.png', [466, 75, 153, 181]);
const selectedLeaves = ['R02-leaf-08', 'R08-leaf-06'], selectedLeafFrames = [0, 35, 51];
const cell = 48, leafSheet = Buffer.alloc(cell * 3 * cell * selectedLeaves.length * 4);
const leafDetails = [];
for (let row = 0; row < selectedLeaves.length; row++) {
  for (let column = 0; column < selectedLeafFrames.length; column++) {
    const id = selectedLeaves[row], frame = selectedLeafFrames[column], pose = poses[frame];
    const leaf = pose.leaves.find(l => l.id === id), root = leaf.root, target = [14, 24];
    const surfaces = pose.shapes.filter(s => s.id.startsWith(`${id}-`) && s.kind !== 'twig');
    const bytes = Buffer.alloc(cell * cell * 4);
    for (let p = 0; p < cell * cell; p++) bytes.set([246, 237, 211, 255], p * 4);
    for (const shape of surfaces) {
      const points = shape.points.map(([x, y]) => [x - root[0] + target[0], y - root[1] + target[1]]);
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) if (inside(x + .5, y + .5, points)) bytes.set(rgba(shape.color), (y * cell + x) * 4);
    }
    // The same root cross is a diagnostic mark, not part of the artwork.
    for (const [x, y] of [[14,24],[13,24],[15,24],[14,23],[14,25]]) bytes.set([158,54,49,255], (y * cell + x) * 4);
    for (let y = 0; y < cell; y++) bytes.copy(leafSheet, (((row * cell + y) * cell * 3) + column * cell) * 4, y * cell * 4, (y + 1) * cell * 4);
    leafDetails.push({ id, frame, sourceRoot: root, registeredRoot: target, yaw: leaf.yaw, projectedWidth: leaf.projectedWidth, cup: leaf.cup, surfaceNames: surfaces.map(s => s.id) });
  }
}
png(leafSheet, cell * 3, cell * selectedLeaves.length, resolve(art, 'leaf-form-native.png'));
saveJSON(resolve(art, 'leaf-form-review.json'), { columns: ['broad/rest', 'gust turn/follow-through', 'recovery'], chronologicalFrames: selectedLeafFrames, registration: 'Fresh native point-sampled source geometry aligned by each leaf attachment; red root crosses are review-only.', leaves: leafDetails });
saveJSON(resolve(art, 'build-result.json'), { atlas: local(atlasPath), still: local(stillPath), atlasBytes: readFileSync(atlasPath).length, stillBytes: readFileSync(stillPath).length, decodedAtlasBytes: atlas.length, paintedPixels: reports.map(r => r.paintedNativePixels), lastFirst: differences.at(-1) });
console.log(JSON.stringify({ atlas: local(atlasPath), still: local(stillPath), frames: FRAMES, unique: provenance.uniqueKeyHashes, paintedPixels: [Math.min(...reports.map(r => r.paintedNativePixels)), Math.max(...reports.map(r => r.paintedNativePixels))], decodedAtlasMiB: provenance.decodedAtlasMiB, lastFirst: differences.at(-1) }, null, 2));
