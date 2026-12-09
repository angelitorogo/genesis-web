/** GENESIS 39.2/v2 — HF1: recover local topographic contrast.
 * Continuous body-fixed geological reconstruction.
 * All wavelengths and amplitudes in kilometres/metres, not camera or colony
 * units. The orbital class atlas remains authoritative for water and ice.
 * This is a visual scenario, never measured topography or new domain data.
 */
export const SURFACE_GEOLOGY_VERSION_39='39.2/v2' as const;
// Keep the continental field and geological feature locations of v1.
const SURFACE_GEOLOGY_SEED_VERSION_39='39.2/v1';
export interface SurfaceGeologyInputs39 {
 readonly identity:string; readonly variant:number; readonly radiusEarth:number;
 readonly gravityMps2?:number|null; readonly activity01?:number|null;
 readonly volcanism01?:number|null; readonly ice01?:number|null; readonly liquid01?:number|null;
 readonly temperatureK?:number|null; readonly pressurePa?:number|null;
 readonly style:string; readonly moon:boolean;
}
export interface SurfaceGeologyProfile39 {
 readonly version:typeof SURFACE_GEOLOGY_VERSION_39; readonly seed:number;
 readonly radiusKm:number; readonly reliefMeters:number; readonly erosion01:number;
 readonly activity01:number; readonly volcanism01:number; readonly ice01:number;
 readonly craterChance01:number; readonly temperatureK:number|null;
}
export interface SurfaceGeologySample39 {
 readonly elevationMeters:number; readonly rock:number; readonly sediment:number;
 readonly ridge:number; readonly slope:number; readonly crater:number; readonly volcanic:number;
}
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const known=(v:number|null|undefined):v is number=>typeof v==='number'&&Number.isFinite(v);
const fraction=(v:number|null|undefined,fallback:number)=>known(v)?clamp(v):fallback;
function textSeed(s:string):number{let h=2166136261;for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);return h>>>0;}
export function surfaceGeologyProfile39(i:SurfaceGeologyInputs39):SurfaceGeologyProfile39|null{
 if(!i.identity||!Number.isInteger(i.variant)||!Number.isFinite(i.radiusEarth)||i.radiusEarth<=0)return null;
 const radiusKm=i.radiusEarth*6371;
 if(!Number.isFinite(radiusKm)||radiusKm<.01)return null;
 const style=i.style.toUpperCase();
 const activity=fraction(i.activity01,.35),ice=fraction(i.ice01,0),liquid=fraction(i.liquid01,0);
 const volcanic=fraction(i.volcanism01,style.includes('VOLCAN')?.65:0);
 const pressure=known(i.pressurePa)?Math.max(0,i.pressurePa):0;
 const temperature=known(i.temperatureK)&&i.temperatureK>0?i.temperatureK:null;
 // A known atmosphere, surface liquid and temperature modulate erosion;
 // unknown values are not interpreted as evidence of liquid or life.
 const weathering=clamp(Math.log1p(pressure/1000)/Math.log(101));
 const thermal=temperature===null?.5:clamp((temperature-180)/160);
 const erosion=clamp(.05+.38*weathering+.42*liquid*thermal+.10*ice);
 const gravity=known(i.gravityMps2)&&i.gravityMps2>0?i.gravityMps2/9.80665:1;
 const reliefMeters=Math.min(radiusKm*1000*.014,4200*clamp(Math.pow(gravity,-.42),.50,2.4)*(.55+.85*activity+.35*volcanic)*(1-.32*ice));
 return Object.freeze({version:SURFACE_GEOLOGY_VERSION_39,seed:textSeed(JSON.stringify([SURFACE_GEOLOGY_SEED_VERSION_39,i.identity,i.variant])),
  radiusKm,reliefMeters,erosion01:erosion,activity01:activity,volcanism01:volcanic,ice01:ice,
  craterChance01:clamp((i.moon?.86:.40)*(1-.72*erosion)*(1-.40*activity)),temperatureK:temperature});
}
function hash(x:number,y:number,z:number,seed:number):number{
 let h=Math.imul(x,0x1b873593)^Math.imul(y,0x85ebca6b)^Math.imul(z,0xc2b2ae35)^seed;
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
 return ((h^(h>>>16))>>>0)/4294967295;
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export interface SurfaceMineralAtlas39 {
 readonly width:number;readonly height:number;readonly surfaceClassMask:Uint8Array;
 readonly reliefRgba?:Uint8Array|null;
}
export interface SurfaceMineralSample39 {
 readonly ice:number;readonly desert:number;readonly volcanic:number;readonly liquid:number;
 /** D.4c optical relief proxy, not measured elevation. */
 readonly relief:number;
}
/** The compositor emits a duplicate longitude seam column; old fixtures can
 * also have compact masks. The two formats must never be confused. */
export function surfaceAtlasStride39(width:number,height:number,length:number):number|null{
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2)return null;
 return length===width*height?width:length===(width-1)*height?width-1:null;
}
export function createSurfaceMineralSampler39(a:SurfaceMineralAtlas39):((x:number,y:number,z:number)=>SurfaceMineralSample39|null)|null{
 const {width:w,height:h,surfaceClassMask:mask,reliefRgba:relief}=a,span=w-1;
 const stride=surfaceAtlasStride39(w,h,mask.length);if(stride===null)return null;
 const validRelief=relief instanceof Uint8Array&&relief.length===w*h*4;
 const at=(x:number,y:number):SurfaceMineralSample39=>{
  const col=((x%span)+span)%span,row=clamp(y,0,h-1),k=mask[row*stride+col]!;
  return {ice:Number(k===2),desert:Number(k===4),volcanic:Number(k===6),liquid:Number(k===1),
   relief:validRelief?relief![(row*w+col)*4]!/255:.5};
 };
 const lerp=(p:SurfaceMineralSample39,q:SurfaceMineralSample39,t:number):SurfaceMineralSample39=>({
  ice:mix(p.ice,q.ice,t),desert:mix(p.desert,q.desert,t),volcanic:mix(p.volcanic,q.volcanic,t),
  liquid:mix(p.liquid,q.liquid,t),relief:mix(p.relief,q.relief,t)});
 const pole=(row:number)=>{let value=at(0,row);for(let col=1;col<span;col++)value=lerp(value,at(col,row),1/(col+1));return value;};
 const south=pole(0),north=pole(h-1);
 return (x,y,z)=>{
  const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return null;
  const v=clamp(.5+Math.asin(clamp(y/l,-1,1))/Math.PI),u=((Math.atan2(z,-x)/(2*Math.PI)%1)+1)%1;
  if(v===0)return south;if(v===1)return north;
  const tx=u*span,ty=clamp(v*h-.5,0,h-1),ix=Math.floor(tx),iy=Math.floor(ty);
  const sample=lerp(lerp(at(ix,iy),at(ix+1,iy),tx-ix),lerp(at(ix,iy+1),at(ix+1,iy+1),tx-ix),ty-iy);
  // Blend the atlas' rows into one canonical pole value. All longitudes
  // converge to the same material; no separate polar texture seam.
  const polarDistance=Math.min(v,1-v)*h;
  return polarDistance<1?lerp(v<.5?south:north,sample,smooth(0,1,polarDistance)):sample;
 };
}
const fade=(t:number)=>t*t*t*(t*(t*6-15)+10);
function noise(x:number,y:number,z:number,s:number):number{
 const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z),u=fade(x-a),v=fade(y-b),w=fade(z-c);
 const plane=(k:number)=>mix(mix(hash(a,b,k,s),hash(a+1,b,k,s),u),mix(hash(a,b+1,k,s),hash(a+1,b+1,k,s),u),v);
 return mix(plane(c),plane(c+1),w);
}
/** Compact radial features on a 3D lattice. Their support ends before a cell
 * boundary; moving across a cell or the longitude seam cannot create a jump. */
function impact(x:number,y:number,z:number,seed:number,chance:number,cone=false):number{
 const a=Math.round(x),b=Math.round(y),c=Math.round(z);
 if(hash(a,b,c,seed)>chance)return 0;
 const j=(s:number)=>(hash(a,b,c,seed+s)-.5)*.10;
 const r=.18+.18*hash(a,b,c,seed+7);
 const d=Math.hypot(x-a-j(11),y-b-j(13),z-c-j(17))/r;
 if(d>=1.18)return 0;
 const rim=smooth(.68,.94,d)*(1-smooth(.94,1.18,d));
 const bowl=1-smooth(.18,.88,d);
 if(cone)return Math.max(0,(1-smooth(.05,1.18,d))-.32*(1-smooth(.08,.30,d)));
 return .58*rim-.72*bowl;
}
/** Unit direction in the native body frame. No region ID, LOD, local origin,
 * footprint, current time, or camera enters this sampler. */
export function sampleSurfaceGeology39(p:SurfaceGeologyProfile39,x:number,y:number,z:number,atlas?:SurfaceMineralSample39|null):SurfaceGeologySample39|null{
 const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return null;
 x=x/l*p.radiusKm;y=y/l*p.radiusKm;z=z/l*p.radiusKm;
 const wave=(km:number,offset:number)=>{const d=Math.min(km,Math.max(.001,p.radiusKm*.55));return noise(x/d,y/d,z/d,p.seed+offset);};
 const region=wave(900,19),mountains=wave(140,113),hills=wave(23,229),fine=wave(3.2,331),grain=wave(.45,433);
 const ridge=Math.pow(1-Math.abs(2*wave(65,571)-1),4);
 const tectonic=smooth(.36,.78,region)*(.55+.45*p.activity01);
 const craterScale=Math.min(120,p.radiusKm*.55),smallScale=Math.min(17,p.radiusKm*.22);
 const crater=impact(x/craterScale,y/craterScale,z/craterScale,p.seed+719,p.craterChance01)+
  .25*impact(x/smallScale,y/smallScale,z/smallScale,p.seed+823,p.craterChance01);
 const coneScale=Math.min(95,p.radiusKm*.45);
 const volcanic=impact(x/coneScale,y/coneScale,z/coneScale,p.seed+929,p.volcanism01*.72,true);
 // The atlas only modulates an existing reconstruction. Its optical bump is
 // never interpreted as an observed altitude or a new water/ice classification.
 const atlasRelief=atlas?(.82+.36*atlas.relief):1;
 const localIce=atlas?.ice??p.ice01;
 const localVolcanic=atlas?.volcanic??p.volcanism01;
 const erosion=p.erosion01;
 // HF1: regional elevation alone is not local relief. Reintroduce a
 // separate band of hills, ridgelines and valley-scale variations. All
 // wavelengths are body-fixed; no patch seed or camera-dependent amplitude.
 // Quiet plains and eroded/icy worlds retain gentler slopes.
 const localRidge=Math.pow(1-Math.abs(2*wave(8,613)-1),3);
 const ruggedness=(.36+.64*smooth(.23,.76,region))*(.74+.26*p.activity01)*(1-.32*erosion);
 const localRelief=ruggedness*(hills*.46+fine*.25+localRidge*.22+grain*.035);
 const relief=.08+region*.15+tectonic*(.25+mountains*.44+ridge*.25)+
  localRelief+crater*.27*(1-erosion*.5)+volcanic*.54;
 const rock=clamp(.25+tectonic*.34+ridge*.16+localRidge*.07+fine*.21+volcanic*.25+localVolcanic*.12-Math.max(0,-crater)*.12-localIce*.10);
 const sediment=clamp((1-rock)*(.65+.25*erosion)+hills*.16+Math.max(0,-crater)*.18);
 return {elevationMeters:p.reliefMeters*clamp(relief*atlasRelief*(1-.18*localIce),0,1.65),rock,sediment,ridge,
  slope:clamp(tectonic*.45+ridge*.22+localRidge*.10+Math.abs(crater)*.25+volcanic*.3),crater,volcanic};
}
/** Convert absolute reconstructed metres to the existing renderer's scene units. */
export function geologyHeightScene39(meters:number,p:SurfaceGeologyProfile39,radiusScene:number):number{
 return Math.max(0,meters)*radiusScene/(p.radiusKm*1000);
}

/** HF1: the existing inspection camera is intentionally not a true human
 * eye-height camera. A single world-fixed optical gain restores readable
 * topography in that view without modifying the physical profile, radius,
 * sea level or camera. Bound the total possible radial displacement to 2.5%
 * of body radius, with a uniform gain (not per-vertex clipping) so small
 * moons keep their slopes and silhouettes. Not a scientific elevation. */
export function surfaceGeologyVisualGain39(p:SurfaceGeologyProfile39):number{
 return Math.min(3.5,(p.radiusKm*1000*.025)/(p.reliefMeters*1.65));
}

/** Confirmed built sites are a separate, body-fixed compatibility layer.
 * Their local engineering footprint never changes the identity of the world
 * field; natural access must nevertheless respect the same cleared area. */
export interface SurfaceGeologySettlement39 {
 readonly x:number;readonly y:number;readonly z:number;readonly footprintAngle:number;
}
export function surfaceGeologySettlementBlend39(x:number,y:number,z:number,sites:readonly SurfaceGeologySettlement39[]):number{
 const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return 1;
 x/=l;y/=l;z/=l;
 let blend=1;
 for(const site of sites){
  if(!Number.isFinite(site.footprintAngle)||site.footprintAngle<=0)continue;
  const d=Math.hypot(x-site.x,y-site.y,z-site.z)/site.footprintAngle;
  if(Number.isFinite(d)&&d<54)blend=Math.min(blend,smooth(20,54,d));
  if(blend===0)break;
 }
 return blend;
}
