import {skyUnit402, type SkyVector402} from './sky-geometry-402';

/** Extension of the SkyModel 40.2 geometry. Positions are already topocentric;
 * neither an optical radius nor another observer offset may enter this contract. */
export interface SkyStellarGeometry403 {
  readonly direction:SkyVector402;
  readonly distanceAu:number;
  readonly angularRadius:number|null;
  readonly hostDirection:SkyVector402;
  readonly hostDistanceAu:number;
  readonly hostAngularRadius:number|null;
  readonly fluxEarth:number|null;
  readonly luminositySolar:number|null;
}
export interface SkyStellarSample403 extends SkyStellarGeometry403 {readonly id:string}
export interface SkySource403 extends SkyVector402 {
  readonly sourceStarId?:string;
  readonly weight01:number;
  readonly physicallyResolved?:boolean;
  readonly angularRadiusRadians?:number;
  readonly geometry403?:SkyStellarGeometry403;
  readonly dynamicDirection403?:boolean;
}
const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const unitInterval=(n:number)=>valid(n)?Math.max(0,Math.min(1,n)):0;
export function skyFlux403(luminositySolar:number|null,distanceAu:number):number|null{
  if(!valid(luminositySolar)||luminositySolar<0||!valid(distanceAu)||distanceAu<=0)return null;
  if(luminositySolar===0)return 0;
  const flux=luminositySolar/distanceAu**2;
  return valid(flux)?flux:null;
}
/** Keep identities, optical gains, colours and radii of the approved field.
 * Only a resolved multi-star field is moved; a single source retains its optical
 * direction and gains a physical sample. Incomplete samples use the original
 * field atomically. No sort, synthetic light, or renormalisation after eclipse. */
export function skyDynamicSources403<T extends SkySource403>(base:readonly T[],samples:readonly SkyStellarSample403[],expectedCount:number,physical407=false):readonly T[]{
  if(expectedCount<1||samples.length!==expectedCount||new Set(samples.map(s=>s.id)).size!==expectedCount)return base;
  const byId=new Map(samples.map(s=>[s.id,s]));
  if(base.some(s=>s.physicallyResolved!==false&&s.weight01>0&&(!s.sourceStarId||!byId.has(s.sourceStarId))))return base;
  return base.map(source=>{
    const sample=source.sourceStarId?byId.get(source.sourceStarId):undefined;
    if(!sample||source.physicallyResolved===false||!skyUnit402(sample.direction)||!skyUnit402(sample.hostDirection))return source;
    return {...source,...(expectedCount>1||physical407?sample.direction:{}),geometry403:sample,dynamicDirection403:expectedCount>1||physical407};
  });
}
/** Host illumination is a different ray path from the observer's direct light.
 * Keep the physical radius for finite-distance shadow calculation. */
export function skyHostSources403<T extends SkySource403>(sources:readonly T[]):readonly T[]{
  return sources.some(s=>s.dynamicDirection403)?sources.map(s=>s.dynamicDirection403&&s.geometry403?{...s,...s.geometry403.hostDirection,
    angularRadiusRadians:s.geometry403.hostAngularRadius??s.angularRadiusRadians,distanceAuHF14:s.geometry403.hostDistanceAu}:s):sources;
}
export interface SkyTransmission403 {readonly weight:number;readonly horizon:number;readonly conditional:number}
/** Contributions are relative to the original budget, NOT surviving sources. */
export function skyDirectBudget403(sources:readonly SkyTransmission403[]){
  let original=0,remaining=0;
  for(const s of sources){if(!valid(s.weight)||s.weight<=0)continue;original+=s.weight;
    remaining+=s.weight*unitInterval(s.horizon)*unitInterval(s.conditional);}
  return {original,remaining,fraction:original>0?unitInterval(remaining/original):null};
}
