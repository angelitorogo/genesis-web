/** PRIM.1: presentation only; VISCIV pixels are the authoritative geographic
 * anchors on planets. Never infer additional population or persist a layout. */
import {surfaceLightCatalog39,surfaceSettlementHash39} from './surface-settlement-catalog-39';
import type {Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';
export interface PrimitiveAnchor39 {readonly id:string;readonly latitude:number;readonly longitude:number;readonly seed:number;readonly lineage:string;readonly form:string;readonly habitat:string;readonly scale:string}
export interface PrimitiveHut39 {readonly x:number;readonly z:number;readonly width:number;readonly depth:number;readonly height:number;readonly yaw:number;readonly shape:'ROUND'|'GABLE'|'DOME'|'STONE';readonly tint:number;readonly group:number}
export const PRIM1_MAX_HUTS=480;
export const PRIM1_MAX_FIRES=96;
const cache=new WeakMap<Uint8Array,{key:string;anchors:readonly PrimitiveAnchor39[]}>();
const rand=(seed:number,salt:number)=>surfaceSettlementHash39(`${seed}/PRIM1/${salt}`)/4294967296;
export function primitiveAnchors39(tier:string|null|undefined,key:string,atlas:Vida38DayUrbanRaster386a|null,plans:readonly Vida38InfrastructurePlan386[]):readonly PrimitiveAnchor39[]{
 const native=plans.filter(p=>p.tier==='PRIMITIVE'&&p.provenance==='VIDA7_NATIVE_SETTLEMENT'&&p.locationStatus==='RECONSTRUCTED_NOT_OBSERVED');
 if(tier!=null&&tier!=='PRIMITIVE')return [];
 if(tier!=='PRIMITIVE'&&!native.length)return [];
 if(atlas&&tier==='PRIMITIVE'){
  const cacheKey=JSON.stringify([key,atlas.width,atlas.height,native.map(p=>[p.id,p.lineage,p.form,p.habitat,p.scale])]);
  const old=cache.get(atlas.rgba);if(old?.key===cacheKey)return old.anchors;
  // VISCIV primitive cores sum to 383; the four faint neighbouring pixels
  // sum to ~30. The canonical threshold excludes them, including seam copies.
  const anchors=surfaceLightCatalog39(key,atlas).filter(a=>{const p=(a.y*atlas.width+a.x)*4;return atlas.rgba[p]!>atlas.rgba[p+1]!&&atlas.rgba[p+1]!>atlas.rgba[p+2]!;}).map(a=>{
   const plan=native.length?native[a.seed%native.length]:undefined;
   return {id:a.id,latitude:a.latitude,longitude:a.longitude,seed:a.seed,lineage:plan?.lineage??'HUMANOID',form:plan?.form??'HABITAT_HOMESTEAD',habitat:plan?.habitat??'',scale:plan?.scale??(rand(a.seed,1)<.25?'SMALL':rand(a.seed,2)<.8?'MEDIUM':'LARGE')};
  });
  cache.set(atlas.rgba,{key:cacheKey,anchors});return anchors;
 }
 // Native moon/legacy plans without a canonical atlas: only existing plans.
 return native.filter(p=>plans.indexOf(p)<20).filter(p=>Number.isFinite(p.latitudeRadians)&&Number.isFinite(p.longitudeRadians)).map(p=>({id:p.id,latitude:p.latitudeRadians,longitude:p.longitudeRadians,seed:p.seedUint32,lineage:p.lineage,form:p.form,habitat:p.habitat,scale:p.scale}));
}
export function primitiveCombustion39(pressure:number|null|undefined,oxygen:number|null|undefined):boolean{
 // Conservative presentation gate, not a physical ignition model. Unknown
 // composition uses a discreet amber reconstruction, never a flame or smoke.
 return pressure!=null&&oxygen!=null&&Number.isFinite(pressure)&&Number.isFinite(oxygen)&&oxygen>=.13&&pressure*oxygen>=12000;
}
export function primitiveLayout39(a:PrimitiveAnchor39,cold=false,dry=false):readonly PrimitiveHut39[]{
 const n=a.scale==='SMALL'?8+Math.floor(rand(a.seed,4)*10):a.scale==='LARGE'?60+Math.floor(rand(a.seed,4)*65):20+Math.floor(rand(a.seed,4)*32);
 const groups=Math.ceil(n/18),out:PrimitiveHut39[]=[];
 for(let i=0;i<n;i++){
  const g=Math.floor(i/18),j=i%18,phase=rand(a.seed,g+100)*Math.PI*2;
  const gAngle=g*2.399963+phase*.18,gRadius=groups===1?0:4.7*Math.sqrt(g+1);
  const theta=j*2.399963+phase+(rand(a.seed,i+400)-.5)*.24,r=2.2+1.05*Math.sqrt(j);
  const x=Math.cos(gAngle)*gRadius+Math.cos(theta)*r,z=Math.sin(gAngle)*gRadius+Math.sin(theta)*r;
  const p=rand(a.seed,i+600),shape=a.lineage==='INSECTOID'||a.form==='COLONY_MOUND'?'DOME':cold||dry||a.lineage==='REPTILIAN'||a.form==='ROCK_TERRACE'?(p<.65?'STONE':'DOME'):(p<.56?'ROUND':p<.9?'GABLE':'STONE');
  const width=.72+rand(a.seed,i+800)*.48,depth=width*(shape==='GABLE'?1.35:shape==='STONE'?1.18:1),height=(.65+rand(a.seed,i+1000)*.35)*(shape==='STONE'?.66:shape==='DOME'?.85:1);
  // Avoid overlaps in neighbouring family clusters; no grids or roads.
  if(out.some(h=>Math.hypot(x-h.x,z-h.z)<.65*(Math.hypot(width,depth)+Math.hypot(h.width,h.depth))))continue;
  out.push({x,z,width,depth,height,yaw:theta+Math.PI/2,shape,tint:rand(a.seed,i+1200),group:g});
 }
 return out;
}
