import type {EnvironmentWorld396} from './environment-world-396';
import type {SnowCoverHF4} from './environment-snow-hf4-396';
import {snowSurfaceOpacityHF6,type SnowLocalReliefHF6} from './environment-snow-morphology-hf6-396';
import {snowMorphologyAtUVHF6} from './environment-snow-local-hf5-396';
import {clamp4012,seasonAmplitude4012} from './seasonal-climate-4012';
/** The static HF6 reconstruction is unchanged. For the reversible difference,
 * use at least the estimated snow fraction as optical weight: HF6's threshold
 * otherwise makes small but resolved seasonal changes nearly invisible. */
export function seasonalSnowOptical4012(s:SnowCoverHF4):number{
 return Math.max(snowSurfaceOpacityHF6(s),clamp4012(s.snow01??0));
}
export function seasonalLocalSnow4012(world:EnvironmentWorld396){
 const amp=seasonAmplitude4012(world.facts);if(amp===null||amp<=0)return null;
 const sampleAt=(delta:number)=>({facts:world.facts,sample:(lat:number,lon:number)=>world.sampleSeasonal4012(lat,lon,[delta])[0]??null});
 const reference=snowMorphologyAtUVHF6(sampleAt(0),seasonalSnowOptical4012);
 const cold=snowMorphologyAtUVHF6(sampleAt(-amp),seasonalSnowOptical4012);
 const warm=snowMorphologyAtUVHF6(sampleAt(amp),seasonalSnowOptical4012);
 return (u:number,v:number,relief?:SnowLocalReliefHF6,weight=1):readonly [number,number]=>{
  const base=reference(u,v,relief,weight);
  return [clamp4012(cold(u,v,relief,weight)-base),clamp4012(base-warm(u,v,relief,weight))];
 };
}
