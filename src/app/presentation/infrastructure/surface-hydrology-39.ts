import type { MoonSimulatedOceanState32F2c } from '../../domain/planetary/moon-ocean-reality-32-f-2c';

/** GENESIS 39.3 — read-only hydrology of the canonical visual atlas.
 * Components are geographic reconstruction, not measurements or new water.
 * The duplicate seam column is never counted; area is spherical, not pixels.
 */
export interface SurfaceHydrologyAtlas39 {readonly width:number;readonly height:number;readonly mask:Uint8Array}
export type SurfaceHydrologyKind39='OPEN_WATER'|'INLAND_WATER'|'COAST'|'ICE_COAST'|'ICE'|'LAND'|'UNKNOWN';
export interface SurfaceHydrologyLocation39 {readonly kind:SurfaceHydrologyKind39;readonly waterAreaFraction01:number|null}
interface Cache39 {readonly span:number;readonly height:number;readonly stride:number;readonly labels:Int32Array;readonly areas:number[];readonly rowAreas:Float64Array}
const cache39=new WeakMap<Uint8Array,Cache39>();
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
function atlasCache(a:SurfaceHydrologyAtlas39):Cache39|null{
 const {width:w,height:h,mask}=a,span=w-1;
 if(!Number.isInteger(w)||!Number.isInteger(h)||w<2||h<2||span*h>4_194_304||!(mask instanceof Uint8Array))return null;
 const stride=mask.length===w*h?w:mask.length===span*h?span:0;if(!stride)return null;
 const prior=cache39.get(mask);if(prior&&prior.span===span&&prior.height===h&&prior.stride===stride)return prior;
 const result={span,height:h,stride,labels:new Int32Array(span*h),areas:[0],rowAreas:Float64Array.from({length:h},(_,row)=>(Math.cos(Math.PI*row/h)-Math.cos(Math.PI*(row+1)/h))/(2*span))};cache39.set(mask,result);return result;
}
const kindAt=(a:SurfaceHydrologyAtlas39,c:Cache39,x:number,y:number)=>a.mask[y*c.stride+((x%c.span)+c.span)%c.span]!;
function waterArea(a:SurfaceHydrologyAtlas39,c:Cache39,x:number,y:number):number{
 const {span,height:h,labels,areas}=c,first=y*span+x;
 if(labels[first]!==0)return areas[labels[first]!]!;
 const id=areas.length,queue:number[]=[first];labels[first]=id;
 let area=0;
 const enqueue=(xx:number,yy:number)=>{
  if(yy<0||yy>=h)return;xx=((xx%span)+span)%span;
  const j=yy*span+xx;if(labels[j]!==0||kindAt(a,c,xx,yy)!==1)return;
  labels[j]=id;queue.push(j);
 };
 // Four-connected: corner contact alone is not a navigable water connection.
 for(let k=0;k<queue.length;k++){
  const i=queue[k]!,row=Math.floor(i/span),col=i%span;
  area+=c.rowAreas[row]!;
  enqueue(col-1,row);enqueue(col+1,row);enqueue(col,row-1);enqueue(col,row+1);
 }
 areas.push(clamp(area,0,1));return areas[id]!;
}
/** Atlas-cell coordinates use the same nearest-cell convention as AQUA.1.
 * 1.2% of the world's area is a display heuristic, not proof of ocean access.
 */
export function surfaceHydrologyAt39(a:SurfaceHydrologyAtlas39,u:number,v:number):SurfaceHydrologyLocation39{
 const c=atlasCache(a);if(!c||!Number.isFinite(u)||!Number.isFinite(v))return {kind:'UNKNOWN',waterAreaFraction01:null};
 const x=((Math.round((((u%1)+1)%1)*c.span)%c.span)+c.span)%c.span,y=clamp(Math.round(clamp(v,0,1)*c.height-.5),0,c.height-1);
 const k=kindAt(a,c,x,y);
 if(k===1){const area=waterArea(a,c,x,y);return {kind:area>=.012?'OPEN_WATER':'INLAND_WATER',waterAreaFraction01:area};}
 if(k<2||k>6)return {kind:'UNKNOWN',waterAreaFraction01:null};
 let coastalArea:number|null=null;
 for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]] as const){
  const yy=y+dy,xx=((x+dx)%c.span+c.span)%c.span;
  if(yy>=0&&yy<c.height&&kindAt(a,c,xx,yy)===1)coastalArea=Math.max(coastalArea??0,waterArea(a,c,xx,yy));
 }
 return {kind:k===2?(coastalArea!==null?'ICE_COAST':'ICE'):(coastalArea!==null?'COAST':'LAND'),waterAreaFraction01:coastalArea};
}
export interface SurfaceHydrologyModel39 {
 readonly liquidCoverage01?:number|null;readonly iceCoverage01?:number|null;
 readonly persistent?:boolean|null;readonly subsurfaceRegime?:string|null;readonly subsurfacePotential01?:number|null;
 /** 41.5: only an authorized physical projection may provide this state. */
 readonly subsurfaceOceanState415?:MoonSimulatedOceanState32F2c|null;
 readonly visualCoverageOnly415?:boolean;
 readonly waterDiagnostic415?:import('../planet-detail/planet-surface-water-persistence-audit-v3').PlanetWaterPersistenceAuditStatus|'PHASE_UNRESOLVED';
}
const fraction=(v:number|null|undefined):number|null=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1?v:null;
export function surfaceHydrologySummary39(input:SurfaceHydrologyModel39){
 const liquid=fraction(input.liquidCoverage01),ice=fraction(input.iceCoverage01),potential=fraction(input.subsurfacePotential01);
 const regime=input.subsurfaceRegime;
 // Explicit modeled regime is distinct from a mere potential index. Never
 // turn an inventory, ice fraction or potential into exposed liquid water.
 const state=input.subsurfaceOceanState415;
 const internal=state==='PRESENT_IN_SIMULATED_MODEL'?'Océano subsuperficial presente en el modelo físico':
  state==='ABSENT_IN_SIMULATED_MODEL'?'Sin océano subsuperficial de agua en el modelo físico':
  state==='UNRESOLVED_IN_SIMULATED_MODEL'?'Estado del océano subsuperficial no resuelto':
  regime==='ICE_AND_SUBSURFACE_OCEAN'||regime==='SUBSURFACE_OCEAN'
  ?'Potencial de océano subsuperficial (inferido, no confirmado)':potential!==null&&potential>0
  ?'Potencial de océano subterráneo (no confirmado)':regime==='NONE'||potential===0
  ?'Sin indicio en el modelo':'No caracterizada por el modelo';
 const diagnostic=input.waterDiagnostic415;
 const surface=diagnostic==='PHASE_UNRESOLVED'?'Fases no resueltas (cobertura del modelo heredado)'
  :diagnostic==='THERMAL_INCONSISTENCY'?'Persistencia no acreditada'
  :diagnostic==='NOT_EVALUABLE'||diagnostic==='EVAPORATION_REPLENISHMENT_UNRESOLVED'?'Persistencia no verificada (escenario)'
  :diagnostic==='THERMALLY_ADMISSIBLE_UNCONFIRMED'?'Líquido térmicamente admisible (escenario)'
  :liquid===null?'No caracterizada':input.visualCoverageOnly415
  ?(liquid===0?'Sin agua líquida superficial representada':'Agua líquida superficial (reconstrucción)')
  :liquid===0?'Sin agua líquida superficial':input.persistent===true
  ?'Agua líquida persistente (modelo)':input.persistent===false?'Agua líquida transitoria (escenario)':'Agua líquida superficial (escenario)';
 return {liquid,ice,potential,surface,internal};
}
export function surfaceHydrologyLabel39(kind:SurfaceHydrologyKind39):string{
 switch(kind){case 'OPEN_WATER':return 'Océano o mar extenso (reconstrucción)';case 'INLAND_WATER':return 'Lago o mar interior pequeño (reconstrucción)';case 'COAST':return 'Costa';case 'ICE_COAST':return 'Borde de hielo junto a agua';case 'ICE':return 'Hielo superficial';case 'LAND':return 'Tierra';default:return 'No disponible';}
}
/** Optical scaling only. No chemistry, wave geometry, or ice thickness inferred. */
export function surfaceWaterExposure39(location:SurfaceHydrologyLocation39):number{
 return location.waterAreaFraction01!==null&&location.waterAreaFraction01<.012?.42:1;
}
