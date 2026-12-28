/** GENESIS 40.6: read-only astronomical forcing, not weather or surface
 * generation. Orbital epochs and axis azimuth are reconstruction references.
 * Fluxes are relative to solar irradiance at 1 AU, not renderer gain. */
import {SystemOrbitalMotionEngine,type SystemOrbitalMotionDefinition} from '../orbital/system-orbital-motion-engine';
import {skyAdd402,skySub402,skyScale402,skyDot402,skyUnit402,skyFrame402,type SkyVector402} from './sky-geometry-402';
import {skyDaylight401,skySolarCycle401,type SkySpin401} from './sky-model-401';
import {skyFlux403} from './sky-stellar-403';

const RAD=Math.PI/180,TAU=2*Math.PI,EPS=1e-12;
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const positive=(n:unknown):n is number=>finite(n)&&n>0;
const clamp=(n:number,lo=-1,hi=1)=>Math.max(lo,Math.min(hi,n));
const wrap=(n:number)=>((n%TAU)+TAU)%TAU;
const cross=(a:SkyVector402,b:SkyVector402):SkyVector402=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const position=(motion:SystemOrbitalMotionDefinition,day:number):SkyVector402=>{
  const p=SystemOrbitalMotionEngine.positionAtSimulationDay(motion,day);return {x:p.xAu,y:p.yAu,z:p.zAu};
};
export interface SkyOrbit406 {
  readonly progress01:number;readonly trueAnomalyDegrees:number;readonly distanceAu:number;
  readonly periodDays:number;readonly eccentricity:number;readonly normal:SkyVector402;
  readonly radialDirection:SkyVector402;readonly fluxRatio:number|null;
}
/** Use the actual Kepler projector for true anomaly, including Ω/i/ω.
 * Its increasing longitude convention is +X towards +Z (north +Y).
 * Time fraction includes the epoch anomaly and is not true anomaly / 360. */
export function skyOrbit406(motion:SystemOrbitalMotionDefinition|null|undefined,day:number):SkyOrbit406|null{
  if(!motion||!finite(day)||!positive(motion.periodDays)||!finite(motion.epochMeanAnomalyDegrees))return null;
  try{
    const epoch=motion.epochMeanAnomalyDegrees/360;
    const periDay=-epoch*motion.periodDays;
    const peri=skyUnit402(position(motion,periDay));
    const q=skyUnit402(position(motion,periDay+motion.periodDays/4));
    const p=position(motion,day),radial=skyUnit402(p);
    if(!peri||!q||!radial)return null;
    const normal=skyUnit402(cross(q,peri)); // same +Y north convention as body atlas
    const tangent=normal&&skyUnit402(cross(peri,normal));
    const distance=Math.hypot(p.x,p.y,p.z);
    if(!normal||!tangent||!positive(distance))return null;
    const progress=wrap(TAU*(day/motion.periodDays+epoch))/TAU;
    const ratio=((1+motion.eccentricity)/(1-motion.eccentricity))**2;
    if(!finite(progress))return null;
    return {progress01:progress,trueAnomalyDegrees:wrap(Math.atan2(skyDot402(radial,tangent),skyDot402(radial,peri)))/RAD,
      distanceAu:distance,periodDays:motion.periodDays,eccentricity:motion.eccentricity,normal,radialDirection:radial,fluxRatio:finite(ratio)?ratio:null};
  }catch{return null;}
}
export interface SkySeasonAxis406 {readonly axis:SkyVector402;readonly normal:SkyVector402;readonly towardTilt:SkyVector402;readonly equinox:SkyVector402;readonly tiltDegrees:number}
/** Axial obliquity is known, but its inertial azimuth is not persisted. Use
 * the existing presentation convention (tilt towards -X), projected into
 * the orbital plane. Never call this an absolute spin pole or dated season. */
export function skySeasonAxis406(orbit:SkyOrbit406|null,tilt:number|null):SkySeasonAxis406|null{
  if(!orbit||!finite(tilt)||tilt<0||tilt>180)return null;
  const normal=orbit.normal;
  const project=(v:SkyVector402)=>skyUnit402(skySub402(v,skyScale402(normal,skyDot402(v,normal))));
  const x={x:-1,y:0,z:0};
  // Avoid numerically unstable azimuth when -X is near the normal.
  const towardTilt=project(Math.abs(skyDot402(x,normal))>.999999?{x:0,y:0,z:1}:x);
  const equinox=towardTilt&&skyUnit402(cross(normal,towardTilt));
  const axis=towardTilt&&skyUnit402(skyAdd402(skyScale402(normal,Math.cos(tilt*RAD)),skyScale402(towardTilt,Math.sin(tilt*RAD))));
  return axis&&towardTilt&&equinox?{axis,normal,towardTilt,equinox,tiltDegrees:tilt}:null;
}
export function skyDeclination406(axis:SkySeasonAxis406|null,direction:SkyVector402|null):number|null{
  const u=direction&&skyUnit402(direction);if(!axis||!u)return null;
  const c=cross(axis.axis,u);return Math.atan2(skyDot402(axis.axis,u),Math.hypot(c.x,c.y,c.z))/RAD;
}
/** Fixed declination and horizontal, unobstructed plane. The mean is over
 * hour angle, NOT necessarily a real day (e.g. synchronous or multi-star). */
export function skyLatitude406(latitude:number,declination:number){
  if(!finite(latitude)||!finite(declination)||Math.abs(latitude)>90||Math.abs(declination)>90)return null;
  const a=Math.sin(latitude*RAD)*Math.sin(declination*RAD),b=Math.max(0,Math.cos(latitude*RAD)*Math.cos(declination*RAD));
  const tangent=Math.abs(a)<=EPS&&b<=EPS;
  const h=b<=EPS?(a>EPS?Math.PI:0):Math.acos(clamp(-a/b));
  return {maximumDegrees:90-Math.abs(latitude-declination),minimumDegrees:-90+Math.abs(latitude+declination),
    lightFraction:tangent?null:h/Math.PI,meanCosine:clamp((a*h+b*Math.sin(h))/Math.PI,0,1)};
}
export type SkySeasonEvent406='NORTH_EQUINOX'|'NORTH_SOLSTICE'|'SOUTH_EQUINOX'|'SOUTH_SOLSTICE';
export interface SkySeasonPhase406 {readonly longitudeDegrees:number;readonly sector:SkySeasonEvent406;readonly atBoundary:SkySeasonEvent406|null;readonly northernExposureIncreasing:boolean}
/** Only a resolved single relative Kepler orbit admits these equivalents.
 * The phase zero is an equinox of the reconstructed axis, not a calendar. */
export function skySeasonPhase406(axis:SkySeasonAxis406|null,direction:SkyVector402|null):SkySeasonPhase406|null{
  const u=direction&&skyUnit402(direction);
  if(!axis||!u||Math.abs(Math.sin(axis.tiltDegrees*RAD))<1e-8||Math.abs(skyDot402(u,axis.normal))>1e-6)return null;
  const lambda=wrap(Math.atan2(skyDot402(u,axis.towardTilt),skyDot402(u,axis.equinox)));
  const events:readonly SkySeasonEvent406[]=['NORTH_EQUINOX','NORTH_SOLSTICE','SOUTH_EQUINOX','SOUTH_SOLSTICE'];
  const nearest=Math.round(lambda/(Math.PI/2));
  return {longitudeDegrees:lambda/RAD,sector:events[Math.floor(lambda/(Math.PI/2))%4]!,
    atBoundary:Math.abs(lambda-nearest*Math.PI/2)<1e-7?events[nearest%4]!:null,northernExposureIncreasing:Math.cos(lambda)>0};
}
export type SkySeasonRegime406='UNRESOLVED'|'NO_EMISSION'|'REDUCED'|'AXIAL'|'ORBITAL'|'MIXED'|'EXTREME'|'SYNCHRONIZED'|'MULTIPLE';
export function skyRegime406(spin:SkySpin401,orbit:SkyOrbit406|null,kind:'planet'|'moon',simple:boolean,starCount:number,completeFlux:boolean,flux:number|null):SkySeasonRegime406{
  if(completeFlux&&flux===0)return 'NO_EMISSION';
  if(starCount>1)return 'MULTIPLE';
  if(!orbit||!simple||!completeFlux||kind==='moon'||!finite(spin.axialTiltDegrees)||spin.axialTiltDegrees<0||spin.axialTiltDegrees>180)return 'UNRESOLVED';
  if(spin.isSynchronized)return 'SYNCHRONIZED';
  const tilt=Math.min(spin.axialTiltDegrees,180-spin.axialTiltDegrees),e=orbit.eccentricity;
  // Descriptive thresholds for *astronomical forcing*, not climate classes.
  if(tilt>=60||e>=.35)return 'EXTREME';
  const axial=tilt>=5,orbital=e>=.05;
  return axial&&orbital?'MIXED':axial?'AXIAL':orbital?'ORBITAL':'REDUCED';
}
export interface SkySeasonSource406 {
  readonly id:string;readonly luminositySolar:number|null;readonly distanceAu:number|null;readonly hostDistanceAu:number|null;
  readonly hostOrbitalDirection:SkyVector402|null;readonly bodyDirection:SkyVector402|null;
  readonly angularRadiusRadians?:number|null;readonly eclipseTransmission01?:number|null;
}
export interface SkySeasonInput406 {
  readonly kind:'planet'|'moon';readonly spin:SkySpin401;readonly day:number;
  readonly orbit:SystemOrbitalMotionDefinition|null;readonly lunarOrbit?:SystemOrbitalMotionDefinition|null;readonly lunarDay?:number;
  readonly latitude:number;readonly longitude:number;readonly referenceId:string|null;readonly simple:boolean;
  readonly expectedIds:readonly string[];readonly sources:readonly SkySeasonSource406[];
}
/** Only short solar cycles with a slowly varying reference can support a
 * frozen-declination duration. The periapsis rate bound also protects very
 * eccentric planets. No days are manufactured for locked/multiple fields. */
function cycle406(input:SkySeasonInput406,orbit:SkyOrbit406|null,id:string){
  if(input.kind!=='planet'||!orbit||!input.simple||id!==input.referenceId)return null;
  const cycle=skySolarCycle401(input.spin,{stellarOrbitHours:orbit.periodDays*24,meanCycle:true});
  const fastest=Math.sqrt((1+orbit.eccentricity)/(1-orbit.eccentricity)**3);
  return cycle.hours!==null&&cycle.hours/(orbit.periodDays*24)*fastest<=.05?cycle:null;
}
function sumComplete(values:readonly (number|null)[],complete:boolean):number|null{
  if(!complete||values.some(v=>!finite(v)))return null;
  const sum=values.reduce<number>((s,v)=>s+(v??0),0);return finite(sum)?sum:null;
}
export function skySeason406(input:SkySeasonInput406){
  const orbit=skyOrbit406(input.orbit,input.day),lunarOrbit=input.kind==='moon'?skyOrbit406(input.lunarOrbit,input.lunarDay??NaN):null;
  const axis=input.kind==='planet'?skySeasonAxis406(orbit,input.spin.axialTiltDegrees):null;
  const frame=skyFrame402(input.latitude,input.longitude);
  const expected=new Set(input.expectedIds),seen=new Set<string>();
  const sources=input.sources.flatMap(source=>{
    if(!source.id||!expected.has(source.id)||seen.has(source.id))return [];seen.add(source.id);
    // A confirmed non-emitting channel contributes zero even if its
    // position is unresolved. Unknown luminosity is never converted to zero.
    const flux=source.luminositySolar===0?0:positive(source.distanceAu)?skyFlux403(source.luminositySolar,source.distanceAu):null;
    const centerFlux=source.luminositySolar===0?0:positive(source.hostDistanceAu)?skyFlux403(source.luminositySolar,source.hostDistanceAu):null;
    const body=source.bodyDirection&&skyUnit402(source.bodyDirection);
    const cosine=frame&&body?clamp(skyDot402(frame.up,body)):null;
    const incidence=cosine===null?null:Math.max(0,cosine);
    const local=flux===0?0:flux!==null&&incidence!==null?flux*incidence:null;
    // HF14 supplies full-disc physical coverage. Use it only when the
    // entire disc is above the tangent horizon (no overlap with horizon);
    // do not multiply independent masks in a partially visible disc.
    const radius=source.angularRadiusRadians,transmission=source.eclipseTransmission01;
    const discThreshold=finite(radius)&&radius>=0&&radius<Math.PI/2?Math.sin(radius):null;
    const eclipseEarth=flux===0?0:cosine===null||discThreshold===null||local===null?null:
      cosine< -discThreshold?0:cosine>discThreshold&&finite(transmission)&&transmission>=0&&transmission<=1?local*transmission:null;
    const declination=skyDeclination406(axis,source.hostOrbitalDirection);
    const representedDeclination=body?Math.atan2(body.y,Math.hypot(body.x,body.z))/RAD:null;
    const representedLatitude=representedDeclination===null?null:skyLatitude406(input.latitude,representedDeclination);
    const latitude=declination!==null?skyLatitude406(input.latitude,declination):null;
    const cycle=flux!==null&&flux>0?cycle406(input,orbit,source.id):null;
    const day=cycle&&declination!==null?skyDaylight401(input.latitude,declination,0,cycle):null;
    const frozenMean=centerFlux===0?0:centerFlux!==null&&latitude?centerFlux*latitude.meanCosine:null;
    const dailyMean=centerFlux===0?0:cycle?frozenMean:null;
    const phase=input.simple&&source.id===input.referenceId&&centerFlux!==null&&centerFlux>0?skySeasonPhase406(axis,source.hostOrbitalDirection):null;
    const tilt=axis?Math.min(axis.tiltDegrees,180-axis.tiltDegrees):null;
    const lo=tilt!==null&&input.simple&&source.id===input.referenceId?skyLatitude406(input.latitude,-tilt):null;
    const hi=tilt!==null&&input.simple&&source.id===input.referenceId?skyLatitude406(input.latitude,tilt):null;
    const hours=cycle?.hours??null;
    const range=hours!==null&&lo?.lightFraction!=null&&hi?.lightFraction!=null?{
      minHours:Math.min(lo.lightFraction,hi.lightFraction)*hours,maxHours:Math.max(lo.lightFraction,hi.lightFraction)*hours}:null;
    const altitudeRange=lo&&hi&&tilt!==null?{minDegrees:90-Math.abs(input.latitude)-tilt,maxDegrees:90-Math.max(0,Math.abs(input.latitude)-tilt)}:null;
    // Direction of change in the *orbital* forward direction, not playback
    // direction. The local mean combines axial and inverse-square forcing.
    let trend:'INCREASING'|'DECREASING'|'STABLE'|null=null;
    let forcingRange:{minEarth:number;maxEarth:number}|null=null;
    if(input.expectedIds.length===1&&orbit&&axis&&cycle&&centerFlux!==null&&centerFlux>0&&source.hostOrbitalDirection){
      const u=skyUnit402(source.hostOrbitalDirection),nu=orbit.trueAnomalyDegrees*RAD,e=orbit.eccentricity;
      if(u&&Math.abs(skyDot402(u,axis.normal))<1e-6){
        const forward=skyScale402(cross(axis.normal,u),-1),step=1e-4;
        const exposure=(delta:number)=>{
          const direction=skyAdd402(skyScale402(u,Math.cos(delta)),skyScale402(forward,Math.sin(delta)));
          const dec=skyDeclination406(axis,direction);
          const v=dec===null?null:skyLatitude406(input.latitude,dec);
          return v?centerFlux*((1+e*Math.cos(nu+delta))/(1+e*Math.cos(nu)))**2*v.meanCosine:null;
        };
        // A bounded angular quadrature gives a local seasonal forcing
        // envelope; no time integration or thermal response is implied.
        const envelope=Array.from({length:72},(_,i)=>exposure(i*TAU/72-nu));
        if(envelope.every(finite)&&envelope.length){
          const values=envelope as number[];
          forcingRange={minEarth:Math.min(...values),maxEarth:Math.max(...values)};
        }
        const before=exposure(-step),after=exposure(step);
        if(before!==null&&after!==null&&finite(before)&&finite(after)){
          const change=(after-before)/centerFlux;
          trend=Math.abs(change)<1e-9?'STABLE':change>0?'INCREASING':'DECREASING';
        }
      }
    }
    return [{id:source.id,fluxEarth:flux,localEarth:local,eclipseEarth,declinationDegrees:declination,
      representedDeclinationDegrees:representedDeclination,representedLatitude,latitude,cycleHours:hours,daylight:day,
      frozenMeanEarth:frozenMean,dailyMeanEarth:dailyMean,phase,range,altitudeRange,trend,forcingRange}];
  });
  const complete=expected.size>0&&expected.size===input.expectedIds.length&&seen.size===expected.size;
  const flux=sumComplete(sources.map(s=>s.fluxEarth),complete);
  const direct=sumComplete(sources.map(s=>s.localEarth),complete);
  const eclipse=sumComplete(sources.map(s=>s.eclipseEarth),complete);
  const mean=sumComplete(sources.map(s=>s.dailyMeanEarth),complete);
  const frozen=sumComplete(sources.map(s=>s.frozenMeanEarth),complete);
  const ref=sources.find(s=>s.id===input.referenceId)??null;
  const effectiveTilt=axis?Math.min(axis.tiltDegrees,180-axis.tiltDegrees):null;
  // Geometric latitude zones; no assumption about temperature or biomes.
  const zenith=frame&&effectiveTilt!==null&&input.simple&&expected.size===1&&flux!==null&&flux>0?Math.abs(input.latitude)<=effectiveTilt+EPS:null;
  const polar=zenith!==null&&effectiveTilt!==null?effectiveTilt>EPS&&Math.abs(input.latitude)>90-effectiveTilt+EPS:null;
  const zone=zenith===null||polar===null?null:zenith&&polar?'ZENITH_AND_POLAR' as const:zenith?'ZENITH' as const:polar?'POLAR' as const:'INTERMEDIATE' as const;
  return {orbit,lunarOrbit,axis,sources,completeFlux:flux!==null,fluxEarth:flux,localEarth:direct,eclipseEarth:eclipse,
    dailyMeanEarth:mean,frozenMeanEarth:frozen,reference:ref,zone,
    regime:skyRegime406(input.spin,orbit,input.kind,input.simple,expected.size,flux!==null,flux),
    hemisphere:!frame?null:input.latitude===0?'EQUATOR' as const:input.latitude>0?'NORTH' as const:'SOUTH' as const};
}
export type SkySeason406=ReturnType<typeof skySeason406>;
