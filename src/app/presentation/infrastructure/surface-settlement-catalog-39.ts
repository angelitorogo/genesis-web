/** 39.4-HF1: read-only reconstruction of every significant texel in the
 * canonical VISCIV atlas. Coordinates and IDs do not depend on camera/parcel. */
import type {Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
export const SURFACE_SETTLEMENT_THRESHOLD_39=112;
export interface SurfaceLightAnchor39 {
 readonly id:string;readonly x:number;readonly y:number;readonly brightness:number;
 readonly latitude:number;readonly longitude:number;readonly seed:number;
}
export function surfaceSettlementHash39(key:string):number{
 let h=2166136261;for(let i=0;i<key.length;i++)h=Math.imul(h^key.charCodeAt(i),16777619);return h>>>0;
}
export function surfaceLightCatalog39(key:string,atlas:Vida38DayUrbanRaster386a):readonly SurfaceLightAnchor39[]{
 const {width:w,height:h,rgba}=atlas;if(w<2||h<2||!Number.isInteger(w)||!Number.isInteger(h)||rgba.length!==w*h*4)return [];
 const result:SurfaceLightAnchor39[]=[];
 for(let y=0;y<h;y++)for(let x=0;x<w-1;x++){
  const p=(y*w+x)*4,brightness=rgba[p]!+rgba[p+1]!+rgba[p+2]!;
  if(brightness<SURFACE_SETTLEMENT_THRESHOLD_39)continue;
  // One canonical pole, irrespective of how many equivalent longitude pixels.
  if((y===0||y===h-1)&&x!==0)continue;
  const id=`${key}/VISCIV/39.4/${x}/${y}`;
  result.push({id,x,y,brightness,latitude:Math.PI*(.5-y/(h-1)),longitude:Math.PI-2*Math.PI*x/(w-1),seed:surfaceSettlementHash39(id)});
 }
 return result;
}
export function surfaceLightDirection39(latitude:number,longitude:number):readonly [number,number,number]{
 return [Math.cos(latitude)*Math.cos(longitude),Math.sin(latitude),Math.cos(latitude)*Math.sin(longitude)];
}
/** Sub-texel lattice, not observer-centred randomness. Stable under seam/LOD. */
export function surfaceLightDetail39(anchor:SurfaceLightAnchor39,w:number,h:number,divisions=5):readonly SurfaceLightAnchor39[]{
 const out:SurfaceLightAnchor39[]=[];
 for(let j=0;j<divisions;j++)for(let i=0;i<divisions;i++){
  const id=`${anchor.id}/${i}/${j}`;
  const y=Math.max(0,Math.min(h-1,anchor.y+(j+.5)/divisions-.5));
  const x=anchor.x+(i+.5)/divisions-.5;
  out.push({...anchor,id,seed:surfaceSettlementHash39(id),latitude:Math.PI*(.5-y/(h-1)),longitude:Math.PI-2*Math.PI*x/(w-1)});
 }
 return out;
}
export interface SurfaceArtificialSource39 {x:number;y:number;z:number;weight01?:number;transmission01?:number;directTransmissionHF14?:number;physicallyResolved?:boolean}
export function surfaceArtificialNightXYZ39(x:number,y:number,z:number,sources:readonly SurfaceArtificialSource39[]):number{
 let exposure=0;
 for(const s of sources){
  if(s.physicallyResolved===false)continue;
  const n=Math.hypot(s.x,s.y,s.z),weight=s.weight01??1,transmission=s.directTransmissionHF14??s.transmission01??1;
  if(n<=0||!Number.isFinite(n)||!Number.isFinite(weight)||!Number.isFinite(transmission))continue;
  const dot=(x*s.x+y*s.y+z*s.z)/n;
  exposure+=Math.max(0,Math.min(1,(dot+.03)/.18))*Math.max(0,weight)*Math.max(0,Math.min(1,transmission));
 }
 const day=Math.max(0,Math.min(1,exposure));return 1-day*day*(3-2*day);
}
export function surfaceArtificialNight39(up:readonly number[],sources:readonly SurfaceArtificialSource39[]):number{
 return surfaceArtificialNightXYZ39(up[0]!,up[1]!,up[2]!,sources);
}
