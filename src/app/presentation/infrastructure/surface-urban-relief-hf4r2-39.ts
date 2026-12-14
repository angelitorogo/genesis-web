/** HF4R2 · body-fixed relief suppression derived exclusively from the existing
 * orbital urban plan. No new cities, road endpoints, science or persistence. */
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightDirection39} from './surface-settlement-catalog-39';
import {buildUrbanNetworkHF5,urbanArcHF5,urbanAngleHF5,type UrbanDirectionHF5,type UrbanRoadNetworkHF5} from './surface-urban-network-hf5-39';
import {urbanEffectiveMainRoadsHF6e} from './surface-urban-micro-hf6e-39';
export interface UrbanReliefAnchorHF4R2 {readonly direction:readonly [number,number,number];readonly inner:number;readonly outer:number}
const CELL=.025;
const key=(x:number,y:number,z:number)=>`${x}/${y}/${z}`;
export function buildUrbanReliefHF4R2(plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,native:readonly UrbanReliefAnchorHF4R2[]=[],colonies:readonly UrbanDirectionHF5[]=[],networkHF4g?:UrbanRoadNetworkHF5):(x:number,y:number,z:number)=>number{
 const bins=new Map<string,UrbanReliefAnchorHF4R2[]>();
 const add=(a:UrbanReliefAnchorHF4R2)=>{
  const [x,y,z]=a.direction;
  if(![x,y,z,a.inner,a.outer].every(Number.isFinite)||a.inner<0||a.outer<=a.inner||a.outer>.5)return;
  const lo=(v:number)=>Math.floor((v-a.outer)/CELL),hi=(v:number)=>Math.floor((v+a.outer)/CELL);
  for(let i=lo(x);i<=hi(x);i++)for(let j=lo(y);j<=hi(y);j++)for(let k=lo(z);k<=hi(z);k++){
   const id=key(i,j,k);let list=bins.get(id);if(!list){list=[];bins.set(id,list);}list.push(a);
  }
 };
 for(const a of native)add(a);
 if(plan){
  const directions=plan.clusters.map(c=>surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians));
  plan.clusters.forEach((c,i)=>{
   const size=c.kind==='CORE'?.0011:c.kind==='SECONDARY'?.0008:.00055;
   const inner=4.5*size+.0007;add({direction:directions[i]!,inner,outer:inner+.005});
  });
  // HF6e: no atlas-cell plateau. Micro sites support their actual footprint
  // after terrain contact, so rejected/remote pixels cannot leave a flat disk.
 }
 // Only the effective main network may reserve a corridor. In particular,
 // LOCAL edges and historical links absent from the supplied graph must not
 // carve the terrain. Preserve the existing main-road support widths.
 const network=networkHF4g??buildUrbanNetworkHF5(plan,atlas,[...native.map(a=>a.direction),...colonies]);
 for(const road of urbanEffectiveMainRoadsHF6e(network)){
  const a=road.a,b=road.b,angle=urbanAngleHF5(a,b);if(angle<1e-8)continue;
  const inner=.0015,outer=road.original?.005:.004;
  const steps=Math.max(1,Math.ceil(angle/(road.original?.001:inner*.9)));
  for(let i=0;i<=steps;i++)add({direction:urbanArcHF5(a,b,i/steps),inner,outer});
 }
 return (x,y,z)=>{
  const n=Math.hypot(x,y,z);if(!Number.isFinite(n)||n<=0)return 1;x/=n;y/=n;z/=n;
  const list=bins.get(key(Math.floor(x/CELL),Math.floor(y/CELL),Math.floor(z/CELL)));if(!list)return 1;
  let keep=1;
  for(const a of list){const dx=x-a.direction[0],dy=y-a.direction[1],dz=z-a.direction[2],d2=dx*dx+dy*dy+dz*dz;
   if(d2<=a.inner*a.inner)return 0;if(d2>=a.outer*a.outer)continue;
   const t=(Math.sqrt(d2)-a.inner)/(a.outer-a.inner);keep=Math.min(keep,t*t*(3-2*t));
  }
  return keep;
 };
}

/** Never change a wet bed; keep all existing coastal classification. */
export function urbanReliefHeightHF4R2(height:number,keep:number,shore?:number):number{
 return shore!==undefined&&shore>=0?height:height*keep;
}
