/** HF4h-R2: wet portions of the existing road arcs, not a new road network.
 * Same equirectangular frame and signed water classification as AQUA.1. */
import {aqua1AtlasSampler,type Aqua1Mask} from './colsurf-aqua1-field';
import {urbanAngleHF5,urbanArcHF5,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';

export interface OrbitalRoadWaterHF4hR2 {
 readonly shore:(direction:UrbanDirectionHF5)=>number;
 readonly maxStepRadians:number;
}
export function orbitalRoadWaterHF4hR2(atlas:Aqua1Mask,flipY:boolean):OrbitalRoadWaterHF4hR2|null{
 const sample=aqua1AtlasSampler(atlas);if(!sample)return null;
 return {maxStepRadians:Math.min(.008,Math.PI/(atlas.height*3)),shore:([x,y,z])=>{
  const u=((Math.atan2(z,-x)/(Math.PI*2)%1)+1)%1;
  const v=.5+Math.asin(Math.max(-1,Math.min(1,y/Math.max(1e-20,Math.hypot(x,y,z)))))/Math.PI;
  return sample(u,flipY?1-v:v);
 }};
}
export function orbitalWetRoadIntervalsHF4hR2(a:UrbanDirectionHF5,b:UrbanDirectionHF5,water:OrbitalRoadWaterHF4hR2):readonly (readonly [number,number])[]{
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
