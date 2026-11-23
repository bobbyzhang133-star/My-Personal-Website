import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const packet=dirname(fileURLToPath(import.meta.url));
const destination=process.argv[2];
if(!destination||process.argv.includes('--help')){
  console.log('Usage: node docs/chat-check-room-2026-11-22/reproduce-native.mjs /new/scratch/directory');
  process.exit(destination?0:1);
}
const output=resolve(destination);
if(existsSync(output))throw Error('Destination must not already exist: '+output);
if(!existsSync('/opt/homebrew/bin/magick'))throw Error('The unchanged generator requires /opt/homebrew/bin/magick.');
const inputs=[
  ['source/scripts/build-window-gust.mjs','scripts/build-window-gust.mjs'],
  ['source/assets/js/scenes/window-wind.js','public/portfolio/assets/js/scenes/window-wind.js'],
  ['source/assets/js/utils.js','public/portfolio/assets/js/utils.js'],
  ['source/tests/window-wind.test.mjs','tests/window-wind.test.mjs'],
  ['source/assets/room/master/studio-environment-v2.webp','public/portfolio/assets/room/master/studio-environment-v2.webp'],
  ['source/assets/room/window-foliage-v6/foliage-rig.json','public/portfolio/assets/room/window-foliage-v6/foliage-rig.json'],
  ['source/assets/room/window-foliage-v7/foliage-rig.json','public/portfolio/assets/room/window-foliage-v7/foliage-rig.json'],
];
for(const [source] of inputs)if(!existsSync(resolve(packet,source)))throw Error('Packet source is incomplete: '+source);
mkdirSync(output);
for(const [source,target] of inputs){
  const path=resolve(output,target);mkdirSync(dirname(path),{recursive:true});copyFileSync(resolve(packet,source),path);
}
writeFileSync(resolve(output,'package.json'),JSON.stringify({private:true,type:'module'},null,2)+'\n');
console.log('Re-exporting exact source in '+output);
execFileSync(process.execPath,[resolve(output,'scripts/build-window-gust.mjs')],{cwd:output,stdio:'inherit'});
console.log('Generated native assets: '+resolve(output,'public/portfolio/assets/room/window-foliage-v7'));
execFileSync(process.execPath,['--test',resolve(output,'tests/window-wind.test.mjs')],{cwd:output,stdio:'inherit'});
