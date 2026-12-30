/** GENESIS 40.14 — physical ephemeris primitives. No renderer, clock mutation,
 * storage or discovery. All lengths within a sample use the same units. */
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
import {skyAdd402,skyScale402,skyUnit402,skyDot402,skyHorizonDepression402,type SkyVector402} from './sky-geometry-402';
export interface SkyMotionPart4014 {readonly motionId:string;readonly scale:number}
/** An immutable, request-local sample. No global collection of snapshots. */
export function skyMotionFrame4014(motions:readonly SystemOrbitalMotionDefinition[],day:number,needed?:ReadonlySet<string>):ReadonlyMap<string,SkyVector402|null>{
 const samples=new Map<string,SkyVector402|null>();
 for(const m of motions){if(needed&&!needed.has(m.id))continue;
  try{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(m,day);samples.set(m.id,Object.freeze({x:p.xAu,y:p.yAu,z:p.zAu}));}catch{samples.set(m.id,null);}}
 return samples;
}
/** Barycentric signed composition; no visual scales or cadence. */
export function skyComposePosition4014(parts:readonly SkyMotionPart4014[],sample:(id:string)=>SkyVector402|null|undefined):SkyVector402|null{
 if(!Array.isArray(parts))return null;
 let result:SkyVector402={x:0,y:0,z:0};
 for(const part of parts){const p=sample(part.motionId);if(!p||!Number.isFinite(part.scale))return null;result=skyAdd402(result,skyScale402(p,part.scale));}
 return Number.isFinite(Math.hypot(result.x,result.y,result.z))?result:null;
}
/** Observer offset expressed in radii of the observed body, not the host.
 * Below the reference sphere, retain the tangent estimate (no negative height). */
export function skyObserverHorizon4014(observerBody:SkyVector402):number|null{
 const radial=Math.hypot(observerBody.x,observerBody.y,observerBody.z);
 return Number.isFinite(radial)&&radial>0?skyHorizonDepression402(1,Math.max(0,radial-1)):null;
}
/** Phase angle at the reflector, observer and light directions OUTWARD from it. */
export function skyPhaseCosine4014(observer:SkyVector402,light:SkyVector402):number|null{
 const o=skyUnit402(observer),s=skyUnit402(light);
 return o&&s?Math.max(-1,Math.min(1,skyDot402(o,s))):null;
}
export function skyPhaseFraction4014(cosine:number):number|null{
 return Number.isFinite(cosine)?(1+Math.max(-1,Math.min(1,cosine)))/2:null;
}
/** Same approved Lambert law; optional full-phase snap preserves the HF11R4
 * calibration while HF14 retains its original unsnapped endpoint. */
export function skyLambertPhase4014(cosine:number,snapFull=false):number{
 if(!Number.isFinite(cosine)||cosine<=-1+1e-12)return 0;
 if(snapFull&&cosine>=1-1e-12)return 1;
 const a=Math.acos(Math.max(-1,Math.min(1,cosine)));
 return Math.max(0,Math.min(1,(Math.sin(a)+(Math.PI-a)*Math.cos(a))/Math.PI));
}

/** Cancel the common barycentric motion before interpreting a relative orbit. */
export function skyRelativeCoefficients4014(target:readonly SkyMotionPart4014[],reference:readonly SkyMotionPart4014[]):ReadonlyMap<string,number>{
 const result=new Map<string,number>();
 for(const part of target)result.set(part.motionId,(result.get(part.motionId)??0)+part.scale);
 for(const part of reference)result.set(part.motionId,(result.get(part.motionId)??0)-part.scale);
 return result;
}
