/** HF6h: presentation-only secondary links on the canonical existing sites.
 * Do not change the main graph, atlas, settlement positions or terrain relief. */
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightDirection39,type SurfaceLightAnchor39} from './surface-settlement-catalog-39';
import {urbanCityAnchorsHF6e} from './surface-urban-micro-hf6e-39';
import {urbanAngleHF5,urbanDirectionKeyHF5,type UrbanDirectionHF5,type UrbanRoadHF5,type UrbanRoadNetworkHF5} from './surface-urban-network-hf5-39';
export const HF6H_SECONDARY_GAIN=.18;
export const HF6H_SECONDARY_ORBITAL_HALF_WIDTH=.00028;
export const HF6H_SECONDARY_MAX_ANGLE=.075;
export const HF6H_SECONDARY_ROUTE_LIMIT=1024;
const MIN_ANGLE=.003;
const CELL=HF6H_SECONDARY_MAX_ANGLE;
const pair=(a:string,b:string)=>a<b?`${a}|${b}`:`${b}|${a}`;
const key=(x:number,y:number,z:number)=>`${x}/${y}/${z}`;
const dot=(a:UrbanDirectionHF5,b:UrbanDirectionHF5)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
interface Site {d:UrbanDirectionHF5;id:string;local:boolean;priority:number}
/** Local maxima are representatives of existing luminous neighbourhoods, not
 * additional sites. This avoids drawing roads between every pixel of a city. */
export function secondaryRoadsHF6h(plan:Vida38DayUrbanPlan386a|null,atlas:Vida38DayUrbanRaster386a|null,network:UrbanRoadNetworkHF5,extra:readonly UrbanDirectionHF5[]=[]):UrbanRoadHF5[]{
 const sites:Site[]=[],seen=new Set<string>();
 const add=(d:UrbanDirectionHF5,local:boolean,priority:number)=>{const id=urbanDirectionKeyHF5(d);if(seen.has(id)||!d.every(Number.isFinite))return;seen.add(id);sites.push({d,id,local,priority});};
 for(const c of plan?.clusters??[])add(surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians),c.kind==='LOCAL',0);
 for(const d of extra)add(d,true,0);
 if(plan&&atlas){
  const anchors=urbanCityAnchorsHF6e(plan,atlas),w=atlas.width-1;
  const byPixel=new Map(anchors.map(a=>[`${a.x}/${a.y}`,a]));
  const city=atlas.cityRgbaHF4g;
  const brightness=(a:SurfaceLightAnchor39)=>{const p=(a.y*atlas.width+a.x)*4;return city&&city.length===atlas.rgba.length?(city[p]??0)+(city[p+1]??0)+(city[p+2]??0):a.brightness;};
  const macro=(plan.clusters??[]).map(c=>surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians));
  for(const a of anchors){
   let peak=true;const light=brightness(a);
   for(let dy=-1;dy<=1&&peak;dy++)for(let dx=-1;dx<=1;dx++){
    const b=byPixel.get(`${(a.x+dx+w)%w}/${a.y+dy}`);
    if(b&&(brightness(b)>light||(brightness(b)===light&&(b.y<a.y||b.y===a.y&&b.x<a.x)))){peak=false;break;}
   }
   if(!peak)continue;
   const d=surfaceLightDirection39(a.latitude,a.longitude);
   if(macro.some(m=>dot(m,d)>Math.cos(.006)))continue;
   add(d,true,1);
  }
 }
 const mainPairs=new Set<string>();
 for(const e of network.edges){if(e.kind!=='MAIN')continue;const a=network.nodes[e.from],b=network.nodes[e.to];if(a&&b)mainPairs.add(pair(urbanDirectionKeyHF5(a),urbanDirectionKeyHF5(b)));}
 const bins=new Map<string,number[]>();
 const cell=(d:UrbanDirectionHF5)=>d.map(v=>Math.floor(v/CELL));
 for(const [i,s] of sites.entries()){const [x,y,z]=cell(s.d),k=key(x!,y!,z!),list=bins.get(k)??[];list.push(i);bins.set(k,list);}
 const proposals:{a:number;b:number;score:number;priority:number}[]=[],maxDot=Math.cos(MIN_ANGLE),minDot=Math.cos(HF6H_SECONDARY_MAX_ANGLE);
 for(const [i,s] of sites.entries()){
  if(!s.local)continue;
  const [x,y,z]=cell(s.d);let local=-1,localScore=-Infinity,other=-1,otherScore=-Infinity;
  for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++)for(const j of bins.get(key(x!+dx,y!+dy,z!+dz))??[]){
   if(i===j)continue;const t=sites[j]!,score=dot(s.d,t.d);
   if(score>maxDot||score<minDot||mainPairs.has(pair(s.id,t.id)))continue;
   if(t.local){if(score>localScore||(score===localScore&&j<local)){local=j;localScore=score;}}
   else if(score>otherScore||(score===otherScore&&j<other)){other=j;otherScore=score;}
  }
  // Prefer settlement-to-settlement, with a nearby city as a fallback.
  const j=local>=0?local:other;if(j>=0)proposals.push({a:i,b:j,score:local>=0?localScore:otherScore,priority:Math.min(s.priority,sites[j]!.priority)});
 }
 proposals.sort((a,b)=>a.priority-b.priority||b.score-a.score||a.a-b.a||a.b-b.b);
 const result:UrbanRoadHF5[]=[],degree=sites.map(()=>0),parent=sites.map((_,i)=>i),used=new Set<string>();
 const find=(i:number):number=>{while(parent[i]!==i){parent[i]=parent[parent[i]!]!;i=parent[i]!;}return i;};
 for(const e of proposals){
  if(result.length>=HF6H_SECONDARY_ROUTE_LIMIT)break;
  const a=sites[e.a]!,b=sites[e.b]!,id=pair(a.id,b.id),ra=find(e.a),rb=find(e.b);
  if(used.has(id)||ra===rb||degree[e.a]!>=2||degree[e.b]!>=2||urbanAngleHF5(a.d,b.d)<MIN_ANGLE)continue;
  used.add(id);parent[ra]=rb;degree[e.a]=degree[e.a]!+1;degree[e.b]=degree[e.b]!+1;
  result.push({a:a.d,b:b.d,kind:'LOCAL',original:false});
 }
 return result;
}
