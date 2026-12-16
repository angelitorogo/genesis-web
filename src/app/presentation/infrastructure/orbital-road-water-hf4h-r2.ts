import {riverDirectionChannel395,type RiverNetwork395} from './surface-rivers-39-5';
/** HF4h-R2: wet portions of the existing road arcs, not a new road network.
 * Same equirectangular frame and signed water classification as AQUA.1. */
import {aqua1AtlasSampler,type Aqua1Mask} from './colsurf-aqua1-field';
import {urbanAngleHF5,urbanArcHF5,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';

export interface OrbitalRoadWaterHF4hR2 {
 readonly shore:(direction:UrbanDirectionHF5)=>number;
 readonly maxStepRadians:number;
 /** Independent river sampler: preserve the old basin interval sampling exactly. */
 readonly components395?:readonly OrbitalRoadWaterHF4hR2[];
}
export function orbitalRoadWaterHF4hR2(atlas:Aqua1Mask,flipY:boolean):OrbitalRoadWaterHF4hR2|null{
 const sample=aqua1AtlasSampler(atlas);if(!sample)return null;
 return {maxStepRadians:Math.min(.008,Math.PI/(atlas.height*3)),shore:([x,y,z])=>{
  const u=((Math.atan2(z,-x)/(Math.PI*2)%1)+1)%1;
  const v=.5+Math.asin(Math.max(-1,Math.min(1,y/Math.max(1e-20,Math.hypot(x,y,z)))))/Math.PI;
  return sample(u,flipY?1-v:v);
 }};
}
export function orbitalRoadRiverWater395(basins:OrbitalRoadWaterHF4hR2|null,rivers:RiverNetwork395|null|undefined,flipY:boolean):OrbitalRoadWaterHF4hR2|null{
 if(!rivers)return basins;
 const stream:OrbitalRoadWaterHF4hR2={maxStepRadians:Math.PI/rivers.height*.025,shore:d=>riverDirectionChannel395(rivers,...d,flipY)};
 if(!basins)return stream;
 return {maxStepRadians:basins.maxStepRadians,shore:d=>Math.max(basins.shore(d),stream.shore(d)),components395:[basins,stream]};
}
export function orbitalWetRoadIntervalsHF4hR2(a:UrbanDirectionHF5,b:UrbanDirectionHF5,water:OrbitalRoadWaterHF4hR2):readonly (readonly [number,number])[]{
 if(water.components395){
  const spans=water.components395.flatMap(component=>orbitalWetRoadIntervalsHF4hR2(a,b,component)).sort((x,y)=>x[0]-y[0]);
  const merged:[number,number][]=[];
  for(const [lo,hi] of spans){const previous=merged[merged.length-1];if(previous&&lo<=previous[1])previous[1]=Math.max(hi,previous[1]);else merged.push([lo,hi]);}
  return merged;
 }
 const angle=urbanAngleHF5(a,b);if(angle<1e-8||!(water.maxStepRadians>0))return [];
 const steps=Math.max(2,Math.ceil(angle/water.maxStepRadians));
 const wet=(t:number)=>water.shore(urbanArcHF5(a,b,t))>0;
 const result:[number,number][]=[];let previous=wet(0),start=previous?0:-1;
 for(let i=1;i<=steps;i++){
  const t=i/steps,next=wet(t);
  if(next!==previous){
   let lo=(i-1)/steps,hi=t;
   for(let j=0;j<12;j++){const mid=(lo+hi)/2;if(wet(mid)===previous)lo=mid;else hi=mid;}
   const crossing=(lo+hi)/2;
   if(next)start=crossing;else if(start>=0){result.push([start,crossing]);start=-1;}
  }
  previous=next;
 }
 if(start>=0)result.push([start,1]);
 return result;
}
