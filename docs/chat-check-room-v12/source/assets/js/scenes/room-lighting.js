import { MASTER_ROOM, MASTER_OBJECTS } from './room-master.js?v=23eef35c0762';

const assetRoot='/assets/room/lighting-v1/';
export const ROOM_LIGHTING=Object.freeze({
  size:[1672,941],windowCenter:[664,240],
  // Actual glass interiors. Outdoor art keeps its own painted exposure.
  glass:[[362,0,130,51],[518,0,273,51],[818,0,154,51],[362,76,130,221],[518,76,273,221],[818,76,154,221]],
  screen:MASTER_OBJECTS.ai.screen,
});
const polygon=points=>points.map(p=>p.join(',')).join(' ');
const path=points=>'M'+points.map(p=>p.map(v=>Number(v.toFixed(2))).join(' ')).join('L')+'Z';
function hull(points){
  const sorted=points.map(p=>p.slice()).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
  const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
  const side=points=>{const chain=[];for(const p of points){while(chain.length>1&&cross(chain.at(-2),chain.at(-1),p)<=0)chain.pop();chain.push(p);}return chain;};
  return [...side(sorted).slice(0,-1),...side(sorted.toReversed()).slice(0,-1)];
}
export function roomShadowFootprint(name){
  const object=MASTER_OBJECTS[name];
  if(!object||!['films','music'].includes(name))return null;
  const contacts=object.contacts.map(p=>p.slice());
  const center=contacts.reduce((sum,p)=>sum+p[0],0)/contacts.length;
  const offset=[Math.sign(center-ROOM_LIGHTING.windowCenter[0])*24,10];
  return {name,contacts,support:MASTER_ROOM[object.support],cast:hull([...contacts,...contacts.map(([x,y])=>[x+offset[0],y+offset[1]])]),offset};
}

export function renderRoomSupportShadows(){
  return `<div class="room-support-lighting" aria-hidden="true">${['films','music'].map(name=>`<img class="room-support-shadow" data-room-support-shadow="${name}" src="${assetRoot}${name}-contact.svg" width="1672" height="941" alt="">`).join('')}</div>`;
}
export function renderRoomLighting(){
  return `<img class="room-light-field room-light-shade" data-room-light-field="shade" src="${assetRoot}room-shade.svg" width="1672" height="941" alt=""><img class="room-light-field room-light-bounce" data-room-light-field="bounce" src="${assetRoot}window-bounce.svg" width="1672" height="941" alt="">`;
}

// Self-contained SVG documents retain their definitions when a Room backdrop
// is cloned/sanitized. These are lighting fields and shadow receivers only;
// they draw no furniture, objects or replacement environmental artwork.
export function roomLightingAssets(){
  const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" width="1672" height="941" viewBox="0 0 1672 941">${body}</svg>`;
  const receiverMask=`<mask id="receivers" maskUnits="userSpaceOnUse" x="0" y="0" width="1672" height="941"><rect width="1672" height="941" fill="white"/>${[...ROOM_LIGHTING.glass,ROOM_LIGHTING.screen].map(([x,y,w,h])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="black"/>`).join('')}</mask>`;
  const assets={
    'window-bounce.svg':svg(`<defs>${receiverMask}<linearGradient id="height" x1="0" y1="350" x2="0" y2="610" gradientUnits="userSpaceOnUse"><stop stop-color="white"/><stop offset=".65" stop-color="white" stop-opacity=".4"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="warm-height"><rect width="1672" height="941" fill="url(#height)"/></mask><radialGradient id="window" gradientUnits="userSpaceOnUse" cx="620" cy="290" r="710" gradientTransform="translate(0 90) scale(1 .72)"><stop stop-color="#ffe0a9" stop-opacity=".15"/><stop offset=".48" stop-color="#f8c582" stop-opacity=".075"/><stop offset="1" stop-color="#edb771" stop-opacity="0"/></radialGradient><radialGradient id="wood" gradientUnits="userSpaceOnUse" cx="830" cy="450" r="820" gradientTransform="translate(0 270) scale(1 .40)"><stop stop-color="#ffd4a0" stop-opacity=".085"/><stop offset="1" stop-color="#dda26d" stop-opacity="0"/></radialGradient><clipPath id="desk"><polygon points="${polygon(MASTER_ROOM.desk)}"/></clipPath></defs><g mask="url(#receivers)"><g mask="url(#warm-height)"><rect width="1672" height="941" fill="url(#window)"/><rect width="1672" height="941" fill="url(#wood)" clip-path="url(#desk)"/></g></g>`),
    'room-shade.svg':svg(`<defs>${receiverMask}<radialGradient id="recess" gradientUnits="userSpaceOnUse" cx="1190" cy="630" r="730" gradientTransform="translate(0 215) scale(1 .72)"><stop stop-color="#738caa" stop-opacity=".14"/><stop offset=".62" stop-color="#91a6bd" stop-opacity=".06"/><stop offset="1" stop-color="#b4c4d3" stop-opacity="0"/></radialGradient><radialGradient id="underside" gradientUnits="userSpaceOnUse" cx="970" cy="620" r="460" gradientTransform="translate(0 465) scale(1 .25)"><stop stop-color="#6c819a" stop-opacity=".12"/><stop offset="1" stop-color="#a7b5c4" stop-opacity="0"/></radialGradient></defs><g mask="url(#receivers)"><rect width="1672" height="941" fill="url(#recess)"/><rect width="1672" height="941" fill="url(#underside)"/></g>`),
  };
  for(const name of ['films','music']){
    const {contacts,cast,support}=roomShadowFootprint(name);
    const footprint=name==='music'?`<ellipse cx="185" cy="762" rx="20" ry="3"/>`:`<path d="${path(contacts)}"/>`;
    assets[`${name}-contact.svg`]=svg(`<defs><clipPath id="support"><polygon points="${polygon(support)}"/></clipPath><filter id="penumbra" x="-30%" y="-100%" width="160%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="3.6"/></filter><filter id="contact" x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="1.1"/></filter></defs><g clip-path="url(#support)" fill="#171c26"><path d="${path(cast)}" opacity=".19" filter="url(#penumbra)"/><g opacity=".19" filter="url(#contact)">${footprint}</g></g>`);
  }
  return assets;
}
