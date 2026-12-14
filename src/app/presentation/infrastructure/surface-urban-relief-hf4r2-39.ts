/** HF4R2 · body-fixed relief suppression derived exclusively from the existing
 * orbital urban plan. No new cities, road endpoints, science or persistence. */
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightCatalog39,surfaceLightDirection39} from './surface-settlement-catalog-39';
import {buildUrbanNetworkHF5,urbanArcHF5,urbanAngleHF5,type UrbanDirectionHF5,type UrbanRoadNetworkHF5} from './surface-urban-network-hf5-39';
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
  // One cell covers all original sub-texel detail anchors, irrespective of
  // observer-dependent rendering budget. A neighbouring cell never moves it.
  if(atlas&&atlas.width>1&&atlas.height>1){
   for(const a of plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas)){
    const inner=Math.hypot(Math.PI/(atlas.width-1),Math.PI/(2*(atlas.height-1)))+.00045;
    add({direction:surfaceLightDirection39(a.latitude,a.longitude),inner,outer:inner+.003});
   }
  }
  for(const link of plan.links){
   const a=directions[link.from],b=directions[link.to];if(!a||!b)continue;
   const distance=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
   const steps=Math.max(1,Math.ceil(distance/.001));
   for(let i=0;i<=steps;i++){
    const t=i/steps,x=a[0]*(1-t)+b[0]*t,y=a[1]*(1-t)+b[1]*t,z=a[2]*(1-t)+b[2]*t,n=Math.hypot(x,y,z);if(n<1e-8)continue;
    add({direction:[x/n,y/n,z/n],inner:.0015,outer:.005});
   }
  }
 }
 // Keep the approved HF4R2 plateau mask and its existing road corridors.
 // Only new links add narrow, smoothly faded dry-ground access corridors.
 const network=networkHF4g??buildUrbanNetworkHF5(plan,atlas,[...native.map(a=>a.direction),...colonies]);
 const pixelStart=network.nodes.length-(plan&&atlas?(plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas)).length:0);
 for(const road of network.edges){
  if(road.original||road.kind==='LOCAL'&&road.from>=pixelStart&&road.to>=pixelStart)continue;
  const a=network.nodes[road.from]!,b=network.nodes[road.to]!,angle=urbanAngleHF5(a,b);if(angle<1e-8)continue;
  // Adjacent luminous cells already lie inside the urban plateau envelope.
  const inner=road.kind==='MAIN'?.0015:.00065;
  const steps=Math.max(1,Math.ceil(angle/(inner*.9)));
  for(let i=0;i<=steps;i++)add({direction:urbanArcHF5(a,b,i/steps),inner,outer:inner+.0025});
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
