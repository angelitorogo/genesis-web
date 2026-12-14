/** HF6i: optical-only metropolitan chroma. The canonical light raster remains
 * the authority for surface placement, relief, road graphs and scientific data.
 * At 1024x512 a whole R8 city can be subpixel: these are integrated colour
 * signatures, not a second reconstruction of the individual streets/towers. */
import type {Vida38InfrastructurePlan386} from '../infrastructure/vida38-infrastructure-plan-38-6';
import {selectVida38DayUrbanCentresHF6i,type Vida38DayUrbanRaster386a} from '../infrastructure/vida38-day-urban-38-6a';
import {metroEligibleR8} from '../infrastructure/surface-metropolis-urban-hf6f-r8-39';
import {HF6F_R7_PALETTES,metroCityPaletteHF6fR7,metroEmissionSeedHF6fR5} from '../infrastructure/surface-metropolis-emission-hf6f-r2-39';

type RGB=readonly [number,number,number];
const WARM:RGB=[1,.27,.018];
const AMBER:RGB=[1,.48,.045];
const SRGB_LINEAR=Float64Array.from({length:256},(_,i)=>{
 const s=i/255;return s<=.04045?s/12.92:Math.pow((s+.055)/1.055,2.4);
});
const byte=(n:number)=>Math.round(255*(n<=.0031308?12.92*n:1.055*Math.pow(n,1/2.4)-.055));
const wrap=(x:number,span:number)=>((x%span)+span)%span;
const delta=(x:number,centre:number,span:number)=>wrap(x-centre+span*.5,span)-span*.5;

/** Same authority as the existing surface plan, including its planet-only
 * native urban reconstruction restriction. Used for cache isolation too. */
export function metroNightAuthorityHF6i(plans:readonly Vida38InfrastructurePlan386[],tier:string|null|undefined):string|null{
 if(tier!=='ADVANCED'&&tier!=='VERY_ADVANCED')return null;
 const native=plans.filter(p=>p?.revision==='VIDA.38.6/physical-infrastructure/v1'&&p.provenance==='VIDA7_NATIVE_SETTLEMENT'&&p.locationStatus==='RECONSTRUCTED_NOT_OBSERVED'&&p.bodyStorageKey.endsWith(':PLANET:-')&&(p.tier==='ADVANCED'||p.tier==='VERY_ADVANCED'));
 if(!native.length||native.some(p=>p.tier!==tier||p.bodyStorageKey!==native[0]!.bodyStorageKey))return null;
 return JSON.stringify([native[0]!.bodyStorageKey,native[0]!.id,tier]);
}

/** Return null when there is no authorized metropolitan optical change. Only
 * existing contiguous luminous pixels owned by an R8 metro are recoloured.
 * No added emitters, enlarged footprint, or changes to canonical city/road data. */
export function buildMetroNightDisplayHF6i(plans:readonly Vida38InfrastructurePlan386[],atlas:Vida38DayUrbanRaster386a,tier:string|null|undefined):Uint8Array|null{
 if(metroNightAuthorityHF6i(plans,tier)===null)return null;
 // Never recolour the old road-bearing raster of a VERY_ADVANCED world.
 const source=atlas.cityRgbaHF4g??atlas.rgba;
 if(tier==='VERY_ADVANCED'&&!atlas.cityRgbaHF4g)return null;
 const {width,height}=atlas,span=width-1;
 if(source.length!==width*height*4)return null;
 const plan=selectVida38DayUrbanCentresHF6i(plans,atlas);
 if(!plan||plan.tier!==tier)return null;
 const strongest=plan.clusters.reduce((m,c)=>c.kind==='CORE'?Math.max(m,c.brightness):m,0);
 const metros=plan.clusters.filter(c=>metroEligibleR8(c,strongest));
 if(!metros.length)return null;
 let result:Uint8Array|null=null;
 const light=(x:number,y:number)=>{const p=(y*width+x)*4;return source[p]!+source[p+1]!+source[p+2]!;};
 for(const c of metros){
  const cx=wrap(c.sourcePixelX,span),cy=c.sourcePixelY;
  if(light(cx,cy)<112)continue;
  const palette=HF6F_R7_PALETTES[metroCityPaletteHF6fR7(c.seedUint32)]!;
  const style=metroEmissionSeedHF6fR5(c.seedUint32^0x7d13a1);
  const angle=metroEmissionSeedHF6fR5(c.seedUint32^0x1eaf83)*Math.PI*2;
  const ca=Math.cos(angle),sa=Math.sin(angle);
  const radius=c.kind==='CORE'?3.5:2.6;
  // Walk only the connected optical footprint. A nearby isolated village
  // must retain its old colour, even when inside the metro bounding box.
  const queue:[number,number][]=[[cx,cy]];
  const visited=new Set<number>();
  for(let i=0;i<queue.length;i++){
   const [x,y]=queue[i]!,key=y*width+x;
   if(visited.has(key))continue;visited.add(key);
   const dx=delta(x,cx,span),dy=y-cy,d=Math.hypot(dx,dy);
   if(d>radius||light(x,y)<40)continue;
   // Competing clusters (including LOCAL) retain ownership of their lights.
   if(plan.clusters.some(other=>other!==c&&Math.hypot(delta(x,other.sourcePixelX,span),y-other.sourcePixelY)<=d))continue;
   const u=dx*ca+dy*sa,v=-dx*sa+dy*ca;
   // Integrated warm traffic axes and coherent cold neon sectors. At this
   // resolution they are chromatic proxies, not literal new orbital roads.
   let target:RGB;
   if(d===0)target=style<.36?WARM:style<.70?palette[0]:palette[1];
   else if(Math.abs(v)<.62||Math.abs(u)<.42)target=u+v>0?WARM:AMBER;
   else target=u<0?palette[0]:v<0?palette[1]:style>.78?palette[2]:palette[1];
   const p=key*4;
   const peak=Math.max(SRGB_LINEAR[source[p]!]!,SRGB_LINEAR[source[p+1]!]!,SRGB_LINEAR[source[p+2]!]!);
   const targetPeak=Math.max(...target);
   const mix=d>radius-.8?.77:.94;
   result??=source.slice();
   for(let k=0;k<3;k++)result[p+k]=byte(SRGB_LINEAR[source[p+k]!]!*(1-mix)+peak*target[k]!/targetPeak*mix);
   if(x===0)result.set(result.subarray(p,p+4),(y*width+span)*4);
   for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1]] as const){
    const ny=y+oy;if(ny>=0&&ny<height)queue.push([wrap(x+ox,span),ny]);
   }
  }
 }
 return result;
}
