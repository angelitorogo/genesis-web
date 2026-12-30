import {visibleSnowHF4} from './environment-snow-hf4-396';
import type {EnvironmentWorld396} from './environment-world-396';
import {surfaceCoordinateFromDirection39} from '../surface-scene/surface-coordinates-39';
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
/** A small, synchronous, body-fixed field for the actual patch. No dependency
 * on the asynchronous orbital raster, no new terrain or climate source. */
export function localSnowFieldHF5(world:Pick<EnvironmentWorld396,'sample'>,radius:number,direction:(x:number,z:number)=>readonly [number,number,number],segments=32){
 if(!Number.isFinite(radius)||radius<=0||!Number.isInteger(segments)||segments<2||segments>64)return ()=>0;
 const n=segments+1,values=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const c=surfaceCoordinateFromDirection39(...direction((2*i/segments-1)*radius,(2*j/segments-1)*radius));
  const s=c?world.sample(c.latitude,c.longitude):null;
  values[j*n+i]=s?visibleSnowHF4({snow01:s.snow01??null,frost01:s.frost01??null}):0;
 }
 return (x:number,z:number)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z))return 0;
  const u=clamp(.5+.5*x/radius)*segments,v=clamp(.5+.5*z/radius)*segments;
  const i=Math.floor(u),j=Math.floor(v),i1=Math.min(i+1,segments),j1=Math.min(j+1,segments),fx=u-i,fy=v-j;
  const at=(a:number,b:number)=>values[b*n+a]??0;
  return clamp((at(i,j)*(1-fx)+at(i1,j)*fx)*(1-fy)+(at(i,j1)*(1-fx)+at(i1,j1)*fx)*fy);
 };
}

// HF6: fixed spherical lattice (identical to the orbital climate field).
// Lazy cells are cached only for the lifetime of their world object. The
// rendered vertex supplies existing canonical elevation/slope to refine the
// coarse climate, never a camera-dependent position or an extra terrain field.
import {snowClimateHF6,snowSurfaceOpacityHF6,snowReliefOpacityHF6,type SnowClimateHF6,type SnowLocalReliefHF6} from './environment-snow-morphology-hf6-396';
import {lapseRate396} from './regional-environment-396';
import {SNOW_WIDTH_HF4,SNOW_HEIGHT_HF4} from './environment-snow-raster-hf4-396';
import type {SnowCoverHF4} from './environment-snow-hf4-396';
type SnowWorldHF6=Pick<EnvironmentWorld396,'sample'>&Partial<Pick<EnvironmentWorld396,'facts'>>;
type SnowNodeHF6={opacity:number;climate:SnowClimateHF6|null};
const worldCellsHF6=new WeakMap<SnowWorldHF6,Map<number,SnowNodeHF6>>();
const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
export function snowMorphologyAtUVHF6(world:SnowWorldHF6,project:(s:SnowCoverHF4)=>number=snowSurfaceOpacityHF6){
 const w=SNOW_WIDTH_HF4,h=SNOW_HEIGHT_HF4;
 let cells=project===snowSurfaceOpacityHF6?worldCellsHF6.get(world):undefined;if(!cells){cells=new Map();if(project===snowSurfaceOpacityHF6)worldCellsHF6.set(world,cells);}
 const cache=cells,facts=world.facts,lapse=facts?lapseRate396(facts):null;
 const at=(i:number,j:number):SnowNodeHF6=>{
  const x=((i%w)+w)%w,y=Math.max(0,Math.min(h-1,j)),id=y*w+x;
  const previous=cache.get(id);if(previous)return previous;
  const s=world.sample(-90+(y+.5)*180/h,(x+.5)*360/w);
  const node={opacity:s?project({snow01:s.snow01??null,frost01:s.frost01??null,existingIce01:s.existingIce01??null}):0,climate:snowClimateHF6(s)};
  cache.set(id,node);return node;
 };
 let southMean:number|undefined,northMean:number|undefined;
 const poleMean=(north:boolean)=>{
  let mean=north?northMean:southMean;if(mean!==undefined)return mean;
  let sum=0;for(let i=0;i<w;i++)sum+=at(i,north?h-1:0).opacity;
  mean=sum/w;if(north)northMean=mean;else southMean=mean;return mean;
 };
 return (u:number,v:number,relief?:SnowLocalReliefHF6,detailWeight=1)=>{
  if(!Number.isFinite(u)||!Number.isFinite(v))return 0;
  v=clamp(v);const x=((u%1+1)%1)*w-.5,y=v*h-.5,i=Math.floor(x),j=Math.floor(y),fx=x-i,fy=y-j;
  const a=at(i,j),b=at(i+1,j),c=at(i,j+1),d=at(i+1,j+1);
  const bilinear=(a:number,b:number,c:number,d:number)=>lerp(lerp(a,b,fx),lerp(c,d,fx),fy);
  const raw=clamp(bilinear(a.opacity,b.opacity,c.opacity,d.opacity)),polar=clamp(Math.min(v,1-v)*h*2);
  const fallback=polar<1?lerp(poleMean(v>=.5),raw,polar):raw;
  if(!facts||!relief||detailWeight<=0)return fallback;
  const ca=a.climate,cb=b.climate,cc=c.climate,cd=d.climate;
  if(!ca||!cb||!cc||!cd||ca.reference!==cb.reference||ca.reference!==cc.reference||ca.reference!==cd.reference)return fallback;
  const blend=(key:'maximumK'|'humidity01'|'irradiationEarth')=>{
   const aa=ca[key],bb=cb[key],ccv=cc[key],dd=cd[key];
   return aa===null||bb===null||ccv===null||dd===null?null:bilinear(aa,bb,ccv,dd);
  };
  const elevationMeters=bilinear(ca.elevationMeters,cb.elevationMeters,cc.elevationMeters,cd.elevationMeters);
  const temperatureK=bilinear(ca.temperatureK,cb.temperatureK,cc.temperatureK,cd.temperatureK);
  const refined=snowReliefOpacityHF6(facts,{elevationMeters,reference:ca.reference,temperatureK,maximumK:blend('maximumK'),humidity01:blend('humidity01'),irradiationEarth:blend('irradiationEarth')},relief,lapse,project);
  return refined===null?fallback:lerp(fallback,refined,polar*clamp(detailWeight));
 };
}
