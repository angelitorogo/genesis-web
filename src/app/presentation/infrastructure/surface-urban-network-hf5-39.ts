/** Body-fixed presentation roads. No mutation of the approved urban catalogue. */
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightCatalog39,surfaceLightDirection39,surfaceLightDetail39,surfaceSettlementHash39,type SurfaceLightAnchor39} from './surface-settlement-catalog-39';
export type UrbanDirectionHF5=readonly [number,number,number];
export interface UrbanRoadHF5 {readonly a:UrbanDirectionHF5;readonly b:UrbanDirectionHF5;readonly kind:'MAIN'|'LOCAL'|'STREET';readonly original?:boolean}
export interface UrbanRoadNetworkHF5 {readonly nodes:readonly UrbanDirectionHF5[];readonly edges:readonly {from:number;to:number;kind:'MAIN'|'LOCAL';original:boolean}[];readonly secondaryHF6h?:readonly UrbanRoadHF5[]}
export type UrbanCivilizationTierHF6='ADVANCED'|'VERY_ADVANCED';
export type UrbanCivilizationLineageHF6='HUMANOID'|'REPTILIAN'|'INSECTOID';
export type UrbanCivilizationProfileHF6=`${UrbanCivilizationTierHF6}_${UrbanCivilizationLineageHF6}`;
export interface UrbanBuildingHF5 {
 readonly direction:UrbanDirectionHF5;
 readonly access:UrbanDirectionHF5;
 readonly width:number;
 readonly depth:number;
 readonly heightFactor:number;
 readonly yaw:number;
 readonly style:'TOWER'|'MIDRISE'|'LOWRISE'|'PORT'|'CIVIC'|'SPIRE'|'HIVE'|'PLATFORM';
}
export interface UrbanApproachHF5 {readonly direction:UrbanDirectionHF5;readonly halfWidth:number}
const dot=(a:UrbanDirectionHF5,b:UrbanDirectionHF5)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const clamp=(x:number)=>Math.max(-1,Math.min(1,x));
const normal=(a:UrbanDirectionHF5):UrbanDirectionHF5=>{const n=Math.hypot(...a);return n>0?[a[0]/n,a[1]/n,a[2]/n]:[1,0,0];};
const cross=(a:UrbanDirectionHF5,b:UrbanDirectionHF5):UrbanDirectionHF5=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const random=(seed:number,salt:number)=>surfaceSettlementHash39(`${seed}/HF5/${salt}`)/4294967296;
const randomProfile=(seed:number,salt:number)=>surfaceSettlementHash39(`${seed}/HF6/${salt}`)/4294967296;
export const urbanAngleHF5=(a:UrbanDirectionHF5,b:UrbanDirectionHF5)=>Math.acos(clamp(dot(a,b)));
export function urbanArcHF5(a:UrbanDirectionHF5,b:UrbanDirectionHF5,t:number):UrbanDirectionHF5{
 if(t<=0)return a;if(t>=1)return b;
 const c=clamp(dot(a,b)),angle=Math.acos(c);
 let tangent:UrbanDirectionHF5=[b[0]-c*a[0],b[1]-c*a[1],b[2]-c*a[2]];
 if(Math.hypot(...tangent)<1e-10){if(c>0)return a;tangent=cross(a,Math.abs(a[1])<.9?[0,1,0]:[1,0,0]);}
 const u=normal(tangent),s=Math.sin(angle*t),v=Math.cos(angle*t);
 return normal([a[0]*v+u[0]*s,a[1]*v+u[1]*s,a[2]*v+u[2]*s]);
}
/** Clip the geodesic to the rendered spherical cap before generating any
 * geometry. Even routes whose two endpoints are off-screen can cross it. */
export function urbanVisibleArcsHF5(a:UrbanDirectionHF5,b:UrbanDirectionHF5,observer:UrbanDirectionHF5,threshold=.78):readonly (readonly [number,number])[]{
 const angle=urbanAngleHF5(a,b);if(angle<1e-9)return [];
 const mid=urbanArcHF5(a,b,.5),c=Math.cos(angle/2),s=Math.sin(angle/2);
 const tangent=normal([(mid[0]-a[0]*c)/s,(mid[1]-a[1]*c)/s,(mid[2]-a[2]*c)/s]);
 const x=dot(observer,a),y=dot(observer,tangent),amplitude=Math.hypot(x,y);
 if(amplitude<=threshold)return [];
 const phase=Math.atan2(y,x),extent=Math.acos(clamp(threshold/amplitude)),out:[number,number][]=[];
 for(const k of [-1,0,1]){const shift=phase+k*Math.PI*2,lo=Math.max(0,shift-extent),hi=Math.min(angle,shift+extent);
  if(hi>lo)out.push([lo/angle,hi/angle]);}
 return out;
}
/** Connected graph, not a quadratic complete graph. Preserve historic links;
 * merge adjacent luminous cells into neighbourhoods, then attach components
 * to the closest trunk. Prim connects the trunks even on worlds without an atlas. */
export function buildUrbanNetworkHF5(plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,extra:readonly UrbanDirectionHF5[]=[]):UrbanRoadNetworkHF5{
 const nodes:UrbanDirectionHF5[]=(plan?.clusters??[]).map(c=>surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians));
 const macroCount=nodes.length;
 for(const a of extra)if(a.every(Number.isFinite)&&Math.hypot(...a)>.9)nodes.push(normal(a));
 const trunkCount=nodes.length,edges:{from:number;to:number;kind:'MAIN'|'LOCAL';original:boolean}[]=[],keys=new Set<string>();
 const anchors=plan&&atlas?(plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas)):[];
 const pixels=new Map<string,number>(),stride=atlas?atlas.width-1:0;
 for(const a of anchors){pixels.set(`${a.x}/${a.y}`,nodes.length);nodes.push(surfaceLightDirection39(a.latitude,a.longitude));}
 const parent=nodes.map((_,i)=>i),rank=nodes.map(()=>0);
 const find=(i:number):number=>{while(parent[i]!==i){parent[i]=parent[parent[i]!]!;i=parent[i]!;}return i;};
 const add=(a:number,b:number,kind:'MAIN'|'LOCAL',original=false)=>{
  if(a===b||!nodes[a]||!nodes[b])return;const key=`${Math.min(a,b)}/${Math.max(a,b)}`;if(keys.has(key))return;
  const x=find(a),y=find(b);if(x!==y){if(rank[x]!<rank[y]!)parent[x]=y;else{parent[y]=x;if(rank[x]===rank[y])rank[x]=rank[x]!+1;}}
  keys.add(key);edges.push({from:a,to:b,kind,original});
 };
 for(const l of plan?.links??[])if(l.from>=0&&l.to>=0&&l.from<macroCount&&l.to<macroCount)add(l.from,l.to,'MAIN',true);
 // Sparse HF3b/HF3c backbone: each luminous anchor keeps its canonical
 // geographic centre but contributes at most one attachment. This avoids the
 // old mesh of redundant inter-settlement corridors around every city.
 if(trunkCount>0)for(let i=trunkCount;i<nodes.length;i++){
  let target=0,best=-Infinity;
  for(let j=0;j<trunkCount;j++){const score=dot(nodes[i]!,nodes[j]!);if(score>best){best=score;target=j;}}
  add(i,target,'LOCAL');
 }
 // If a world has no macro cores or extras, fall back to a sparse tree built
 // directly on the luminous anchors so the graph remains connected.
 // If there are no macro centres, use one representative per pixel component.
 const representatives:number[]=trunkCount?Array.from({length:trunkCount},(_,i)=>i):Array.from({length:nodes.length},(_,i)=>i);
 // Prim with chord-distance ordering; existing links are retained in addition.
 if(representatives.length){const used=new Set<number>(),best=new Map<number,{from:number;score:number}>();let next=representatives[0]!;
  while(used.size<representatives.length){used.add(next);
   for(const j of representatives){if(used.has(j))continue;const score=dot(nodes[next]!,nodes[j]!);const prev=best.get(j);if(!prev||score>prev.score)best.set(j,{from:next,score});}
   let target=-1,score=-Infinity;for(const [j,v] of best){if(!used.has(j)&&v.score>score){target=j;score=v.score;}}
   if(target<0)break;const from=best.get(target)!.from;if(find(from)!==find(target))add(from,target,'MAIN');next=target;
  }
 }
 return {nodes,edges};
}
export function urbanRoadsHF5(network:UrbanRoadNetworkHF5):UrbanRoadHF5[]{return network.edges.map(e=>({a:network.nodes[e.from]!,b:network.nodes[e.to]!,kind:e.kind,original:e.original}));}
/** Keep each canonical sub-cell but perturb the regular lattice within it.
 * IDs, parent pixel, count, geography, and the surface relief envelope remain. */
export function urbanDetailsHF5(anchor:SurfaceLightAnchor39,w:number,h:number):readonly SurfaceLightAnchor39[]{
 return surfaceLightDetail39(anchor,w,h,7).map(a=>({...a,latitude:Math.max(-Math.PI/2,Math.min(Math.PI/2,a.latitude+(random(a.seed,1)-.5)*.8*Math.PI/((h-1)*7))),longitude:a.longitude+(random(a.seed,2)-.5)*.8*2*Math.PI/((w-1)*7)}));
}
/** Nearest-neighbour streets through all 49 perturbed sub-districts.
 * The root is the original light-pixel centre, not an arbitrary new anchor.
 * A sparse tree with a few local loops avoids the old rectilinear rows. */
export function urbanDetailRoadsHF5(anchor:SurfaceLightAnchor39,w:number,h:number):UrbanRoadHF5[]{
 const detail=urbanDetailsHF5(anchor,w,h),centre=surfaceLightDirection39(anchor.latitude,anchor.longitude);
 const dirs=[centre,...detail.map(a=>surfaceLightDirection39(a.latitude,a.longitude))],roads:UrbanRoadHF5[]=[],used=new Set<number>([0]),edges=new Set<string>();
 const connect=(a:number,b:number)=>{const key=`${Math.min(a,b)}/${Math.max(a,b)}`;if(edges.has(key))return;edges.add(key);roads.push({a:dirs[a]!,b:dirs[b]!,kind:'STREET'});};
 const best=dirs.map((d,i)=>({from:0,score:i===0?-Infinity:dot(centre,d)}));
 while(used.size<dirs.length){let next=-1,score=-Infinity;for(let i=1;i<dirs.length;i++)if(!used.has(i)&&best[i]!.score>score){score=best[i]!.score;next=i;}
  if(next<0)break;connect(best[next]!.from,next);used.add(next);
  for(let i=1;i<dirs.length;i++)if(!used.has(i)){const v=dot(dirs[next]!,dirs[i]!);if(v>best[i]!.score)best[i]={from:next,score:v};}
 }
 // Local alternative links, always short; avoid a dense mesh of all pairs.
 for(let i=1;i<dirs.length;i++)if(random(detail[i-1]!.seed,17)<.22){
  const nearest=dirs.map((d,j)=>({j,score:dot(dirs[i]!,d)})).filter(e=>e.j!==i).sort((a,b)=>b.score-a.score||a.j-b.j).slice(0,3);
  const candidate=nearest.find(e=>!edges.has(`${Math.min(i,e.j)}/${Math.max(i,e.j)}`));if(candidate)connect(i,candidate.j);
 }
 return roads;
}
export const urbanDirectionKeyHF5=(d:UrbanDirectionHF5)=>d.map(v=>v.toFixed(12)).join('/');
export const urbanRoadHalfWidthHF5=(kind:UrbanRoadHF5['kind'])=>kind==='MAIN'?.00009:kind==='LOCAL'?.000035:.000012;
export function resolveUrbanCivilizationProfileHF6(tier:string|null|undefined,lineage:string|null|undefined):UrbanCivilizationProfileHF6{
 const t=(typeof tier==='string'&&tier.toUpperCase().includes('VERY'))?'VERY_ADVANCED':'ADVANCED';
 const raw=typeof lineage==='string'?lineage.toUpperCase():'';
 const l:UrbanCivilizationLineageHF6=raw.includes('REPT')?'REPTILIAN':raw.includes('INSECT')?'INSECTOID':'HUMANOID';
 return `${t}_${l}` as UrbanCivilizationProfileHF6;
}
function profileTraitsHF6(profile:UrbanCivilizationProfileHF6){
 switch(profile){
  case 'ADVANCED_HUMANOID':return {radius:2.05,jitter:.32,styles:['PORT','CIVIC','MIDRISE','MIDRISE','LOWRISE','TOWER'] as const};
  case 'VERY_ADVANCED_HUMANOID':return {radius:2.2,jitter:.30,styles:['PORT','PLATFORM','SPIRE','TOWER','TOWER','MIDRISE'] as const};
  case 'ADVANCED_REPTILIAN':return {radius:1.88,jitter:.38,styles:['PORT','CIVIC','LOWRISE','LOWRISE','MIDRISE','LOWRISE'] as const};
  case 'VERY_ADVANCED_REPTILIAN':return {radius:2.0,jitter:.34,styles:['PORT','CIVIC','SPIRE','LOWRISE','MIDRISE','LOWRISE'] as const};
  case 'ADVANCED_INSECTOID':return {radius:1.78,jitter:.42,styles:['PORT','HIVE','HIVE','MIDRISE','LOWRISE','MIDRISE'] as const};
  case 'VERY_ADVANCED_INSECTOID':return {radius:1.95,jitter:.40,styles:['PORT','PLATFORM','HIVE','SPIRE','HIVE','MIDRISE'] as const};
 }
}
function styleMetricsHF6(profile:UrbanCivilizationProfileHF6,style:UrbanBuildingHF5['style'],seed:number,index:number):{width:number;depth:number;height:number;style:UrbanBuildingHF5['style']}{
 const r1=randomProfile(seed,index*7+1),r2=randomProfile(seed,index*7+2),r3=randomProfile(seed,index*7+3);
 const tall=profile.startsWith('VERY_')?1.25:1;
 const reptile=profile.endsWith('REPTILIAN'),insect=profile.endsWith('INSECTOID');
 switch(style){
  case 'PORT':return {width:.98+r1*.50,depth:1.05+r2*.62,height:(.30+r3*.22)*(profile.startsWith('VERY_')?1.18:1),style};
  case 'PLATFORM':return {width:.86+r1*.32,depth:.86+r2*.32,height:(.18+r3*.10)*(profile.startsWith('VERY_')?1.15:1),style};
  case 'CIVIC':return {width:(reptile?1.00:.82)+r1*.34,depth:(reptile?1.10:.80)+r2*.28,height:(.72+r3*(reptile?.55:.95))*tall,style};
  case 'LOWRISE':return {width:(reptile?.80:.55)+r1*.26,depth:(reptile?.88:.58)+r2*.30,height:(.38+r3*(reptile?.38:.48))*Math.min(1.08,tall),style};
  case 'MIDRISE':return {width:(insect?.60:.52)+r1*.22,depth:(insect?.60:.50)+r2*.22,height:(.62+r3*(insect?.86:1.05))*tall,style};
  case 'SPIRE':return {width:.38+r1*.16,depth:.38+r2*.16,height:(1.35+r3*1.55)*(profile.startsWith('VERY_')?1.12:1),style};
  case 'HIVE':return {width:(.56+r1*.18)*(profile.startsWith('VERY_')?1.08:1),depth:(.56+r2*.18)*(profile.startsWith('VERY_')?1.08:1),height:(.72+r3*(profile.startsWith('VERY_')?1.55:1.05)),style};
  case 'TOWER':default:return {width:(profile.startsWith('VERY_')?.42:.48)+r1*.16,depth:(profile.startsWith('VERY_')?.42:.48)+r2*.16,height:(1.00+r3*(profile.startsWith('VERY_')?2.10:1.05))*tall,style:'TOWER'};
 }
}
/** Irregular radial blocks around a reserved central junction. Angular sizes
 * are expressed in body radii, independent of observer/camera and local frame.
 * Rotate the whole district to reserve clear space for incoming roads. */
export function urbanBuildingsHF5(d:UrbanDirectionHF5,seed:number,size:number,count:number,profileOrAdvanced:boolean|UrbanCivilizationProfileHF6,approaches:readonly UrbanApproachHF5[]=[]):UrbanBuildingHF5[]{
 const profile=typeof profileOrAdvanced==='string'?profileOrAdvanced:(profileOrAdvanced?'VERY_ADVANCED_HUMANOID':'ADVANCED_HUMANOID');
 const e=normal(cross(Math.abs(d[1])>.99?[1,0,0]:[0,1,0],d)),n=normal(cross(d,e));
 const at=(a:number,r:number)=>normal([d[0]+r*(e[0]*Math.cos(a)+n[0]*Math.sin(a)),d[1]+r*(e[1]*Math.cos(a)+n[1]*Math.sin(a)),d[2]+r*(e[2]*Math.cos(a)+n[2]*Math.sin(a))]);
 const traits=profileTraitsHF6(profile),base=random(seed,0)*Math.PI*2;
 const blocks=Array.from({length:count},(_,i)=>{
  const style=i===0&&count>=5?'PORT':i===1&&count>=8?traits.styles[1]!:traits.styles[(i+2)%traits.styles.length]!;
  const metric=styleMetricsHF6(profile,style,seed,i);
  const offset=2*Math.PI*(i+(random(seed,i+13)-.5)*traits.jitter)/count;
  const ringBias=style==='PORT'||style==='PLATFORM'?-.12:style==='SPIRE'?+.14:0;
  const r=size*(traits.radius+ringBias+random(seed,i+47)*.34);
  return {offset,r,...metric};
 });
 const rays=approaches.map(a=>({angle:Math.atan2(dot(a.direction,n),dot(a.direction,e)),length:urbanAngleHF5(d,a.direction),halfWidth:a.halfWidth})).filter(a=>a.length>1e-8);
 let start=base,best=-Infinity;
 if(rays.length)for(let i=0;i<48;i++){
  const angle=base+i*Math.PI*2/48;let clearance=Infinity;
  for(const b of blocks)for(const ray of rays){const delta=angle+b.offset-ray.angle;
   // Distance to a finite incoming segment, not to an infinite line.
   const along=Math.max(0,Math.min(ray.length,b.r*Math.cos(delta)));
   const radius=Math.hypot(b.width,b.depth)*.55;
   const distance=Math.hypot(b.r*Math.cos(delta)-along,b.r*Math.sin(delta));
   clearance=Math.min(clearance,distance-radius-ray.halfWidth);
  }
  if(clearance>best){best=clearance;start=angle;}
 }
 return blocks.map(b=>{const a=start+b.offset,footprint=Math.max(b.width,b.depth);return {direction:at(a,b.r),access:at(a,Math.max(size*.55,b.r-footprint*.88)),width:b.width*size,depth:b.depth*size,heightFactor:b.height,style:b.style,yaw:a};});
}
