import {skyRelativeCoefficients4014,skyObserverHorizon4014,skyPhaseCosine4014,skyPhaseFraction4014} from '../../simulation/astronomy/sky-ephemeris-4014';
/** Read-only orientation and bounded apparent ephemerides. No scene or clock mutation. */
import {skyAngles402,skyUnit402,skyDot402,skyScale402,skyAdd402,skySub402,skyRelative402,skyFrameFromDirection402,type SkyFrame402,type SkyVector402} from '../../simulation/astronomy/sky-geometry-402';
import {skyRotation405} from '../../simulation/astronomy/sky-host-405';
import {visualSkySpin407} from '../../simulation/astronomy/sky-clock-407';
import {SystemOrbitalMotionEngine} from '../../simulation/orbital/system-orbital-motion-engine';
import {projectColsurfPlanetsHF14,EARTH_RADIUS_AU_HF14,type StellarSkyPoint402} from '../infrastructure/colsurf-hf14-planet-sky';
import {motionFor} from './sky-events-surface-407';
import type {CalendarInput409,CalendarBasis409} from './sky-calendar-409';
export type SkyKind4010='star'|'moon'|'host'|'planet'|'mega';
export interface SkyTarget4010 {readonly key:string;readonly id:string;readonly name:string;readonly kind:SkyKind4010;readonly direction:SkyVector402;readonly distanceKm:number|null;readonly radius:number|null}
export interface SkyLabel4010 {readonly key:string;readonly name:string;readonly x:number;readonly y:number}
export const degrees4010=(n:number|null)=>n===null||!Number.isFinite(n)?'No definido':`${n.toLocaleString('es-ES',{maximumFractionDigits:1})}°`;
export function compass4010(direction:SkyVector402,frame:SkyFrame402){
  const a=skyAngles402(direction,frame);if(!a)return null;
  const az=a.azimuthRadians===null?null:a.azimuthRadians*180/Math.PI;
  const elevation=a.elevationRadians*180/Math.PI;
  const names=['N','NE','E','SE','S','SO','O','NO'];
  return {azimuth:az,elevation,polar:!frame.north||!frame.east,cardinal:az===null?'':names[Math.round(az/45)%8]!,ticks:az===null?[]:Array.from({length:25},(_,i)=>Math.floor(az/5)*5+(i-12)*5).filter(d=>Math.abs(d-az)<=55).map(d=>{const wrapped=(d%360+360)%360;return {x:50+(d-az)/110*100,label:wrapped%45===0?names[wrapped/45]:wrapped%15===0?String(wrapped):'',major:wrapped%15===0};})};
}
/** Prioritize selected label, reject overlaps, and leave the canvas edges clear. */
export function layoutLabels4010(items:readonly SkyLabel4010[],width:number,height:number,selected:string|null):SkyLabel4010[]{
  if(width<=0||height<=0)return [];
  const out:SkyLabel4010[]=[];
  const sorted=[...items].sort((a,b)=>Number(b.key===selected)-Number(a.key===selected));
  const half=(item:SkyLabel4010)=>Math.min(85,Math.max(28,item.name.length*3.6));
  for(const item of sorted){if(out.length>=12)break;
    if(!Number.isFinite(item.x)||!Number.isFinite(item.y)||item.x*width/100<half(item)+4||(100-item.x)*width/100<half(item)+4||item.y<5||item.y>93)continue;
    if(out.some(other=>Math.abs(other.x-item.x)*width/100<half(other)+half(item)+8&&Math.abs(other.y-item.y)*height/100<25))continue;
    out.push(item);
  }return out;
}
export function phase4010(target:SkyVector402,distance:number,star:SkyVector402,starDistance:number):number|null{
  const u=skyUnit402(target),s=skyUnit402(star);if(!u||!s||!Number.isFinite(distance)||distance<=0||!Number.isFinite(starDistance)||starDistance<=0)return null;
  const light=skyUnit402(skySub402(skyScale402(s,starDistance),skyScale402(u,distance)));
  const cosine=light?skyPhaseCosine4014(skyScale402(u,-1),light):null;
  return cosine===null?null:skyPhaseFraction4014(cosine);
}
const transform=(v:SkyVector402,b:CalendarBasis409):SkyVector402=>({x:v.x*b.x.x+v.y*b.y.x+v.z*b.z.x,y:v.x*b.x.y+v.y*b.y.y+v.z*b.z.y,z:v.x*b.x.z+v.y*b.y.z+v.z*b.z.z});
const inverse=(v:SkyVector402,b:CalendarBasis409):SkyVector402=>({x:skyDot402(v,b.x),y:skyDot402(v,b.y),z:skyDot402(v,b.z)});
const turn=(v:SkyVector402,a:number):SkyVector402=>({x:v.x*Math.cos(a)+v.z*Math.sin(a),y:v.y,z:v.z*Math.cos(a)-v.x*Math.sin(a)});
const zero={x:0,y:0,z:0};
export interface SkyTrack4010{readonly days:number;readonly samples:readonly (SkyVector402|null)[]}
/** Same physical ephemeris and spin conventions as 40.9. Samples in the
 * observer's body-fixed atlas; projected afresh through the camera, not an orbit line. */
export function apparentTrack4010(input:CalendarInput409,target:Pick<SkyTarget4010,'id'|'kind'>):SkyTrack4010|null{
  const {snapshot,planet,moon,day,bodyBasis,orientation}=input;
  if(target.kind==='mega'||!Number.isFinite(day)||!(planet.radiusEarth>0))return null;
  const host=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planet.planetId);
  const selected=input.moons.find(m=>String(m.moonOrdinal)===target.id&&m.moonOrdinal!==moon?.moonOrdinal);
  const targetPlanet=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===target.id&&p.id!==host?.id);
  if(!host||target.kind==='moon'&&!selected||target.kind==='host'&&!moon||target.kind==='star'&&!snapshot.stars.some(s=>s.id===target.id)||target.kind==='planet'&&!targetPlanet)return null;
  const spin=moon?.spin??planet.spin,motion=moon?motionFor(moon):undefined;
  const rotation=skyRotation405(spin,moon?'moon':'planet',motion?.periodDays??null,motion);
  if(!rotation||!rotation.directionResolved||!Number.isFinite(rotation.periodDays)||rotation.periodDays<=0)return null;
  const validMotion=(m:ReturnType<typeof motionFor>)=>[m.semiMajorAxisAu,m.periodDays,m.eccentricity,m.rotationDegrees,m.inclinationDegrees,m.epochMeanAnomalyDegrees].every(Number.isFinite)&&m.semiMajorAxisAu>0&&m.periodDays>0&&m.eccentricity>=0&&m.eccentricity<1;
  if(motion&&!validMotion(motion)||selected&&!validMotion(motionFor(selected)))return null;
  const atMoon=(m:ReturnType<typeof motionFor>,t:number)=>{const p=SystemOrbitalMotionEngine.positionAtSimulationDay(m,t);return transform({x:p.xAu,y:p.yAu,z:p.zAu},orientation);};
  // Bound the physical span as well as the sample count: fast eccentric
  // orbits must not be aliased into a false apparent path over a long day.
  const relevant=[...(motion?[motion]:[]),...(target.kind==='moon'&&selected?[motionFor(selected)]:[])];
  if(target.kind==='star'||target.kind==='planet'){
    const body=target.kind==='star'?snapshot.stars.find(s=>s.id===target.id):targetPlanet;
    if(!body)return null;
    const coefficients=skyRelativeCoefficients4014(body.motionContributions,host.motionContributions);
    for(const [id,coefficient] of coefficients)if(Math.abs(coefficient)>1e-10){const m=snapshot.motions.find(v=>v.id===id);if(!m||!validMotion(m))return null;relevant.push(m);}
  }
  const fastPeriods=relevant.map(m=>m.periodDays*Math.pow(1-m.eccentricity,1.5)/Math.sqrt(1+m.eccentricity));
  const span=Math.min(rotation.periodDays,3650,...fastPeriods.map(p=>p*3));
  if(!Number.isFinite(span)||span<=0)return null;
  const start=visualSkySpin407(spin,moon?'moon':'planet',day,motion);
  const restricted={...snapshot,planets:targetPlanet&&target.kind==='planet'?[host,targetPlanet]:[host],pulsarPlanetVisuals:[]};
  const samples:(SkyVector402|null)[]=[],frame=skyFrameFromDirection402(input.observerUp);
  const horizon=skyObserverHorizon4014(input.observerBody);
  if(!frame||horizon===null)return null;
  for(let i=0;i<=96;i++){
    const t=day+span*i/96,a=visualSkySpin407(spin,moon?'moon':'planet',t,motion)-start;
    const centre=motion?atMoon(motion,t):zero;
    const observer=skyAdd402(centre,skyScale402(transform(turn(input.observerBody,a),bodyBasis),moon?moon.radiusEarth/planet.radiusEarth:1));
    let direction:SkyVector402|null=null;
    if(target.kind==='host'||target.kind==='moon'){
      const p=target.kind==='host'?zero:atMoon(motionFor(selected!),t);
      direction=skyRelative402(p,observer,target.kind==='host'?1:selected!.radiusEarth/planet.radiusEarth)?.direction??null;
    }else{
      let stars:readonly StellarSkyPoint402[]=[];
      const planets=projectColsurfPlanetsHF14(restricted,host.id,t,input.references,skyScale402(observer,planet.radiusEarth*EARTH_RADIUS_AU_HF14),s=>{stars=s;},{referenceDay:day,physical407:true,orientation407:orientation,starsOnly407:target.kind==='star'});
      direction=(target.kind==='star'?stars:planets).find(p=>p.id===target.id)?.direction??null;
    }
    const fixed=direction?skyUnit402(turn(inverse(direction,bodyBasis),-a)):null;
    // Geometric horizon; this is a physical reference, not a terrain forecast.
    samples.push(fixed&&skyDot402(fixed,frame.up)>=Math.sin(horizon)?fixed:null);
  }
  return samples.some(Boolean)?{days:span,samples}:null;
}
