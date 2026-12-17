/** 39.6-HF4. Static water-snow/frost suitability, not meteorology or a mass
 * balance. Nothing here changes elevations, hydrology, ice inventory or VIDA. */
import type {EnvironmentFacts396,RegionalGeography396} from './regional-environment-396';
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(a:number,b:number,x:number)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export interface SnowCoverHF4 {readonly snow01:number|null;readonly frost01:number|null;readonly existingIce01:number|null}
export function snowAtmosphereEligibleHF4(f:EnvironmentFacts396):boolean{
 return f.pressureBasis==='MODELED'&&finite(f.pressurePa)&&f.pressurePa>0&&finite(f.waterVapor01)&&f.waterVapor01>0&&finite(f.temperatureK)&&f.temperatureK>0;
}
export function snowCoverHF4(f:EnvironmentFacts396,g:RegionalGeography396,t:number|null,maxK:number|null,humidity:number|null,irr:number|null,geothermal:number|null,localResolved:boolean):SnowCoverHF4{
 const existingIce01=finite(g.ice01)?clamp(g.ice01):null;
 const result=(snow01:number|null,frost01:number|null)=>({snow01,frost01,existingIce01});
 // The existing ice map is authoritative, regardless of snow suitability.
 // No new snow/frost on water, unresolved terrain or an existing ice class.
 if(g.waterKind&&g.waterKind!=='LAND'||finite(g.liquid01)&&g.liquid01>.5||existingIce01!==null&&existingIce01>.5)return result(0,0);
 if(f.pressureBasis==='VACUUM'||f.pressurePa===0)return result(0,null);
 if(f.waterVapor01===0)return result(0,0);
 if(!snowAtmosphereEligibleHF4(f)||!localResolved||!finite(t)||t<=0||!finite(g.liquid01)||existingIce01===null||!finite(g.slope01))return result(null,null);
 if(t>=274)return result(0,0);
 const p=f.pressurePa!,partial=p*clamp(f.waterVapor01!);
 // The pressure gate is a conservative proxy for a collisional atmosphere
 // capable of precipitation, not a phase diagram or universal threshold.
 const column=smooth(100,3000,p);
 const cold=1-smooth(260,274,t);
 const persistence=finite(maxK)?1-.75*smooth(273.15,292,maxK):.85;
 const moisture=Math.max(smooth(.025,.25,humidity??0),smooth(5,250,partial));
 const dryness=1-.88*clamp(g.desert01??0);
 const retention=1-.85*smooth(.25,.88,g.slope01);
 const volcanic=1-smooth(.15,.65,Math.max(geothermal??0,g.volcanic01??0));
 const light=finite(irr)?1-.22*smooth(.4,1.5,irr):1;
 const exposed=(1-clamp(g.liquid01))*(1-existingIce01);
 const snow=clamp(column*cold*persistence*moisture*dryness*retention*volcanic*light*exposed);
 // Vapor deposition only when the modeled H2O partial pressure can exceed
 // the ice saturation pressure (Murphy-Koop expression; 110–273 K).
 // Very tenuous/unknown/vacuum columns never imply atmospheric snowfall.
 const saturation=t>=110&&t<273.15?Math.exp(9.550426-5723.265/t+3.53068*Math.log(t)-.00728332*t):null;
 const frost=saturation!==null&&partial>saturation?clamp(.32*(1-column)*cold*smooth(1,5,partial/Math.max(1e-12,saturation))*retention*volcanic*exposed):0;
 return result(snow,frost);
}
export function visibleSnowHF4(s:Pick<SnowCoverHF4,'snow01'|'frost01'>):number{
 return Math.max(s.snow01??0,s.frost01??0);
}
