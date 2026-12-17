/** 39.6-HF3: geographic interpretation only. Never convert optical terrain
 * displacement, foundation lift or synthetic bathymetry into physical metres. */
import {aqua1AtlasSampler,type Aqua1Mask} from '../infrastructure/colsurf-aqua1-field';
import {surfaceHydrologyAt39,type SurfaceHydrologyLocation39} from '../infrastructure/surface-hydrology-39';
import {surfaceAtlasStride39} from '../infrastructure/surface-global-geology-39';
export type ElevationReference396='SEA'|'BODY'|'UNKNOWN';
export type WaterKind396='OCEAN'|'LAKE'|'RIVER'|'UNRESOLVED'|'LAND';
export interface LocalWaterContact396 {
 readonly kind:'DRY'|'BASIN'|'RIVER';
 readonly shore:number|null;
 readonly hydrology:SurfaceHydrologyLocation39|null;
 /** Reference curve in local scene units, only for coordinate projection. */
 readonly referenceY:number|null;
}
export interface Elevation396 {readonly elevationMeters:number|null;readonly elevationReference:ElevationReference396;readonly waterKind:WaterKind396}
const valid=(n:number|null):n is number=>n!==null&&Number.isFinite(n);
const isOcean=(h:SurfaceHydrologyLocation39|null)=>h!==null&&h.waterAreaFraction01!==null&&h.waterAreaFraction01>=.012;
/** Use the same signed shoreline and landward attenuation as AQUA.1, minus
 * its optical lift and gain. This is a reconstruction, not a surveyed DEM.
 * Inland water elevations and bed depths are not available in the atlas. */
export function geographicElevationHF3(raw:number|null,shore:number|null,hydrology:SurfaceHydrologyLocation39|null,hasOcean:boolean|null,knownDry:boolean,river:boolean,contact?:LocalWaterContact396):Elevation396{
 const unknown=(waterKind:WaterKind396):Elevation396=>({elevationMeters:null,elevationReference:'UNKNOWN',waterKind});
 const h=contact?.hydrology?.waterAreaFraction01!=null?contact.hydrology:hydrology??contact?.hydrology??null,s=contact?.shore??shore;
 const wet=contact?contact.kind==='BASIN':valid(s)?s>0:!!h&&(h.kind==='OPEN_WATER'||h.kind==='INLAND_WATER');
 if(contact?.kind==='RIVER'||(!contact&&river&&!wet))return unknown('RIVER');
 if(wet){
  if(isOcean(h))return {elevationMeters:0,elevationReference:'SEA',waterKind:'OCEAN'};
  return unknown(h?.waterAreaFraction01!=null?'LAKE':'UNRESOLVED');
 }
 if(!valid(raw))return unknown('LAND');
 if(valid(s)){
  // At lake margins the renderer uses a local water plane; its altitude
  // relative to the global sea is not resolved. Do not assign it zero.
  if(s>0||(-s<1/.9&&!isOcean(h)))return unknown('LAND');
  if(hasOcean===true)return {elevationMeters:Math.max(0,raw)*Math.min(1,Math.max(0,-s*.9)),elevationReference:'SEA',waterKind:'LAND'};
  if(hasOcean===false)return {elevationMeters:raw,elevationReference:'BODY',waterKind:'LAND'};
 }
 return knownDry?{elevationMeters:raw,elevationReference:'BODY',waterKind:'LAND'}:unknown('LAND');
}
/** The renderer prefers the detailed AQUA atlas. Keep the same fallback,
 * same mask convention and same longitude wrapping. No new hydrology. */
export function elevationAtlasHF3(detail:unknown,fallback:Aqua1Mask|null,flipY:boolean){
 const d=detail as Partial<Aqua1Mask>|undefined;
 const a=d&&typeof d.width==='number'&&typeof d.height==='number'&&d.mask instanceof Uint8Array&&surfaceAtlasStride39(d.width,d.height,d.mask.length)!==null?{width:d.width,height:d.height,mask:d.mask}:fallback;
 if(!a)return null;
 const stride=surfaceAtlasStride39(a.width,a.height,a.mask.length);if(stride===null)return null;
 const shore=aqua1AtlasSampler(a),span=a.width-1;
 let hasOcean=false;
 if(shore){
  // surfaceHydrologyAt39 caches the connected components per immutable mask.
  // Stop as soon as the existing open-water classification is established.
  outer:for(let y=0;y<a.height;y++)for(let x=0;x<span;x++)if(a.mask[y*stride+x]===1&&isOcean(surfaceHydrologyAt39(a,x/span,(y+.5)/a.height))){hasOcean=true;break outer;}
 }
 const query=(u:number,v:number)=>{
  const vv=flipY?1-v:v;
  const s=shore?.(u,vv)??null;
  let h=surfaceHydrologyAt39(a,u,vv);
  // Signed bilinear shoreline can cross a nearest-cell boundary. Resolve
  // the closest wet cell in its interpolation neighbourhood if necessary.
  if(s!==null&&Math.abs(s)<1.12&&h.waterAreaFraction01===null){
   let best=Infinity;const px=((u%1+1)%1)*span,py=vv*a.height-.5;
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    const x=Math.round(px)+dx,y=Math.round(py)+dy;if(y<0||y>=a.height)continue;
    if(a.mask[y*stride+((x%span+span)%span)]!==1)continue;
    const distance=Math.hypot(x-px,y-py);if(distance>=best)continue;
    best=distance;h=surfaceHydrologyAt39(a,x/span,(y+.5)/a.height);
   }
  }
  return {shore:s,hydrology:h};
 };
 // Neighbourhood humidity needs only a wet fraction, not a signed
 // distance search at every one of its 24 probes. Reuse the mask directly.
 const wetAt=(u:number,v:number):number=>{
  const x=((u%1+1)%1)*span,y=Math.max(0,Math.min(a.height-1,(flipY?1-v:v)*a.height-.5));
  const i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;
  const at=(col:number,row:number)=>Number(a.mask[Math.min(a.height-1,row)*stride+((col%span)+span)%span]===1);
  return (at(i,j)*(1-fx)+at(i+1,j)*fx)*(1-fy)+(at(i,j+1)*(1-fx)+at(i+1,j+1)*fx)*fy;
 };
 return {hasOcean,hasWater:shore!==null,query,wetAt};
}
