/** GENESIS 40.14 — shared read-only astronomy contract. Presentation supplies
 * a confirmed snapshot and observer; derived state is never persisted. */
import {skyModel401,type SkyInput401} from './sky-model-401';
import {skyFrame402,skyHorizonDepression402} from './sky-geometry-402';
import {skyRelativeCoefficients4014} from './sky-ephemeris-4014';
import {skySeason406,type SkySeasonInput406} from './sky-season-406';
import {skyDirectBudget403,type SkyTransmission403} from './sky-stellar-403';
import type {SkyAtmosphereFrame404} from './sky-atmosphere-404';
import {atmosphericPhenomena4013,auroraProfile4013,type AtmospherePhenomena4013,type AuroraBody4013} from './sky-phenomena-4013';
const positive=(v:number|null|undefined):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>0;
interface SkyMotionContribution401 {readonly motionId:string;readonly scale:number;}
interface SkyReferenceBody401 {readonly id:string;readonly orbitId:string|null;readonly orbitalHomeStarIds?:readonly string[];readonly motionContributions:readonly SkyMotionContribution401[];}
interface SkyReferenceStar401 {readonly id:string;readonly title:string;readonly sourceLuminositySolar:number|null;readonly compactHostAccretionLuminositySolar?:number|null;readonly motionContributions:readonly SkyMotionContribution401[];}
export interface SkyReferenceSnapshot401 {
  readonly planets:readonly SkyReferenceBody401[];
  readonly pulsarPlanetVisuals?:readonly SkyReferenceBody401[];
  readonly stars:readonly SkyReferenceStar401[];
  readonly orbits:readonly {readonly id:string;readonly kind:string;readonly motionId:string|null}[];
  readonly motions:readonly {readonly id:string;readonly periodDays:number;readonly eccentricity:number;readonly inclinationDegrees:number}[];
}
/** Only consume the existing confirmed scene snapshot. No new discovery,
 * no generation, no parsing technical IDs for user-facing names. */
export function skyReference401(snapshot:SkyReferenceSnapshot401|null,planetId:string|null) {
  const planet=planetId?[...(snapshot?.planets??[]),...(snapshot?.pulsarPlanetVisuals??[])].find(p=>p.id===planetId):undefined;
  const orbit=planet?snapshot?.orbits?.find(o=>o.id===planet.orbitId&&o.kind==='planetary'):undefined;
  const motion=orbit?.motionId?snapshot?.motions?.find(m=>m.id===orbit.motionId):undefined;
  const period=positive(motion?.periodDays)?motion!.periodDays*24:null;
  const stars=snapshot?.stars??[];
  const home=planet?.orbitalHomeStarIds??[];
  const reference=home.length===1?stars.find(s=>s.id===home[0]):stars.length===1?stars[0]:undefined;
  // The host and planet share barycentric anchor motions in an S-type orbit.
  // Cancel them before deciding whether the relative orbit is a single
  // Keplerian motion. Never assign the circumbinary period to either star.
  const coefficients=planet&&reference?skyRelativeCoefficients4014(planet.motionContributions??[],reference.motionContributions??[]):new Map<string,number>();
  const relative=[...coefficients].filter(([,scale])=>Math.abs(scale)>1e-10);
  const simple=!!reference&&!!planet&&positive(period)&&!!motion&&[...coefficients.values()].every(Number.isFinite)&&relative.length===1&&relative[0]![0]===motion.id&&Number.isFinite(relative[0]![1]);
  return {period,referenceId:reference?.id??null,simple,stars,relativeScale:simple?relative[0]![1]:null};
}

/** Aggregate of the existing local physical model, with the observer reference
 * and explicit uncertainty. Do not equate reconstructed directions with observed data. */
export interface SkyChannelsInput4014 {
 readonly season?:SkySeasonInput406;
 readonly direct?:readonly SkyTransmission403[];
 readonly atmosphere?:SkyAtmosphereFrame404;
}
export function skyModel4014(input:SkyInput401,channels:SkyChannelsInput4014={}){
 const local=skyModel401(input);
 const frame=skyFrame402(input.latitudeDegrees,input.longitudeDegrees);
 const horizonRadians=frame?skyHorizonDepression402(input.radiusMeters,input.altitudeMeters):null;
 const season=channels.season;
 const compatible=season&&season.day===input.instantDays&&season.kind===input.kind&&season.latitude===input.latitudeDegrees&&season.longitude===input.longitudeDegrees&&(season.referenceId===input.referenceId||season.referenceId===null&&!season.simple);
 // A visual transmission budget is not a physical irradiance. No sum of the two.
 const derived={season:compatible?skySeason406(season):null,directVisual:channels.direct?skyDirectBudget403(channels.direct):null,atmosphere:channels.atmosphere??null};
 return {...local,derived,observer:{frame,horizonRadians,reference:horizonRadians===null?'TANGENT_REFERENCE':'SPHERICAL_ESTIMATE',resolution:horizonRadians===null?'UNRESOLVED':'ESTIMATED'} as const};
}

/** Optical channel of SkyModel: preserve 40.13's two distinct columns. The
 * column at the eye controls halo/airglow; the reference atmospheric column
 * controls the emitting auroral layers. Neither channel is irradiance.
 * Keep magnetic orientation and shader coordinates in the per-view adapter. */
export function skyOpticalChannels4014(input:AtmospherePhenomena4013,referenceColumn:number|null|undefined,body:AuroraBody4013|null|undefined,auroraEnabled:boolean){
 const enriched={...input,hydrogen:body?.hydrogen??input.hydrogen??0};
 const state=atmosphericPhenomena4013(enriched);
 const auroraInput={...enriched,column:referenceColumn??input.column};
 const profile=auroraEnabled?auroraProfile4013(auroraInput,body):null;
 return {state,auroraInput,profile,resolution:'ESTIMATED' as const,galaxyResolution:'RECONSTRUCTED' as const};
}
