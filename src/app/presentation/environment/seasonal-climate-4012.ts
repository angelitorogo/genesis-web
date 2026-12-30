/** 40.12: a deterministic presentation-only climate anomaly. No clock integration,
 * no weather, no persistence. The source orbit/axis is the reconstruction of 40.6. */
import {skyOrbit406,skySeasonAxis406,skyDeclination406} from '../../simulation/astronomy/sky-season-406';
import type {SystemOrbitalMotionDefinition} from '../../simulation/orbital/system-orbital-motion-engine';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
import {skyReference401} from '../scientific-body-preview/sky-panel-401';
import type {EnvironmentFacts396,RegionalSample396} from './regional-environment-396';
export const clamp4012=(n:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,n));
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const smooth=(a:number,b:number,x:number)=>{const t=clamp4012((x-a)/(b-a));return t*t*(3-2*t);};
export interface SeasonState4012 {readonly day:number;readonly axial:number;readonly orbital:number;readonly amplitudeK:number;readonly progress01:number}
export function seasonAmplitude4012(f:EnvironmentFacts396):number|null{
 return f.rotation==='FREE'&&finite(f.seasonalK)&&f.seasonalK>=0&&finite(f.tiltDegrees)&&f.tiltDegrees>=0&&f.tiltDegrees<=180&&finite(f.temperatureK)&&f.temperatureK>0?f.seasonalK:null;
}
export function seasonState4012(f:EnvironmentFacts396,motion:SystemOrbitalMotionDefinition|null,day:number,scale=1):SeasonState4012|null{
 const amplitude=seasonAmplitude4012(f);if(amplitude===null||!motion||!finite(day)||!finite(scale)||Math.abs(scale)<1e-10)return null;
 const now=skyOrbit406(motion,day);if(!now)return null;
 // A bounded, explicitly reconstructed thermal lag (not observed thermal inertia).
 const lag=f.pressureBasis==='MODELED'&&finite(f.pressurePa)? .08*f.pressurePa/(f.pressurePa+25000):0;
 const orbit=skyOrbit406(motion,day-now.periodDays*lag),axis=skySeasonAxis406(orbit,f.tiltDegrees);
 if(!orbit||!axis)return null;
 const direction={x:-Math.sign(scale)*orbit.radialDirection.x,y:-Math.sign(scale)*orbit.radialDirection.y,z:-Math.sign(scale)*orbit.radialDirection.z};
 const dec=skyDeclination406(axis,direction);if(dec===null)return null;
 const a=Math.abs(Math.sin(axis.tiltDegrees*Math.PI/180)),e=orbit.eccentricity;
 const o=clamp4012(2*e),sum=a+o;
 const mean=1/Math.sqrt(1-e*e),peri=1/(1-e)**2,apo=1/(1+e)**2;
 const current=(motion.semiMajorAxisAu/orbit.distanceAu)**2;
 const spread=Math.max(peri-mean,mean-apo);
 const orbital=spread>1e-10?clamp4012((current-mean)/spread,-1,1):0;
 return {day,amplitudeK:amplitude,axial:sum>1e-9?Math.sin(dec*Math.PI/180)/sum:0,orbital:sum>1e-9?orbital*o/sum:0,progress01:now.progress01};
}
/** Do not invent a simple stellar year in multi-star or unresolved systems. */
export function bodySeason4012(f:EnvironmentFacts396,snapshot:SystemSceneSnapshot|null,planetId:string,day:number):SeasonState4012|null{
 if(!snapshot||seasonAmplitude4012(f)===null)return null;
 const ref=skyReference401(snapshot,planetId);
 if(!ref.simple||ref.stars.length!==1)return null;
 const star=ref.stars[0];if(!star||!finite(star.sourceLuminositySolar)||star.sourceLuminositySolar<=0)return null;
 const body=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planetId);
 const orbit=snapshot.orbits.find(o=>o.id===body?.orbitId&&o.kind==='planetary');
 const motion=snapshot.motions.find(m=>m.id===orbit?.motionId);if(!motion||!body)return null;
 const scale=(body.motionContributions??[]).filter(p=>p.motionId===motion.id).reduce((a,p)=>a+p.scale,0)-(star.motionContributions??[]).filter(p=>p.motionId===motion.id).reduce((a,p)=>a+p.scale,0);
 return seasonState4012(f,motion,day,scale);
}
export function seasonFactor4012(s:SeasonState4012|null,latitude:number):number{
 return s&&finite(latitude)&&Math.abs(latitude)<=90?clamp4012(s.orbital+s.axial*Math.sin(latitude*Math.PI/180),-1,1):0;
}
export function seasonalDelta4012(s:SeasonState4012|null,latitude:number):number|null{return s&&finite(latitude)&&Math.abs(latitude)<=90?s.amplitudeK*seasonFactor4012(s,latitude):null;}
/** Estimated local thermal extrema over one physical orbit, including the
 * existing lag. Bounded sampling + local refinement; not a new climate model. */
export function seasonalExtrema4012(f:EnvironmentFacts396,snapshot:SystemSceneSnapshot|null,planetId:string,day:number,latitude:number){
 if(!snapshot||!finite(day)||!finite(latitude)||Math.abs(latitude)>90)return null;
 const body=[...snapshot.planets,...(snapshot.pulsarPlanetVisuals??[])].find(p=>p.id===planetId);
 const orbit=snapshot.orbits.find(o=>o.id===body?.orbitId&&o.kind==='planetary');
 const period=snapshot.motions.find(m=>m.id===orbit?.motionId)?.periodDays;
 if(!finite(period)||period<=0)return null;
 const step=period/128;
 const at=(d:number)=>{const delta=seasonalDelta4012(bodySeason4012(f,snapshot,planetId,d),latitude);return delta===null?null:{day:d,delta};};
 let cold=at(day),warm=cold;if(!cold||!warm)return null;
 for(let i=1;i<128;i++){const value=at(day+i*step);if(!value)return null;if(value.delta<cold.delta)cold=value;if(value.delta>warm.delta)warm=value;}
 const refine=(seed:NonNullable<ReturnType<typeof at>>,sign:number)=>{let best=seed,span=step;for(let i=0;i<8;i++){const left=at(best.day-span/2),right=at(best.day+span/2);if(left&&sign*left.delta>sign*best.delta)best=left;if(right&&sign*right.delta>sign*best.delta)best=right;span/=2;}return best;};
 cold=refine(cold,-1);warm=refine(warm,1);
 if(warm.delta-cold.delta<.01)return null;
 const future=(v:typeof cold)=>v.day<day?{...v,day:v.day+period}:v.day>=day+period?{...v,day:v.day-period}:v;
 return {cold:future(cold),warm:future(warm)};
}
/** Only identified existing photosynthetic vegetation. No terrestrial foliage
 * colour or species-level dormancy is asserted by this optical proxy. */
export function vegetationEligible4012(f:EnvironmentFacts396,s:RegionalSample396|null):boolean{
 return !!s?.biomes.length&&f.surfaceLife===true&&!!f.biology?.some(b=>b.group==='PLANTS_TREES'&&b.nutrition==='PHOTOSYNTHETIC');
}
export function vegetationActivity4012(f:EnvironmentFacts396,s:RegionalSample396|null,delta:number):number|null{
 if(!vegetationEligible4012(f,s)||!finite(s?.temperatureK)||!finite(delta))return null;
 // Relative activity, not an absolute biomass or survival estimate.
 return clamp4012(1-.55*smooth(0,20,-delta),.45,1);
}
/** Water-ice optical potential only: confirmed persistent surface water,
 * resolved local temperature and pressure, non-flowing classified water.
 * Conservative threshold, since salinity/heat transport are not resolved. */
export function waterIce4012(f:EnvironmentFacts396,s:RegionalSample396|null,delta:number):number|null{
 if(!s||!s.localTemperatureResolved||!finite(s.temperatureK)||!finite(delta)||f.persistentWater!==true||f.pressureBasis!=='MODELED'||!finite(f.pressurePa)||f.pressurePa<611.657)return null;
 if(s.waterKind!=='OCEAN'&&s.waterKind!=='LAKE')return null;
 if(!finite(s.existingIce01)||s.existingIce01>.5)return null;
 // A temporal skin only where cooling crosses the conservative freezing band.
 // Permanent ice and reference liquid geometry remain unchanged.
 const original=1-smooth(258,268,s.temperatureK);
 return clamp4012((1-smooth(258,268,s.temperatureK+delta))-original);
}
