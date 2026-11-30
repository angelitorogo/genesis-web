import type { Colsurf3Environment } from './colsurf3-colonial-geology';

const clamp=(n:number,a=0,b=1)=>Math.min(b,Math.max(a,n));
const normalize=(value:string)=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const numberOrNull=(value:unknown):number|null=>typeof value==='number'&&Number.isFinite(value)?value:null;
const textFields=[
  'localityKind','localContextKind','siteLandform','terrainContext','terrainKind',
  'localityDescriptor','localContext','siteDescription','terrainDescription',
  'surfaceFeature','landform','landformKind','shoreContext','geologyContext',
  'locationContext','placementContext'
] as const;
const numericFields=[
  ['coastProximity01',['coastProximity01','coastDistance01','nearCoast01','shoreProximity01']],
  ['craterProximity01',['craterProximity01','nearCrater01','craterRim01','craterEdge01']],
  ['waterPresence01',['waterPresence01','nearWater01','liquidPresence01','coastalWater01']],
  ['plainness01',['plainness01','flatness01','localPlainness01']],
] as const;

function pickText(source:unknown):string|null{
  if(!source||typeof source!=='object')return null;
  const data=source as Record<string,unknown>;
  for(const field of textFields){
    const value=data[field];
    if(typeof value==='string'&&value.trim())return value.trim();
  }
  return null;
}
function pickNumber(source:unknown,names:readonly string[]):number|null{
  if(!source||typeof source!=='object')return null;
  const data=source as Record<string,unknown>;
  for(const field of names){
    const value=numberOrNull(data[field]);
    if(value!==null)return clamp(value);
  }
  return null;
}
function detectLocalityKind(text:string|null):string|null{
  if(!text)return null;
  const s=normalize(text);
  if(s.includes('crater')&&s.includes('rim')||s.includes('borde de crater'))return 'CRATER_RIM';
  if(s.includes('crater')&&s.includes('interior')||s.includes('cuenca'))return 'CRATER_INTERIOR';
  if(s.includes('coast')||s.includes('costa')||s.includes('shore')||s.includes('litoral'))return 'COAST';
  if(s.includes('plain')||s.includes('llanura')||s.includes('planicie'))return 'PLAIN';
  if(s.includes('highland')||s.includes('meseta')||s.includes('altiplano'))return 'HIGHLAND';
  if(s.includes('basin')||s.includes('depression')||s.includes('depresion'))return 'BASIN';
  return null;
}

export function colsurf4LocalityContextFromSources(...sources:readonly unknown[]):Partial<Colsurf3Environment>{
  let text:string|null=null;
  // Las propiedades del contrato son readonly: ensamblamos el resultado sin mutarlas.
  const measurements:Record<string,number>={};
  for(const source of sources){
    if(text===null)text=pickText(source);
    for(const [target,names] of numericFields){
      if(measurements[target]!==undefined)continue;
      const value=pickNumber(source,names);
      if(value!==null)measurements[target]=value;
    }
  }
  const localityKind=detectLocalityKind(text);
  return {
    ...measurements,
    ...(localityKind ? {localityKind} : {}),
    ...(text ? {localityDescriptor:text} : {}),
  };
}
