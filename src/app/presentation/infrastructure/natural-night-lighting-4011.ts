/** Natural reflection: physical geometry in Earth radii, irradiance in units
 * of the incident reference stellar field. No camera, optics or persistence. */
import {hf11r4LambertPhase,hf11r4LinearHex,hf11r4VisibleFraction,type HF11R4Vector as V,type HF11R4RGB as RGB} from './colsurf-n2-hf11r4-optics';
import {hf14Eclipse,type HF14Disc} from './colsurf-n2-hf14-eclipses';
export interface NightSolid4011 {id:string; centre:V; radius:number}
export interface NightStar4011 extends NightSolid4011 {fluxEarth:number; colorHex:string}
export interface NightReflector4011 extends NightSolid4011 {label:string; albedo:number; colorHex:string}
export interface NightRing4011 {centre:V; normal:V; inner:number; outer:number; opacity:number; albedo:number; colorHex:string}
export interface NightContext4011 {observerBody:NightSolid4011; ring?:NightRing4011}
export interface NightContribution4011 {id:string; label:string; kind:'moon'|'planet'|'ring'; direction:V; physical:number; color:RGB; angularRadius:number}
const clamp=(x:number)=>Number.isFinite(x)?Math.max(0,Math.min(1,x)):0;
const len=(v:V)=>Math.hypot(v.x,v.y,v.z);
const mul=(v:V,s:number):V=>({x:v.x*s,y:v.y*s,z:v.z*s});
const add=(a:V,b:V):V=>({x:a.x+b.x,y:a.y+b.y,z:a.z+b.z});
const sub=(a:V,b:V):V=>add(a,mul(b,-1));
const dot=(a:V,b:V)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:V,b:V):V=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const unit=(v:V):V|null=>{const n=len(v);return Number.isFinite(n)&&n>1e-12?mul(v,1/n):null;};
const zero:V={x:0,y:0,z:0};
const colorZero:RGB={r:0,g:0,b:0};
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function nightMoonAlbedo4011(style:string,ice:number,water:number):number{
 const i=clamp(ice),w=Math.min(1-i,clamp(water)),base=style==='ICY'?.42:style==='VOLCANIC'?.10:.16;
 return base*(1-i-w)+.58*i+.12*w;
}
function disc(body:NightSolid4011,eye:V):HF14Disc|null{
 const p=sub(body.centre,eye),d=len(p),direction=unit(p);
 return direction&&Number.isFinite(body.radius)&&body.radius>0&&d>body.radius?{id:body.id,direction,distance:d,angularRadius:Math.asin(body.radius/d)}:null;
}
/** An observer lying on the receiver is not an occulting disc around itself. */
function transmission(target:HF14Disc,eye:V,solids:readonly NightSolid4011[],skip:string):number{
 const blockers=solids.flatMap(b=>{if(b.id===skip||b.id===target.id)return [];const d=disc(b,eye);return d?[d]:[];});
 return hf14Eclipse(target,blockers).transmission;
}
function spectrum(hex:string):RGB{const c=hf11r4LinearHex(hex),peak=Math.max(c.r,c.g,c.b,1e-12);return {r:c.r/peak,g:c.g/peak,b:c.b/peak};}
function incident(point:V,skip:string,stars:readonly NightStar4011[],solids:readonly NightSolid4011[],reference:number,phase:(direction:V)=>number,tint:RGB):{flux:number;color:RGB}{
 let flux=0,r=0,g=0,b=0;
 if(!(reference>0&&Number.isFinite(reference)))return {flux,color:colorZero};
 for(const star of stars){
  const d=disc(star,point);if(!d||!(star.fluxEarth>0&&Number.isFinite(star.fluxEarth)))continue;
  const gain=star.fluxEarth/reference*(len(star.centre)/d.distance)**2*transmission(d,point,solids,skip)*clamp(phase(d.direction));
  if(!Number.isFinite(gain)||gain<=0)continue;
  const c=spectrum(star.colorHex);flux+=gain;r+=gain*c.r*tint.r;g+=gain*c.g*tint.g;b+=gain*c.b*tint.b;
 }
 return {flux,color:flux>0?{r:r/flux,g:g/flux,b:b/flux}:colorZero};
}
export type NightVisibility4011=(direction:V,angularRadius:number)=>number;
export function moonReflection4011(body:NightReflector4011,stars:readonly NightStar4011[],solids:readonly NightSolid4011[],reference:number,visibility:NightVisibility4011):NightContribution4011|null{
 const d=disc(body,zero);if(!d)return null;
 const visible=clamp(visibility(d.direction,d.angularRadius))*transmission(d,zero,solids,body.id);
 if(visible<=0)return null;
 const light=incident(body.centre,body.id,stars,solids,reference,s=>hf11r4LambertPhase(-dot(d.direction,s)),spectrum(body.colorHex));
 const physical=light.flux*clamp(body.albedo)*Math.sin(d.angularRadius)**2*visible;
 return Number.isFinite(physical)&&physical>0?{id:body.id,label:body.label,kind:'moon',direction:d.direction,physical,color:light.color,angularRadius:d.angularRadius}:null;
}
/** Thin annulus quadrature, no artificial sources, no invented gaps/mesh.
 * Uniform optical depth is a reconstruction of the available ring summary.
 * Two radial zones, 16 azimuth samples; illumination and view projection use
 * the ring normal. Host and moons shadow individual sample points. */
export function ringReflection4011(ring:NightRing4011,stars:readonly NightStar4011[],solids:readonly NightSolid4011[],reference:number,visibility:NightVisibility4011):NightContribution4011[]{
 const n=unit(ring.normal);if(!n||![ring.inner,ring.outer,ring.opacity,ring.albedo].every(Number.isFinite)||ring.inner<=0||ring.outer<=ring.inner||ring.opacity<=0||ring.albedo<=0)return [];
 const x=unit(cross(n,Math.abs(n.y)<.9?{x:0,y:1,z:0}:{x:1,y:0,z:0}))!,y=cross(n,x);
 const area=Math.PI*(ring.outer**2-ring.inner**2)/32,tint=spectrum(ring.colorHex),out:NightContribution4011[]=[];
 for(let j=0;j<2;j++)for(let i=0;i<16;i++){
  const radius=Math.sqrt(ring.inner**2+(ring.outer**2-ring.inner**2)*(j+.5)/2),a=2*Math.PI*(i+.5*j)/16;
  const p=add(ring.centre,add(mul(x,radius*Math.cos(a)),mul(y,radius*Math.sin(a)))),d=len(p),dir=unit(p);
  if(!dir||d<=1e-10)continue;
  const projected=Math.abs(dot(n,dir));if(projected<1e-6)continue;
  // Treat the cell as a small disc only for finite visibility. No solid
  // ring is added to the astronomical eclipse model.
  const angle=Math.atan(Math.sqrt(area*projected/Math.PI)/d);
  const visible=clamp(visibility(dir,angle))*transmission({id:'natural-ring',direction:dir,distance:d,angularRadius:angle},zero,solids,'natural-ring');
  if(visible<=0)continue;
  const light=incident(p,'natural-ring',stars,solids,reference,s=>Math.abs(dot(n,s))*(dot(n,s)*dot(n,dir)<0?1:.15),tint);
  const physical=light.flux*clamp(ring.albedo)*clamp(ring.opacity)*Math.min(1,area*projected/(Math.PI*d*d))*visible;
  if(Number.isFinite(physical)&&physical>0)out.push({id:`ring:${j}:${i}`,label:'Anillos naturales',kind:'ring',direction:dir,physical,color:light.color,angularRadius:angle});
 }
 return out;
}
export function nightDiscVisibility4011(elevation:number,angle:number,horizon=0):number{
 return hf11r4VisibleFraction(elevation-horizon,angle)*smooth(-angle,.12,elevation-horizon);
}
export interface NightBudget4011 {physical:number; moon:number;planet:number;ring:number; directional:readonly {source:NightContribution4011;gain:number}[]; diffuse:number; diffuseColor:RGB; color:RGB; display:number}
/** One exposure curve for the entire additional field, never once per body.
 * Host and artificial orbital gain are already owned by legacy calibrated
 * channels, and are not passed here. Reserve headroom when either is bright. */
export function nightBudget4011(input:readonly NightContribution4011[],night:number,legacyGain=0):NightBudget4011{
 const seen=new Set<string>();const valid=input.filter(s=>{if(seen.has(s.id)||!Number.isFinite(s.physical)||s.physical<=0||!unit(s.direction))return false;seen.add(s.id);return true;});
 let physical=0,moon=0,planet=0,ring=0,r=0,g=0,b=0;
 for(const s of valid){physical+=s.physical;if(s.kind==='moon')moon+=s.physical;else if(s.kind==='planet')planet+=s.physical;else ring+=s.physical;r+=s.physical*clamp(s.color.r);g+=s.physical*clamp(s.color.g);b+=s.physical*clamp(s.color.b);}
 const color=physical>0?{r:r/physical,g:g/physical,b:b/physical}:colorZero;
 // A small bounded exposure lift: ~0.024 at Earth's full Moon, no floor.
 const display=physical>0?.075*(-Math.expm1(-Math.sqrt(physical/0.000018)))*smooth(.34,.95,night)*(1-.7*clamp(legacyGain/.4)):0;
 const strongest=valid.filter(s=>s.kind!=='ring').sort((a,b)=>b.physical-a.physical||a.id.localeCompare(b.id)).slice(0,2);
 const directional=strongest.map(source=>({source,gain:display*.72*source.physical/physical}));
 const diffuse=display-directional.reduce((n,s)=>n+s.gain,0);
 const selected=new Set(strongest.map(s=>s.id));
 let dr=0,dg=0,db=0,df=0;
 for(const s of valid){const w=s.physical*(selected.has(s.id)?.28:1);df+=w;dr+=w*clamp(s.color.r);dg+=w*clamp(s.color.g);db+=w*clamp(s.color.b);}
 const diffuseColor=df>0?{r:dr/df,g:dg/df,b:db/df}:colorZero;
 return {physical,moon,planet,ring,directional,diffuse,diffuseColor,color,display};
}
export function nightShadowEligible4011(night:number,strongest:number,others:number,distance:number,footprint:number):boolean{
 return [night,strongest,others,distance,footprint].every(Number.isFinite)&&night>.80&&strongest>.018&&strongest>others*.55&&footprint>0&&distance<footprint*18;
}
