import {apparentSolarDayHours} from '../../domain/planetary/planet-rotation-properties';

/** Read-only astronomy. Directions use the body's fixed axes (+Y north,
 * longitude zero at -X, increasing towards +Z). No rendering or persistence. */
export type SkyVector401=Readonly<{x:number;y:number;z:number}>;
export type SkyResolution401='CALCULATED'|'ESTIMATED'|'RECONSTRUCTED'|'UNRESOLVED'|'NOT_APPLICABLE';
export type SkyTimeMode401='INSPECTION'|'PHYSICAL';
export interface SkySpin401 {
  readonly rotationPeriodHours:number|null;
  readonly axialTiltDegrees:number|null;
  readonly isRetrograde:boolean|null;
  readonly isSynchronized:boolean;
}
export interface SkySource401 {
  readonly id:string;
  readonly direction:SkyVector401;
  /** Only a resolved luminous source; never background or inspection fill. */
  readonly luminous:boolean;
  /** Relative geometric direction reconstructed by a renderer or physical ephemeris. */
  readonly resolution:'CALCULATED'|'RECONSTRUCTED';
  /** Period of the body (or lunar host) around THIS reference; not the moon's own orbit. */
  readonly stellarOrbitHours:number|null;
  /** Only true for a resolved circular/coplanar, constant-declination reference. */
  readonly uniformCycle?:boolean;
  /** True when a single mean relative orbital frequency is a defensible estimate. */
  readonly meanCycle?:boolean;
  readonly directTransmission01?:number|null;
  readonly visualWeight01?:number|null;
}
export interface SkyInput401 {
  readonly spin:SkySpin401;
  readonly kind:'planet'|'moon';
  readonly orbitalPeriodHours:number|null;
  readonly latitudeDegrees:number;
  readonly longitudeDegrees:number;
  readonly altitudeMeters:number|null;
  readonly radiusMeters:number|null;
  readonly instantDays:number;
  readonly referenceId:string|null;
  readonly sources:readonly SkySource401[];
  /** False if the caller cannot certify that all relevant sources are represented. */
  readonly completeSources:boolean;
}
export type SkyCycleKind401='PERIODIC'|'MEAN'|'STATIONARY'|'COMPLEX'|'UNRESOLVED';
export type SkyLightState401='DAY'|'NIGHT'|'SUNRISE'|'SUNSET'|'CULMINATION'|'TANGENT'|'UNRESOLVED';
export type SkyCoverage401='CONTINUOUS_LIGHT'|'CONTINUOUS_DARK'|'CROSSING'|'TANGENT'|'UNRESOLVED';
export interface SkyCycle401 {
  readonly kind:SkyCycleKind401;
  readonly hours:number|null;
  /** Positive means increasing hour angle in the chosen orbital reference. */
  readonly relativeTurnsPerHour:number|null;
  readonly resolution:SkyResolution401;
}
export interface SkyDaylight401 {
  readonly coverage:SkyCoverage401;
  readonly fraction:number|null;
  readonly lightHours:number|null;
  readonly darkHours:number|null;
  readonly resolution:SkyResolution401;
}
export interface SkySourceState401 {
  readonly id:string;
  readonly elevationDegrees:number;
  readonly declinationDegrees:number;
  readonly horizonDegrees:number;
  readonly state:SkyLightState401;
  readonly cycle:SkyCycle401;
  readonly daylight:SkyDaylight401;
  /** Fraction since lower culmination in a uniform cycle only; no clock-face conversion. */
  readonly cycleProgress01:number|null;
  readonly directTransmission01:number|null;
  readonly visualWeight01:number|null;
  readonly resolution:SkyResolution401;
}
const RAD=Math.PI/180, TAU=2*Math.PI, EPS=1e-10;
const clamp=(v:number,lo=-1,hi=1)=>Math.min(hi,Math.max(lo,v));
const wrap=(v:number)=>((v%TAU)+TAU)%TAU;
const finite=(v:number|null|undefined):v is number=>typeof v==='number'&&Number.isFinite(v);
const positive=(v:number|null|undefined):v is number=>finite(v)&&v>0;
const unit=(v:SkyVector401):SkyVector401|null=>{
  const n=Math.hypot(v.x,v.y,v.z);
  return Number.isFinite(n)&&n>0?{x:v.x/n,y:v.y/n,z:v.z/n}:null;
};
const unresolvedCycle=(kind:SkyCycleKind401='UNRESOLVED'):SkyCycle401=>({kind,hours:null,relativeTurnsPerHour:null,resolution:'UNRESOLVED'});
const unresolvedDaylight=():SkyDaylight401=>({coverage:'UNRESOLVED',fraction:null,lightHours:null,darkHours:null,resolution:'UNRESOLVED'});

/** Reuse phase 19.3 mean beat period. Do not equate synchronous lunar spin
 * with synchronous stellar illumination. A complex orbit is not a clock. */
export function skySolarCycle401(spin:SkySpin401,source:Pick<SkySource401,'stellarOrbitHours'|'uniformCycle'|'meanCycle'>):SkyCycle401 {
  const r=spin.rotationPeriodHours,o=source.stellarOrbitHours;
  if(!positive(r)||!positive(o)||spin.isRetrograde===null)return unresolvedCycle();
  if(!source.uniformCycle&&!source.meanCycle)return unresolvedCycle('COMPLEX');
  const rate=(spin.isRetrograde?-1:1)/r-1/o;
  if(!Number.isFinite(rate))return unresolvedCycle();
  const hours=apparentSolarDayHours(r,o,spin.isRetrograde);
  if(hours===null){
    // Near-resonant is not proof of permanent illumination. Only an exact
    // uniform 1:1 model supports the stationary result.
    return source.uniformCycle&&rate===0?{kind:'STATIONARY',hours:null,relativeTurnsPerHour:0,resolution:'CALCULATED'}:unresolvedCycle('COMPLEX');
  }
  if(!positive(hours))return unresolvedCycle();
  return {kind:source.uniformCycle?'PERIODIC':'MEAN',hours,relativeTurnsPerHour:rate,resolution:source.uniformCycle?'CALCULATED':'ESTIMATED'};
}

/** Geometric depression of a spherical horizon; no atmospheric refraction. */
export function skyHorizon401(radiusMeters:number|null,altitudeMeters:number|null):number {
  return positive(radiusMeters)&&finite(altitudeMeters)&&altitudeMeters>=0
    ?-Math.acos(clamp(radiusMeters/(radiusMeters+altitudeMeters)))/RAD:0;
}

/** Fraction above a fixed geometric horizon with fixed declination. This is
 * a local seasonal estimate, NOT a claim of permanent illumination. */
export function skyDaylight401(latitude:number,declination:number,horizon:number,cycle:SkyCycle401):SkyDaylight401 {
  if(![latitude,declination,horizon].every(Number.isFinite)||Math.abs(latitude)>90||Math.abs(declination)>90||horizon < -90||horizon>90||!positive(cycle.hours))return unresolvedDaylight();
  const a=Math.sin(latitude*RAD)*Math.sin(declination*RAD)-Math.sin(horizon*RAD);
  const b=Math.cos(latitude*RAD)*Math.cos(declination*RAD);
  let fraction:number,coverage:SkyCoverage401;
  if(Math.abs(b)<=EPS){
    if(Math.abs(a)<=EPS)return {...unresolvedDaylight(),coverage:'TANGENT'};
    fraction=a>0?1:0;coverage=a>0?'CONTINUOUS_LIGHT':'CONTINUOUS_DARK';
  }else if(a-b>EPS){fraction=1;coverage='CONTINUOUS_LIGHT';}
  else if(a+b< -EPS){fraction=0;coverage='CONTINUOUS_DARK';}
  else if(Math.abs(a-b)<=EPS){fraction=1;coverage='TANGENT';}
  else if(Math.abs(a+b)<=EPS){fraction=0;coverage='TANGENT';}
  else{fraction=Math.acos(clamp(-a/b))/Math.PI;coverage='CROSSING';}
  const lightHours=cycle.hours*fraction;
  return {coverage,fraction,lightHours,darkHours:cycle.hours-lightHours,resolution:'ESTIMATED'};
}

export function skyModel401(input:SkyInput401) {
  const {spin}=input;
  const validObserver=Number.isFinite(input.latitudeDegrees)&&Math.abs(input.latitudeDegrees)<=90&&Number.isFinite(input.longitudeDegrees)&&Number.isFinite(input.instantDays);
  const latitude=input.latitudeDegrees*RAD,longitude=wrap(input.longitudeDegrees*RAD);
  const normal={x:-Math.cos(latitude)*Math.cos(longitude),y:Math.sin(latitude),z:Math.cos(latitude)*Math.sin(longitude)};
  const horizon=skyHorizon401(input.radiusMeters,input.altitudeMeters);
  const sources:SkySourceState401[]=[];
  const seen=new Set<string>();
  if(validObserver)for(const source of input.sources){
    const direction=source.luminous&&source.id&&!seen.has(source.id)?unit(source.direction):null;
    if(!direction)continue;seen.add(source.id);
    const elevation=Math.asin(clamp(normal.x*direction.x+normal.y*direction.y+normal.z*direction.z))/RAD;
    const declination=Math.asin(clamp(direction.y))/RAD;
    const cycle=skySolarCycle401(spin,source);
    const daylight:SkyDaylight401=cycle.kind==='STATIONARY'&&source.resolution==='CALCULATED'?{
      ...unresolvedDaylight(),coverage:Math.abs(elevation-horizon)<=1e-6?'TANGENT':elevation>horizon?'CONTINUOUS_LIGHT':'CONTINUOUS_DARK',resolution:'CALCULATED'
    }:finite(spin.axialTiltDegrees)?skyDaylight401(input.latitudeDegrees,declination,horizon,cycle):unresolvedDaylight();
    const sourceLongitude=Math.atan2(direction.z,-direction.x);
    const hourAngle=wrap(longitude-sourceLongitude);
    const relative=cycle.relativeTurnsPerHour;
    // Use the physical derivative only with a genuinely uniform, resolved
    // reference, not the current reconstructed field of presentation.
    const uniform=cycle.kind==='PERIODIC'&&source.resolution==='CALCULATED'&&Math.abs(input.latitudeDegrees)<90&&Math.abs(declination)<90&&relative!==null;
    // In body-fixed coordinates the tilted north axis already accounts for
    // retrograde obliquity. Convert the orbital-normal signed beat once.
    const localRate=relative===null?0:relative*(spin.isRetrograde?-1:1);
    const signed=uniform?Math.sin(hourAngle)*localRate:0;
    const state:SkyLightState401=Math.abs(elevation-horizon)<=1e-6
      ?uniform&&Math.abs(signed)>EPS?(signed<0?'SUNRISE':'SUNSET'):'TANGENT'
      :elevation>horizon?(uniform&&Math.abs(Math.sin(hourAngle))<EPS&&Math.cos(hourAngle)>0?'CULMINATION':'DAY'):'NIGHT';
    sources.push({id:source.id,elevationDegrees:elevation,declinationDegrees:declination,horizonDegrees:horizon,state,cycle,daylight,
      cycleProgress01:uniform?wrap((hourAngle+Math.PI)*Math.sign(localRate))/TAU:null,
      directTransmission01:finite(source.directTransmission01)?clamp(source.directTransmission01,0,1):null,
      visualWeight01:finite(source.visualWeight01)?clamp(source.visualWeight01,0,1):null,resolution:source.resolution});
  }
  const reference=sources.find(s=>s.id===input.referenceId)??null;
  const direct=sources.filter(s=>s.directTransmission01!==null&&s.visualWeight01!==null);
  const dominant=direct.length?direct.reduce((a,b)=>(b.directTransmission01!*b.visualWeight01!)>(a.directTransmission01!*a.visualWeight01!)?b:a):null;
  const complete=input.completeSources&&input.sources.every(source=>!source.luminous||!!source.id&&!!unit(source.direction)&&seen.has(source.id));
  const state:SkyLightState401=sources.some(s=>s.state==='DAY'||s.state==='CULMINATION')?'DAY':sources.length===1&&complete?sources[0]!.state:sources.some(s=>s.state==='SUNRISE'||s.state==='SUNSET'||s.state==='TANGENT')?'TANGENT':sources.length&&complete?'NIGHT':'UNRESOLVED';
  return {instantDays:finite(input.instantDays)?input.instantDays:null,rotationHours:positive(spin.rotationPeriodHours)?spin.rotationPeriodHours:null,
    orbitalHours:positive(input.orbitalPeriodHours)?input.orbitalPeriodHours:null,
    axialTiltDegrees:finite(spin.axialTiltDegrees)&&spin.axialTiltDegrees>=0&&spin.axialTiltDegrees<=180?spin.axialTiltDegrees:null,
    retrograde:spin.isRetrograde,synchronized:spin.isSynchronized,kind:input.kind,reference,sources,dominantVisualId:dominant&&dominant.directTransmission01!*dominant.visualWeight01!>0?dominant.id:null,
    state,globalDaylight:complete&&sources.length===1?sources[0]!.daylight:unresolvedDaylight(),
    resolution:!sources.length?'UNRESOLVED':sources.some(s=>s.resolution==='RECONSTRUCTED')?'RECONSTRUCTED':'CALCULATED'} as const;
}

