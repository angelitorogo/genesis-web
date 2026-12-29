/** GENESIS 40.8 — presentation-only artificial illumination budget.
 * Absolute surviving stellar contributions, not a renormalized set of visible
 * stars. No geometry, light objects, catalogue state or natural shading here.
 */
export const unitArtificial408=(v:number):number=>Number.isFinite(v)?Math.max(0,Math.min(1,v)):0;
export interface ArtificialStellarSource408 {
 readonly x:number;readonly y:number;readonly z:number;
 readonly weight01?:number;readonly physicallyResolved?:boolean;
 readonly transmission01?:number;readonly directTransmissionHF14?:number;
 readonly horizonTransmissionHF16?:number;readonly atmosphereDirect404?:number;
}
/** Use the already resolved conditional direct transmission once. A missing
 * atmosphere/horizon is neutral. Site horizon is only used for site emitters,
 * never for geographically distributed orbital lights. */
export function artificialRemainingWeight408(source:ArtificialStellarSource408,siteHorizon=false):number{
 const weight=source.weight01??1;
 if(source.physicallyResolved===false||!Number.isFinite(weight)||weight<=0)return 0;
 const transmission=!siteHorizon&&source.horizonTransmissionHF16!==undefined
   ?source.transmission01??source.directTransmissionHF14??1
   :source.directTransmissionHF14??source.transmission01??1;
 return weight*unitArtificial408(transmission)*
   unitArtificial408(source.atmosphereDirect404??1)*
   (siteHorizon?unitArtificial408(source.horizonTransmissionHF16??1):1);
}
const ROAD_BIAS_408=.03,ROAD_WIDTH_408=.18;
export function artificialRoadIncidence408(cosine:number):number{
 return unitArtificial408((cosine+ROAD_BIAS_408)/ROAD_WIDTH_408);
}
export function artificialColonialIncidence408(cosine:number):number{
 const t=unitArtificial408((cosine+.025)/.05);return t*t*(3-2*t);
}
/** Keep the approved HF4g and 39.4 response and its day/night endpoints. */
export function artificialNight408(exposure:number):number{
 const day=unitArtificial408(exposure);return 1-day*day*(3-2*day);
}
export function artificialRegionalExposure408(x:number,y:number,z:number,sources:readonly ArtificialStellarSource408[]):number{
 let exposure=0;
 for(const source of sources){
  const n=Math.hypot(source.x,source.y,source.z);
  if(!Number.isFinite(n)||n<=0)continue;
  exposure+=artificialRoadIncidence408((x*source.x+y*source.y+z*source.z)/n)*artificialRemainingWeight408(source);
 }
 return unitArtificial408(exposure);
}
/** Original budget (never the post-eclipse sum); legacy weights >1 are
 * normalized by their uneclipsed reference for colonial status indicators. */
export function artificialColonialExposure408(remaining:number,referenceBudget=1):number{
 return unitArtificial408(remaining/Math.max(1,Number.isFinite(referenceBudget)?referenceBudget:1));
}
/** Same expressions used by the GPU road/facade path; no dynamic buffer. */
export const ARTIFICIAL_ROAD_INCIDENCE_GLSL_408=`clamp((dot(radial,uHF4gDirections[i])/n+${ROAD_BIAS_408})/${ROAD_WIDTH_408},0.0,1.0)`;
export const ARTIFICIAL_NIGHT_GLSL_408='1.0-day*day*(3.0-2.0*day)';
