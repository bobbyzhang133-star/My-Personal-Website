import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packet=dirname(fileURLToPath(import.meta.url));
const destination=process.argv[2];
if(!destination||process.argv.includes('--help')){
  console.log('Usage: node docs/chat-check-room-2026-11-22/reproduce-native.mjs /new/scratch/directory');
  process.exit(destination?0:1);
}
const output=resolve(destination);
if(existsSync(output))throw Error('Destination must not already exist: '+output);
if(!existsSync('/opt/homebrew/bin/magick'))throw Error('The unchanged generator requires /opt/homebrew/bin/magick.');
const manifest=JSON.parse(readFileSync(resolve(packet,'manifest.json'),'utf8'));
const version=manifest.candidate?.version;
const builders={v7:'build-window-gust.mjs',v8:'build-window-gust-polish.mjs'};
const builder=builders[version];
if(!builder)throw Error('Packet manifest must name a supported v7 or v8 candidate.');
const candidateAssets='assets/room/window-foliage-'+version;
if(!manifest.player?.source?.startsWith('/'+candidateAssets+'/'))throw Error('Manifest candidate and player asset paths disagree.');
const {WINDOW_WIND}=await import(pathToFileURL(resolve(packet,'source/assets/js/scenes/window-wind.js')).href);
if(WINDOW_WIND.source!==manifest.player.source||WINDOW_WIND.still!==manifest.player.still||WINDOW_WIND.frames!==manifest.player.frames||WINDOW_WIND.fps!==manifest.player.fps)throw Error('Copied player and manifest disagree; refresh the packet before reproducing.');
const inputs=[
  ['source/scripts/'+builder,'scripts/'+builder],
  ['source/assets/js/scenes/window-wind.js','public/portfolio/assets/js/scenes/window-wind.js'],
  ['source/assets/js/utils.js','public/portfolio/assets/js/utils.js'],
  ['source/tests/window-wind.test.mjs','tests/window-wind.test.mjs'],
  ['source/assets/room/master/studio-environment-v2.webp','public/portfolio/assets/room/master/studio-environment-v2.webp'],
  ['source/assets/room/window-foliage-v6/foliage-rig.json','public/portfolio/assets/room/window-foliage-v6/foliage-rig.json'],
];
for(const nativeVersion of version==='v8'?['v7','v8']:['v7']){
  for(const name of ['foliage-rig.json','provenance.json','foliage-frames.webp','foliage-still.webp']){
    const path='assets/room/window-foliage-'+nativeVersion+'/'+name;
    // The current rig is required; current rendered outputs are regenerated.
    // A retained baseline is copied when present for direct source comparison.
    if(name==='foliage-rig.json'||existsSync(resolve(packet,'source',path)))inputs.push(['source/'+path,'public/portfolio/'+path]);
  }
}
if(version==='v8')inputs.push(['source/scripts/build-window-gust.mjs','scripts/build-window-gust.mjs']);
for(const [source] of inputs)if(!existsSync(resolve(packet,source)))throw Error('Packet source is incomplete: '+source);
mkdirSync(output);
for(const [source,target] of inputs){
  const path=resolve(output,target);mkdirSync(dirname(path),{recursive:true});copyFileSync(resolve(packet,source),path);
}
writeFileSync(resolve(output,'package.json'),JSON.stringify({private:true,type:'module'},null,2)+'\n');
console.log('Re-exporting exact '+version+' source in '+output);
execFileSync(process.execPath,[resolve(output,'scripts',builder)],{cwd:output,stdio:'inherit'});
console.log('Generated native assets: '+resolve(output,'public/portfolio',candidateAssets));
execFileSync(process.execPath,['--test',resolve(output,'tests/window-wind.test.mjs')],{cwd:output,stdio:'inherit'});
