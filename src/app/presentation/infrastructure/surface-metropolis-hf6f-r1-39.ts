/** HF6f-R1: dense, body-fixed city districts. Only existing CORE/SECONDARY
 * centres are expanded; never mutate science, the atlas or the main graph. */
import type {Vida38DayUrbanCluster386a} from './vida38-day-urban-38-6a';
import {surfaceSettlementHash39} from './surface-settlement-catalog-39';
import {urbanAngleHF5,type UrbanApproachHF5,type UrbanDirectionHF5,type UrbanCivilizationProfileHF6,type UrbanBuildingHF5,type UrbanRoadHF5} from './surface-urban-network-hf5-39';
export const HF6F_METRO_PARCEL_BUDGET=1600;
export type MetroShapeHF6f='NEEDLE'|'CROWN'|'ARCOLOGY'|'TERRACE'|'HIVE'|'PAVILION'|'GATE'|'PORT';
export interface MetroBuildingHF6f extends UrbanBuildingHF5 {readonly shape:MetroShapeHF6f;readonly height:number;readonly x:number;readonly y:number;readonly id:number}
const dot=(a:UrbanDirectionHF5,b:UrbanDirectionHF5)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:UrbanDirectionHF5,b:UrbanDirectionHF5):UrbanDirectionHF5=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const normal=(a:UrbanDirectionHF5):UrbanDirectionHF5=>{const n=Math.hypot(...a);return [a[0]/n,a[1]/n,a[2]/n];};
const random=(seed:number,id:number,salt:number)=>surfaceSettlementHash39(`${seed}/HF6f-R1/${id}/${salt}`)/4294967296;
export function metroBudgetHF6f(kind:Vida38DayUrbanCluster386a['kind'],profile:UrbanCivilizationProfileHF6,near:boolean):number{
 const very=profile.startsWith('VERY_');
 return kind==='CORE'?(near?(very?240:144):(very?80:48)):kind==='SECONDARY'?(near?(very?112:64):(very?40:24)):0;
}
function style(shape:MetroShapeHF6f):UrbanBuildingHF5['style']{
 return shape==='PORT'?'PORT':shape==='NEEDLE'?'SPIRE':shape==='CROWN'?'TOWER':shape==='HIVE'?'HIVE':shape==='PAVILION'?'CIVIC':shape==='TERRACE'?'LOWRISE':'MIDRISE';
}
export function metroLayoutHF6f(centre:UrbanDirectionHF5,seed:number,kind:Vida38DayUrbanCluster386a['kind'],profile:UrbanCivilizationProfileHF6,approaches:readonly UrbanApproachHF5[]=[],near=true,maxCount=Infinity){
 const count=Math.max(0,Math.min(metroBudgetHF6f(kind,profile,near),Math.floor(maxCount))),full=metroBudgetHF6f(kind,profile,true),very=profile.startsWith('VERY_');
 const insect=profile.endsWith('INSECTOID'),reptile=profile.endsWith('REPTILIAN');
 const spacing=kind==='CORE'?.00052:.00047,limit=kind==='CORE'?.00505:.00355;
 const east=normal(cross(Math.abs(centre[1])>.99?[1,0,0]:[0,1,0],centre)),north=normal(cross(centre,east));
 // Align a central boulevard with the first real road, where available.
 const first=approaches.find(a=>urbanAngleHF5(centre,a.direction)>1e-8);
 const angle=first?Math.atan2(dot(first.direction,north),dot(first.direction,east)):random(seed,0,0)*Math.PI*2;
 const ca=Math.cos(angle),sa=Math.sin(angle);
 const u:UrbanDirectionHF5=[east[0]*ca+north[0]*sa,east[1]*ca+north[1]*sa,east[2]*ca+north[2]*sa];
 const v=normal(cross(centre,u));
 const at=(x:number,y:number):UrbanDirectionHF5=>normal([centre[0]+u[0]*x+v[0]*y,centre[1]+u[1]*x+v[1]*y,centre[2]+u[2]*x+v[2]*y]);
 const rays=approaches.map(a=>({angle:Math.atan2(dot(a.direction,v),dot(a.direction,u)),length:urbanAngleHF5(centre,a.direction),width:a.halfWidth})).filter(a=>a.length>1e-8);
 const candidates:{id:number;x:number;y:number;rank:number}[]=[];
 const steps=Math.ceil(limit/spacing);
 for(let j=-steps;j<steps;j++)for(let i=-steps;i<steps;i++){
  const id=(j+steps)*steps*2+i+steps,x=(i+.5)*spacing,y=(j+.5)*spacing;
  if(Math.hypot(x,y)>limit)continue;
  candidates.push({id,x,y,rank:Math.hypot(x,y)*(1+.12*random(seed,id,1))});
 }
 candidates.sort((a,b)=>a.rank-b.rank||a.id-b.id);
 const buildings:MetroBuildingHF6f[]=[];
 for(const c of candidates){
  if(buildings.length>=full)break;
  const r=random(seed,c.id,2),s=random(seed,c.id,3),t=random(seed,c.id,4),central=Math.max(0,1-Math.hypot(c.x,c.y)/limit);
  const choices:MetroShapeHF6f[]=insect?['HIVE','ARCOLOGY','HIVE','NEEDLE','PAVILION','CROWN','GATE']:reptile?['TERRACE','TERRACE','ARCOLOGY','CROWN','PAVILION','NEEDLE','GATE']:['ARCOLOGY','CROWN','NEEDLE','TERRACE','PAVILION','CROWN','GATE'];
  // Retain a dedicated transport building at an occupied central slot.
  const shape:MetroShapeHF6f=buildings.length===0?'PORT':choices[Math.floor(r*choices.length)]!;
  const low=shape==='PAVILION'||shape==='TERRACE'||shape==='PORT',slender=shape==='NEEDLE';
  const width=spacing*(slender?.28+s*.09:low||shape==='GATE'?.49+s*.10:.38+s*.12),depth=width*(reptile?1.12:shape==='HIVE'?1:.86);
  const x=c.x+(random(seed,c.id,5)-.5)*spacing*.10,y=c.y+(random(seed,c.id,6)-.5)*spacing*.10;
  const clearance=Math.hypot(width,depth)*.5+spacing*.045;
  if(rays.some(ray=>{const dx=Math.cos(ray.angle),dy=Math.sin(ray.angle),along=Math.max(0,Math.min(ray.length,x*dx+y*dy));return Math.hypot(x-along*dx,y-along*dy)<clearance+ray.width;}))continue;
  const height=Math.min(very?.00205:.00135,spacing*.52*(low?(shape==='TERRACE'?.65+t*.75:.30+t*.36):shape==='HIVE'?1.0+t*1.6:slender?2.4+t*2.7:1.35+t*2.0)*(1+central*(very?.85:.45))*(very?1.27:1)*(low?1:1+central*(very?.34:.20)));
  buildings.push({id:c.id,x,y,direction:at(x,y),access:at(x,0),width,depth,height,heightFactor:height/spacing,style:style(shape),shape,yaw:angle+(shape==='HIVE'?r*Math.PI:0)});
 }
 // A spatial subset includes the first (port) and spreads across the full city.
 // No camera/zoom reseeding and no change of retained buildings.
 const selected=count>=buildings.length?buildings: Array.from({length:Math.min(count,buildings.length)},(_,i)=>buildings[Math.floor(i*buildings.length/Math.min(count,buildings.length))]!);
 return {buildings:selected,at,spacing};
}
/** Only four bounded streets, and only along occupied districts. No new MAIN
 * connections, no terrain masks, and no street to a rejected building. */
export function metroStreetsHF6f(layout:ReturnType<typeof metroLayoutHF6f>,built:readonly MetroBuildingHF6f[]):UrbanRoadHF5[]{
 const roads:UrbanRoadHF5[]=[];
 for(const axis of ['x','y'] as const)for(const sign of [-1,1]){
  const other=axis==='x'?'y':'x';
  const values=built.filter(b=>b[axis]*sign>0&&Math.abs(b[other])<layout.spacing*.75).map(b=>b[axis]*sign);
  if(values.length<2)continue;
  const far=Math.max(...values)*sign;
  roads.push({a:layout.at(0,0),b:axis==='x'?layout.at(far,0):layout.at(0,far),kind:'STREET'});
 }
 return roads;
}
export interface MetroFaceHF6f {readonly a:UrbanDirectionHF5;readonly b:UrbanDirectionHF5;readonly c:UrbanDirectionHF5}
export interface MetroTemplateHF6f {readonly positions:number[];readonly colors:number[];readonly panels:MetroFaceHF6f[];readonly emissionUV:number[]}
/** Shared low-poly silhouettes, metallic bands and recessed crowns. Each
 * panel belongs to an actual outward triangle, not a box around the tower. */
export function metroTemplateHF6f(shape:MetroShapeHF6f,profile:UrbanCivilizationProfileHF6,r8=false):MetroTemplateHF6f{
 const very=profile.startsWith('VERY_'),insect=profile.endsWith('INSECTOID'),reptile=profile.endsWith('REPTILIAN');
 if(shape==='GATE'){
  // Two actual sculpted towers connected by an elevated inhabited bridge.
  // The void below the bridge remains open, not a painted rectangular block.
  const tower=metroTemplateHF6f('CROWN',profile,r8),bridge=metroTemplateHF6f('TERRACE',profile,r8);
  const out:MetroTemplateHF6f={positions:[],colors:[],panels:[],emissionUV:[]};
  const append=(template:MetroTemplateHF6f,scale:UrbanDirectionHF5,offset:UrbanDirectionHF5,panelLimit:number)=>{
   const transform=(p:UrbanDirectionHF5):UrbanDirectionHF5=>[p[0]*scale[0]+offset[0],p[1]*scale[1]+offset[1],p[2]*scale[2]+offset[2]];
   for(let i=0;i<template.positions.length;i+=3)out.positions.push(...transform([template.positions[i]!,template.positions[i+1]!,template.positions[i+2]!]));
   out.colors.push(...template.colors);out.emissionUV.push(...template.emissionUV);
   for(const f of template.panels.slice(0,panelLimit))out.panels.push({a:transform(f.a),b:transform(f.b),c:transform(f.c)});
  };
  append(tower,[.43,1,.75],[-.26,0,0],8);append(tower,[.43,.88,.75],[.26,-.06,0],8);
  append(bridge,[.96,.14,.53],[0,.17,0],4);
  return out;
 }
 // y, radius, twist, facade luminance; y remains in [-.5,.5].
 const rings:readonly (readonly [number,number,number,number])[]=r8&&shape==='NEEDLE'&&!insect?
 [[-.5,.49,0,.60],[-.37,.49,0,.75],[-.34,.33,0,.52],[.29,.29,0,.82],[.33,.23,0,.56],[.41,.23,0,.92],[.44,.075,0,.72],[.5,.018,0,.95]]:
 r8&&shape==='CROWN'&&!insect?
 [[-.5,.49,0,.58],[-.32,.49,0,.72],[-.29,.41,0,.52],[.24,.41,0,.76],[.27,.45,0,.91],[.36,.45,0,.66],[.39,.33,0,.52],[.47,.33,0,.82],[.5,.27,0,.92]]:
 r8&&shape==='PAVILION'?
 [[-.5,.46,0,.58],[-.30,.49,0,.75],[-.26,.49,0,.62],[.15,.42,0,.85],[.18,.34,0,.56],[.31,.34,0,.85],[.34,.25,0,.66],[.5,.25,0,.85]]:
 r8&&shape==='HIVE'?
 [[-.5,.39,0,.60],[-.38,.49,0,.82],[-.12,.49,.02,.70],[-.08,.38,.02,.55],[.16,.38,.02,.82],[.20,.31,.05,.70],[.37,.28,.05,.91],[.5,.17,.05,.75]]:
 shape==='PORT'?
  [[-.5,.37,0,.62],[-.30,.49,0,.9],[-.16,.49,0,.5],[.02,.37,0,.9],[.16,.49,0,.92],[.32,.49,0,.7],[.5,.49,0,1]]:shape==='NEEDLE'?
  [[-.5,.49,0,.62],[-.37,.46,0,.9],[-.31,.31,.06,.48],[.10,.23,.22,.95],[.15,.46,.24,1],[.20,.23,.26,.48],[.42,.09,.31,.9],[.5,.018,.15,1]]:
 shape==='CROWN'? [[-.5,.49,0,.65],[-.39,.49,0,.9],[-.34,.40,0,.46],[.27,.40,0,.9],[.29,.49,0,1],[.40,.49,0,.66],[.44,.36,0,.95],[.5,.36,0,1]]:
 shape==='ARCOLOGY'? [[-.5,.49,0,.65],[-.32,.49,0,.9],[-.29,.37,0,.45],[-.04,.37,0,.9],[-.01,.26,0,1],[.26,.26,0,.55],[.29,.16,0,.9],[.46,.16,0,.55],[.5,.16,0,1]]:
 shape==='TERRACE'? [[-.5,.49,0,.65],[-.25,.49,0,.92],[-.19,.39,0,.55],[.02,.39,0,.9],[.08,.29,0,.55],[.27,.29,0,.95],[.34,.18,0,.6],[.5,.16,0,1]]:
 shape==='HIVE'? [[-.5,.32,0,.55],[-.36,.47,0,.8],[-.20,.49,.08,.95],[-.14,.42,.08,.45],[.08,.45,.16,.9],[.18,.37,.16,.55],[.34,.25,.20,.95],[.5,.04,.20,1]]:
 [[-.5,.35,0,.62],[-.32,.48,0,.9],[-.19,.49,0,.48],[.01,.36,.04,.85],[.08,.49,.04,1],[.20,.44,.04,.65],[.38,.22,.04,.9],[.5,.09,.04,1]];
 const sides=r8&&!insect&&shape==='NEEDLE'?(reptile?6:4):shape==='CROWN'||shape==='ARCOLOGY'||shape==='PORT'?(insect?8:reptile?6:4):insect?10:reptile?6:8,positions:number[]=[],colors:number[]=[],panels:MetroFaceHF6f[]=[],emissionUV:number[]=[];
 const p=(ring:number,side:number):UrbanDirectionHF5=>{const [y,r,twist]=rings[ring]!,a=2*Math.PI*side/sides+twist+(sides===4?Math.PI/4:0);return [Math.cos(a)*r,y,Math.sin(a)*r];};
 const tri=(a:UrbanDirectionHF5,b:UrbanDirectionHF5,c:UrbanDirectionHF5,tone:number)=>{positions.push(...a,...b,...c);const rgb=tone<.60?(insect?[tone,tone*.82,tone*.60]:reptile?[tone,tone*.87,tone*.72]:[tone*.70,tone*.88,tone]):[tone,tone,tone];for(let i=0;i<3;i++)colors.push(...rgb);};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<sides;i++){
  const a=p(j,i),b=p(j,i+1),c=p(j+1,i),d=p(j+1,i+1),tone=rings[j]![3];
  tri(a,c,b,tone);tri(b,c,d,tone);
  // Each facade quad receives continuous coordinates across its diagonal.
  // The repeated column pattern restarts at each architectural facet.
  const lo=rings[j]![0]+.5,hi=rings[j+1]![0]+.5;
  emissionUV.push(0,lo,0,0,hi,0,1,lo,0,1,lo,0,0,hi,0,1,hi,0);
  if((j===0||j===2||j===4||j===6)&&i%2===0&&Math.abs(rings[j+1]![0]-rings[j]![0])>.065)panels.push({a,b,c});
 }
 for(let i=0;i<sides;i++){
  tri([0,-.5,0],p(0,i),p(0,i+1),.6);emissionUV.push(0,0,-1,0,0,-1,0,0,-1);
  const a=p(rings.length-1,i+1),b=p(rings.length-1,i);
  tri([0,.5,0],a,b,1);
  // Normalized roof coordinates even on a narrow crown, never a floating light.
  const r=rings[rings.length-1]![1];
  emissionUV.push(0,0,1,a[0]/r,a[2]/r,1,b[0]/r,b[2]/r,1);
 }
 return {positions,colors,panels,emissionUV};
}
