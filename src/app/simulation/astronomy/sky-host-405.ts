/** SkyModel 40.5: pure orientation and phase estimates. No renderer, storage,
 * artificial epoch, forced libration or inferred resonance lock. */
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
import {skyUnit402,skyDot402,type SkyVector402} from './sky-geometry-402';
import {skyPhaseCosine4014,skyPhaseFraction4014} from './sky-ephemeris-4014';
import type {SkySpin401,SkyTimeMode401} from './sky-model-401';
const TAU=2*Math.PI;
const positive=(n:number|null):n is number=>n!==null&&Number.isFinite(n)&&n>0;
export const skyWrap405=(a:number)=>((a%TAU)+TAU)%TAU;
export const skySigned405=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a));
export interface SkyRotation405 {
  readonly periodDays:number;readonly sign:1|-1;
  readonly regime:'SYNCHRONIZED'|'INDEPENDENT';readonly directionResolved:boolean;
  readonly turnsPerOrbit:number|null;readonly candidate:string|null;
}
/** Local lunar Kepler coordinates advance +X toward +Z, i.e. negative Y
 * spin. A synchronized moon rotates at the mean rate, not true longitude.
 * Independent lunar sense is absent in many snapshots: retain the legacy
 * positive-Y convention, label it reconstructed, never certify retrograde.
 * Planet axial pivots already encode obliquity: no second sign reversal. */
export function skyRotation405(spin:SkySpin401,kind:'moon'|'planet',orbitPeriodDays:number|null,orbitOrientation?:Pick<SystemOrbitalMotionDefinition,'inclinationDegrees'|'rotationDegrees'>):SkyRotation405|null{
  if(!positive(spin.rotationPeriodHours))return null;
  const periodDays=spin.rotationPeriodHours/24;
  if(!positive(periodDays))return null;
  const rawRatio=kind==='moon'&&positive(orbitPeriodDays)?orbitPeriodDays/periodDays:null;
  const ratio=rawRatio!==null&&Number.isFinite(rawRatio)?rawRatio:null;
  if(kind==='moon'&&spin.isSynchronized){
    if(ratio===null||Math.abs(ratio-1)>1e-6)return null;
    // Sign of the orbit normal projected on the existing axial pivot.
    // At a polar projection no uniform spin about this axis can be certified.
    const i=(orbitOrientation?.inclinationDegrees??0)*Math.PI/180;
    const node=(orbitOrientation?.rotationDegrees??0)*Math.PI/180;
    const tilt=(spin.axialTiltDegrees??0)*Math.PI/180;
    const projected=-Math.cos(i)*Math.cos(tilt)-Math.sin(node)*Math.sin(i)*Math.sin(tilt);
    if(!Number.isFinite(projected)||Math.abs(projected)<1e-10)return null;
    return {periodDays:orbitPeriodDays!,sign:projected<0?-1:1,regime:'SYNCHRONIZED',directionResolved:true,turnsPerOrbit:ratio,candidate:null};
  }
  // Ratios alone do not prove spin-orbit trapping. Never snap to a ratio.
  const candidates=[[1,1],[3,2],[2,1],[5,2],[3,1],[1,2]] as const;
  const candidate=ratio===null||spin.isRetrograde===true?undefined:candidates.find(([a,b])=>Math.abs(ratio-a/b)<=.005*a/b);
  return {periodDays,sign:kind==='moon'&&spin.isRetrograde===false?-1:1,regime:'INDEPENDENT',
    directionResolved:spin.isRetrograde!==null,turnsPerOrbit:ratio,candidate:candidate?`${candidate[0]}:${candidate[1]}`:null};
}
export function skyMeanSpin405(rotation:SkyRotation405,day:number):number|null{
  if(!Number.isFinite(day)||!positive(rotation.periodDays))return null;
  return skyWrap405(rotation.sign*TAU*((day%rotation.periodDays)/rotation.periodDays));
}
export interface SkySpinAnchor405 {readonly mode:SkyTimeMode401;readonly offset:number}
/** Evaluate both modes at the same instant only at a mode boundary. The
 * reference is immutable within each segment: no accumulation by frame. */
export function skyReconcileSpin405(mode:SkyTimeMode401,raw:number,previous:SkySpinAnchor405|undefined,previousRaw:number){
  const anchor=previous?.mode===mode?previous:{mode,offset:skySigned405(previousRaw+(previous?.offset??0)-raw)};
  return {anchor,angle:skyWrap405(raw+anchor.offset)};
}
/** True minus mean anomaly using the EXISTING Kepler engine. Three vectors
 * in the same orbital plane, including node/argument/inclination. This is
 * optical longitudinal libration for a uniform synchronous rotator, not
 * physical forced/free libration. */
export function skyOpticalLibration405(motion:SystemOrbitalMotionDefinition,day:number):number|null{
  if(!Number.isFinite(day)||!positive(motion.periodDays)||!Number.isFinite(motion.eccentricity)||motion.eccentricity<0||motion.eccentricity>=1)return null;
  const circular={...motion,eccentricity:0};
  const v=(m:SystemOrbitalMotionDefinition,t:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(m,t);return skyUnit402({x:p.xAu,y:p.yAu,z:p.zAu});};
  try{
    const mean=v(circular,day),actual=v(motion,day),quadrature=v(circular,day+motion.periodDays/4);
    return mean&&actual&&quadrature?Math.atan2(skyDot402(actual,quadrature),skyDot402(actual,mean)):null;
  }catch{return null;}
}
export interface SkyHostPhase405 {readonly angleRadians:number;readonly fraction01:number;readonly transmission01:number;readonly gain:number}
/** Per-source disc fraction BEFORE eclipse. Never add fractions from multiple
 * stars; each terminator has its own direction. Gain/transmission are exactly
 * those consumed by the existing host lighting, not a second light budget. */
export function skyHostPhase405(observer:SkyVector402,light:Readonly<{direction:SkyVector402;gain:number;transmission:number}>):SkyHostPhase405|null{
  const cosine=skyPhaseCosine4014(observer,light.direction);
  if(cosine===null||!Number.isFinite(light.gain)||light.gain<0||!Number.isFinite(light.transmission)||light.transmission<0||light.transmission>1)return null;
  return {angleRadians:Math.acos(cosine),fraction01:skyPhaseFraction4014(cosine)!,transmission01:light.transmission,gain:light.gain};
}
