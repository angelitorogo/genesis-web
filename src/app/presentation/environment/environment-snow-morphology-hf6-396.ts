import {snowCoverHF4,type SnowCoverHF4} from './environment-snow-hf4-396';
import type {EnvironmentFacts396,RegionalGeography396,RegionalSample396} from './regional-environment-396';
const unit=(x:number)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;
const smooth=(a:number,b:number,x:number)=>{const t=unit((x-a)/(b-a));return t*t*(3-2*t);};
/** Optical reconstruction, NOT a change to the potential coverage reported
 * by the climate model. A connected cold region is white rather than a
 * periodic collection of white dots. Frost remains a subtle separate tint. */
export function snowSurfaceOpacityHF6(s:Pick<SnowCoverHF4,'snow01'|'frost01'>):number{
 const snow=unit(s.snow01??0),frost=unit(s.frost01??0);
 return Math.max(smooth(.055,.60,snow),.48*frost);
}
export interface SnowLocalReliefHF6 {
 readonly rawElevationMeters:number; readonly shore:number|null;
 readonly slope01:number;readonly ice01:number;readonly desert01:number;readonly volcanic01:number;
}
/** Interpolated regional climatology, not local visual camera altitude. */
export interface SnowClimateHF6 {
 readonly elevationMeters:number;readonly reference:'SEA'|'BODY';
 readonly temperatureK:number;readonly maximumK:number|null;
 readonly humidity01:number|null;readonly irradiationEarth:number|null;
}
export function snowClimateHF6(s:RegionalSample396|null):SnowClimateHF6|null{
 if(!s||s.waterKind!=='LAND'||(s.elevationReference!=='SEA'&&s.elevationReference!=='BODY')||!s.localTemperatureResolved||s.elevationMeters===null||s.temperatureK===null||!Number.isFinite(s.elevationMeters)||!Number.isFinite(s.temperatureK))return null;
 return {elevationMeters:s.elevationMeters,reference:s.elevationReference,temperatureK:s.temperatureK,maximumK:s.maximumK,humidity01:s.humidity01,irradiationEarth:s.irradiationEarth};
}
/** Same HF3 coastal attenuation and HF4 physical gates, with actual canonical
 * local elevation and slope. No synthetic noise, new geography or height.
 * Unknown or incompatible data never become new snow. */
export function snowReliefOpacityHF6(f:EnvironmentFacts396,c:SnowClimateHF6,relief:SnowLocalReliefHF6,lapse:number|null,project:(s:SnowCoverHF4)=>number=snowSurfaceOpacityHF6):number|null{
 if(!Number.isFinite(relief.rawElevationMeters)||!Number.isFinite(relief.slope01)||!Number.isFinite(relief.ice01)||!Number.isFinite(relief.desert01)||!Number.isFinite(relief.volcanic01))return null;
 if(relief.shore!==null&&relief.shore>=0)return 0;
 if(c.reference==='SEA'&&(relief.shore===null||!Number.isFinite(relief.shore)))return null;
 const elevation=c.reference==='SEA'?Math.max(0,relief.rawElevationMeters)*unit(-relief.shore!*.9):relief.rawElevationMeters;
 const change=lapse!==null&&Number.isFinite(lapse)?lapse*(elevation-c.elevationMeters):0;
 const temperature=Math.max(1,c.temperatureK-change),maxK=c.maximumK===null?null:Math.max(1,c.maximumK-change);
 const geo:RegionalGeography396={elevationMeters:elevation,elevationReference:c.reference,waterKind:'LAND',slope01:relief.slope01,ice01:relief.ice01,desert01:relief.desert01,volcanic01:relief.volcanic01,liquid01:0,crater01:null,vegetation01:null,coast01:null,inlandWater01:null,river01:null};
 const geothermal=unit(relief.volcanic01)*(.5+.5*unit(f.tidalHeating01??0));
 return project(snowCoverHF4(f,geo,temperature,maxK,c.humidity01,c.irradiationEarth,geothermal,true));
}
