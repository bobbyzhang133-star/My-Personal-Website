import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync, copyFileSync, statSync } from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packet=dirname(fileURLToPath(import.meta.url));
const repo=resolve(packet,'../..');
const publicRoot=resolve(repo,'public/portfolio');
const digest=bytes=>createHash('sha256').update(bytes).digest('hex');
const local=path=>relative(repo,path).split('\\').join('/');
const write=(name,value)=>writeFileSync(resolve(packet,name),value);
const final=process.argv.includes('--final');
const modulePath=resolve(publicRoot,'assets/js/scenes/window-wind.js');
const {WINDOW_WIND}=await import(pathToFileURL(modulePath).href+'?packet='+Date.now());
const artwork=resolve(publicRoot,WINDOW_WIND.source.replace(/^\//,''));
const artworkDir=dirname(artwork);
const version=/window-foliage-([^/]+)/.exec(WINDOW_WIND.source)?.[1]||'unknown';
const builders={v7:'build-window-gust.mjs',v8:'build-window-gust-polish.mjs'};
const builder=builders[version];
const decodedBytes=WINDOW_WIND.box[2]*WINDOW_WIND.columns*WINDOW_WIND.box[3]*WINDOW_WIND.rows*4;
const candidateReady=Boolean(builder)&&WINDOW_WIND.frames===72&&WINDOW_WIND.fps===12&&WINDOW_WIND.columns===12&&WINDOW_WIND.rows===6&&decodedBytes<64*1024*1024;
const sourceFiles=[
  [modulePath,'source/assets/js/scenes/window-wind.js'],
  [resolve(publicRoot,'assets/js/utils.js'),'source/assets/js/utils.js'],
  [resolve(publicRoot,'assets/room/master/studio-environment-v2.webp'),'source/assets/room/master/studio-environment-v2.webp'],
  [resolve(publicRoot,'assets/room/window-foliage-v6/foliage-rig.json'),'source/assets/room/window-foliage-v6/foliage-rig.json'],
  ...(builder?[[resolve(repo,'scripts',builder),'source/scripts/'+builder]]:[]),
  [resolve(repo,'tests/window-wind.test.mjs'),'source/tests/window-wind.test.mjs'],
  ...[artwork,resolve(publicRoot,WINDOW_WIND.still.replace(/^\//,'')),resolve(artworkDir,'foliage-rig.json'),resolve(artworkDir,'provenance.json')].map(path=>[path,'source/'+relative(publicRoot,path).split('\\').join('/')]),
];
const sourceRecords=sourceFiles.map(([path,copy])=>{
  if(!existsSync(path))return {originalPath:local(path),path:copy,missing:true};
  // The v6 rig is a small generator input. Older v6 atlases are not included.
  if(!builder&&path.startsWith(artworkDir)&&path!==resolve(publicRoot,'assets/room/window-foliage-v6/foliage-rig.json'))return {originalPath:local(path),path:copy,pendingNativeCandidate:true};
  const bytes=readFileSync(path),target=resolve(packet,copy);
  mkdirSync(dirname(target),{recursive:true});copyFileSync(path,target);
  return {originalPath:local(path),path:copy,bytes:bytes.length,sha256:digest(bytes),exactCopy:true};
});
// Preserve the previously reviewed v7 source snapshot when v8 becomes current.
// These records describe the retained packet bytes; they are never overwritten
// from a later working copy by this baseline-preservation branch.
const retainedBaselines=[];
if(version==='v8'){
  const baselinePaths=['source/scripts/build-window-gust.mjs',...['foliage-rig.json','provenance.json','foliage-frames.webp','foliage-still.webp'].map(name=>'source/assets/room/window-foliage-v7/'+name)];
  const records=baselinePaths.map(path=>{
    const full=resolve(packet,path);
    if(!existsSync(full))return {path,missing:true};
    const bytes=readFileSync(full);
    return {path,bytes:bytes.length,sha256:digest(bytes),retainedBaseline:true};
  });
  retainedBaselines.push({version:'v7',status:'previous reviewed snapshot retained unchanged',sources:records});
}
const walk=dir=>existsSync(dir)?readdirSync(dir,{withFileTypes:true}).flatMap(entry=>{
  const path=resolve(dir,entry.name);
  if(entry.isSymbolicLink())throw Error('Evidence symlinks are not allowed: '+path);
  return entry.isDirectory()?walk(path):[path];
}):[];
const evidence=walk(resolve(packet,'evidence')).filter(path=>/\.(png|jpe?g|webp|webm|mp4|md|json)$/i.test(path)).map(path=>({
  title:relative(resolve(packet,'evidence'),path).replace(/\.[^.]+$/,'').replace(/[-_]/g,' '),
  path:relative(packet,path).split('\\').join('/'),bytes:statSync(path).size,sha256:digest(readFileSync(path)),
}));
const evidenceReady=evidence.some(item=>/\.(webm|mp4)$/i.test(item.path))&&evidence.some(item=>/\.(png|jpe?g|webp)$/i.test(item.path))&&evidence.some(item=>/verification\.md$/i.test(item.path));
const receiptPath=resolve(packet,'evidence/verification.md');
const receiptText=existsSync(receiptPath)?readFileSync(receiptPath,'utf8'):'';
const evidenceVersion=/^Candidate:\s*(v\d+)/mi.exec(receiptText)?.[1]||/original native\s+(v\d+)/i.exec(receiptText)?.[1]||null;
const testPath=resolve(repo,'tests/window-wind.test.mjs');
const testSource=existsSync(testPath)?readFileSync(testPath,'utf8'):'';
const testVersion=/window-foliage-(v\d+)\//.exec(testSource)?.[1]||null;
const focusedRegressionCount=(testSource.match(/\btest\(/g)||[]).length;
const routeRelative=existsSync(resolve(packet,'evidence',version,'route-regressions.json'))?'evidence/'+version+'/route-regressions.json':'evidence/route-regressions.json';
const routePath=resolve(packet,routeRelative);
const routeRecord=existsSync(routePath)?JSON.parse(readFileSync(routePath,'utf8')):null;
const filmsHistoryPassed=routeRecord?.additionalChecks?.some(check=>check.id==='films-browser-back-forward'&&check.status==='pass');
const routeSummary=routeRecord?{path:routeRelative,release:routeRecord.release,status:routeRecord.status,requiredFlowsPassed:routeRecord.requiredFlowsPassed??routeRecord.passed,requiredFlowCount:routeRecord.requiredFlowCount??routeRecord.groupedChecks,optionalFilmsBack:filmsHistoryPassed?'pass':routeRecord.optionalFilmsHistory?.back||'not recorded',optionalFilmsForward:filmsHistoryPassed?'pass':routeRecord.optionalFilmsHistory?.forward||'not recorded'}:null;
if(final&&(!candidateReady||sourceRecords.some(item=>item.missing)||retainedBaselines.some(item=>item.sources.some(source=>source.missing))||!evidenceReady||evidenceVersion!==version||(testVersion&&testVersion!==version))){
  throw Error('Final packet requires native v7/v8 72-cel/12-fps/12×6 assets under 64 MiB decoded, complete current/baseline sources, matching-version tests and screenshot/video evidence. evidence/verification.md must identify the current version with a Candidate: v7 or Candidate: v8 line (or its existing Original native v7/v8 description).');
}

const roomPath=resolve(publicRoot,'assets/js/scenes/room.js');
const cameraPath=resolve(publicRoot,'assets/js/scenes/camera-live.js');
const cssPath=resolve(publicRoot,'assets/css/game-shell.css');
const room=readFileSync(roomPath,'utf8');
const camera=readFileSync(cameraPath,'utf8');
const css=readFileSync(cssPath,'utf8');
const lines=room.split('\n');
const selected=lines.filter(line=>
  /^import .*window-wind\.js/.test(line)||/^import .*room-lighting\.js/.test(line)||
  line.includes('Promise.all([prepareRoomJournal')||line.includes('copyWindowWind(source,target)')||
  line.includes('const windowWind=createWindowWind')
);
const canvas=room.match(/<canvas class="room-window-wind"[^>]*><\/canvas>/)?.[0]||'Canvas hook not found';
const guard=room.match(/windowWind\.setAvailable\([^;]+;/)?.[0]||'Availability hook not found';
const cleanup=room.match(/windowWind\.destroy\(\);/)?.[0]||'Cleanup hook not found';
const profile=camera.match(/export const CAMERA_ROOM_LIGHTING[\s\S]*?\nconst assetRoot/)?.[0]?.replace(/\nconst assetRoot$/,'')||'Current local camera-lighting profile not found';
const lightCSS=css.split('\n').filter(line=>
  line.includes('.room-window-wind {')||line.includes('.master-composition { isolation:')||
  line.includes('.room-support-lighting {')||line.includes(':is(.room-support-shadow,.room-light-field)')||
  line.includes('.room-light-shade {')||line.includes('.room-light-bounce {')
);
const integrationSources=[roomPath,cameraPath,cssPath].map(path=>({path:local(path),sha256:digest(readFileSync(path))}));
write('integration-excerpts.md',[
  '# Current local Room integration — source excerpts','',
  'These excerpts describe the current local application. They are documentation, not a complete file, an apply-ready patch, or a claim that the older main GitHub checkout reproduces the local Room. Local cache-version strings identify that local source; they are not a release identifier for this review packet.','',
  ...integrationSources.map(item=>'- '+item.path+' · SHA-256 '+item.sha256),'',
  '## Wind and lighting imports, preparation and exact-copy hooks','',
  '```js',...selected,'```','',
  '## Registered canvas and lifecycle','',
  '```html',canvas,'```','',
  '```js',guard,cleanup,'```','',
  'The local render inserts renderRoomSupportShadows() before the interactive object navigation and renderRoomLighting() inside the foreground lighting layer. The canvas is added to .master-background above the same canonical environmental image. Existing category backdrop preparation/copy hooks preserve its pixels and phase.','',
  '## Local CSS that places the new layers','',
  '```css',...lightCSS,'```','',
  '## Current local camera-lighting profile','',
  'This camera source also contains later, unrelated model/transport/control work. The scoped wind upload does not include that whole renderer or its v12 assets. This profile is context for the integrated Room evidence.','',
  '```js',profile,'```','',
].join('\n'));

const researchTarget=resolve(packet,'research');
mkdirSync(researchTarget,{recursive:true});
const researchSource=resolve(repo,'artifacts/animation-study-2026-11-22');
const groups=[
  {key:'pixel',name:'Pixel artists and native pixel animation',json:'pixel-examples.json',md:'pixel-examples.md',field:'examples'},
  {key:'vegetation',name:'Vegetation systems and wind hierarchy',json:'vegetation-examples.json',md:'vegetation-examples.md',field:'examples'},
  {key:'principles',name:'Animation principles and raster workflows',json:'principles-examples.json',md:'principles-examples.md',field:'entries'},
];
let count=0;
const researchRows=[];
for(const group of groups){
  const data=JSON.parse(readFileSync(resolve(researchSource,group.json),'utf8'));
  const entries=data[group.field];
  if(entries.length!==7)throw Error('Expected seven examples in '+group.json);
  for(const name of [group.json,group.md])copyFileSync(resolve(researchSource,name),resolve(researchTarget,name));
  researchRows.push('## '+group.name,'','[Detailed evidence]('+group.md+') · [Structured record]('+group.json+')','');
  for(const item of entries){
    count++;
    const level=item.inspectionLevel||item.inspection_level||item.inspectionlevel||'See detailed evidence';
    researchRows.push(count+'. ['+item.title+']('+item.url+') — '+item.creator+'. '+level);
  }
  researchRows.push('');
}
write('research/index.md',[
  '# 21 inspected animation examples','',
  'Three groups of seven distinct worked examples were studied before the new native candidate. The detailed records distinguish playback, decoded GIF frames, still diagrams and prose. A source being listed does not imply that its video was watched. Supplemental drawing-process cards and inaccessible videos are not counted.','',
  'The reports refer to the preceding v6 foreground rig over still canonical scenery. Recommendations are design inferences for this portfolio. The packet redistributes no reference imagery, sprites or videos.','',
  ...researchRows,
].join('\n'));
const manifest={
  status:final?'final-evidence-attached':'draft-awaiting-final-verification',
  refreshed:new Date().toISOString(),baseCommit:'91df757',
  scope:'Exact current wind module/native assets and docs review harness; selected current local integration excerpts, not a complete local-application snapshot.',
  player:WINDOW_WIND,
  candidate:{version,decodedAtlasBytes:decodedBytes,decodedAtlasMiB:decodedBytes/1024/1024,nativeLayoutValid:candidateReady,expectedNativeV7:version==='v7'&&candidateReady,expectedNativeV8:version==='v8'&&candidateReady},
  nativeBuilder:builder?{path:'source/scripts/'+builder,originalPath:'scripts/'+builder}:null,
  retainedBaselines,
  sources:sourceRecords,localIntegrationSources:integrationSources,
  countedResearchExamples:count,
  evidence,
  verification:'Current '+version+' checks, actual execution and limits are recorded in evidence/verification.md; this is not a whole-application GitHub snapshot.',
  verificationReceipt:evidence.find(item=>item.path==='evidence/verification.md')?.path||null,
  evidenceCandidateVersion:evidenceVersion,
  testCandidateVersion:testVersion,
  focusedRegressionCount,
  routeReceipt:routeSummary,
  limits:['Main GitHub application baseline differs from the current local Room.','The harness exercises the actual wind player and native window field, not all Room transitions or lighting.','Integrated screenshots/video and the verification receipt provide separate local-context evidence.'],
};
write('manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({status:manifest.status,candidate:manifest.candidate,researchExamples:count,evidenceFiles:evidence.length,missingSources:sourceRecords.filter(item=>item.missing).map(item=>item.path)},null,2));
