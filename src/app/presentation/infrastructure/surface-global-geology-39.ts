import {moonRelief1Shape39} from './surface-moonrelief1-39';
/** GENESIS 39.2/v2 — HF1: recover local topographic contrast.
 * Continuous body-fixed geological reconstruction.
 * All wavelengths and amplitudes in kilometres/metres, not camera or colony
 * units. The orbital class atlas remains authoritative for water and ice.
 * This is a visual scenario, never measured topography or new domain data.
 */
export const SURFACE_GEOLOGY_VERSION_39='39.2/v2' as const;
// Keep the continental field and geological feature locations of v1.
const SURFACE_GEOLOGY_SEED_VERSION_39='39.2/v1';
/** Read-only projection of the SAME D.3 field used by the orbital moon texture.
 * Positive crater01 denotes a bowl; negative denotes a rim. */
export interface LunarOrbitalTerrain39 {
 readonly crater01:number;readonly relief01:number;readonly terrain01:number;
 readonly province01:number;readonly renewed01:number;readonly fracture01:number;
 readonly scarp01:number;readonly ejecta01:number;readonly iceMask01:number;readonly molten01?:number;readonly liquidMask01?:number;
 /** Smooth macro crater relief from the exact orbital impact catalogue. */
 readonly impactRelief01?:number;
}
export type LunarOrbitalSampler39=(x:number,y:number,z:number)=>LunarOrbitalTerrain39;
/** Continuous texel coordinates of the native sphere UV. Respect the actual
 * albedo texture's flipY; never reconstruct from a region/colony seed. */
export function lunarAtlasCoordinates39(x:number,y:number,z:number,width:number,height:number,flipY:boolean):readonly [number,number]{
 const l=Math.hypot(x,y,z);
 if(!Number.isFinite(l)||l<=0)return [0,(height-1)*.5];
 const lat=Math.asin(clamp(y/l,-1,1));
 const u=Math.abs(y/l)>1-1e-14?0:((Math.atan2(z,-x)/(2*Math.PI)%1)+1)%1;
 const v=.5+lat/Math.PI;
 return [u*(width-1),(flipY?1-v:v)*(height-1)];
}
/** Front intersection with a truly spherical native mesh, transformed into
 * the parcel frame. Only used for a dry regular moon, never an irregular body.
 * Eliminates the planar facets of the low-LOD globe inside the local patch. */
export function lunarSphereTop39(matrix:ArrayLike<number>,radius:number,x:number,z:number):number|null{
 const px=matrix[0]!*x+matrix[8]!*z+matrix[12]!,py=matrix[1]!*x+matrix[9]!*z+matrix[13]!,pz=matrix[2]!*x+matrix[10]!*z+matrix[14]!;
 const dx=matrix[4]!,dy=matrix[5]!,dz=matrix[6]!;
 const a=dx*dx+dy*dy+dz*dz,b=px*dx+py*dy+pz*dz,c=px*px+py*py+pz*pz-radius*radius;
 const d=b*b-a*c;
 if(!Number.isFinite(d)||d<0||!Number.isFinite(a)||a<=0)return null;
 const y=(-b+Math.sqrt(d))/a;
 return Number.isFinite(y)?y:null;
}
/** Profile of the existing D.3 catalogue impact, not a new impact. Radius is
 * normalised by the original angularRadius (rim remains at ~1). Old/renewed
 * basins have a broader, shallower wall. Large fresh craters can have a
 * subtle central uplift and terraces; no hard cliff or abrupt boundary. */
export function lunarPrimaryImpactProfile39(d:number,angularRadius:number,depth:number,age:number,refine=false):Readonly<{bowl:number;rim:number;peak:number}>{
 if(!Number.isFinite(d)||d<0||d>=1.24)return {bowl:0,rim:0,peak:0};
 const a=clamp(age),large=smooth(.038,.13,angularRadius),strength=clamp(depth)*(.38+.25*large)*(1-.32*a);
 const {floor,rim}=moonRelief1Shape39(d,angularRadius,a,refine);
 const terrace=(smooth(.42,.57,d)*(1-smooth(.57,.72,d)))*large*(1-a)*.06;
 const peak=(1-smooth(.025,.20,d))*large*(1-a)*.14;
 return {bowl:strength*floor,rim:strength*(.34-.12*a)*rim,peak:strength*(peak+terrace)};
}
export function lunarUnwrapLongitude39(u:number,reference:number):number{
 return reference+(((u-reference+.5)%1+1)%1)-.5;
}
export interface SurfaceGeologyInputs39 {
 readonly identity:string; readonly variant:number; readonly radiusEarth:number;
 readonly gravityMps2?:number|null; readonly activity01?:number|null;
 readonly volcanism01?:number|null; readonly ice01?:number|null; readonly liquid01?:number|null;
 readonly temperatureK?:number|null; readonly pressurePa?:number|null;
 readonly style:string; readonly moon:boolean;
 readonly lunarOrbitalSampler39?:LunarOrbitalSampler39;
}
export interface SurfaceGeologyProfile39 {
 readonly version:typeof SURFACE_GEOLOGY_VERSION_39; readonly seed:number;
 readonly radiusKm:number; readonly reliefMeters:number; readonly erosion01:number;
 readonly activity01:number; readonly volcanism01:number; readonly ice01:number;
 readonly craterChance01:number; readonly temperatureK:number|null;
 /** VOLSURF.1-HF1: confirmed volcanic planet type, not a colour heuristic. */
 readonly volcanicHostVOLSURF1?:true;
 readonly lunar39?:Readonly<{style:string;surfaceLiquid01?:number|null;orbital?:LunarOrbitalSampler39}>;
}
export interface SurfaceGeologySample39 {
 readonly elevationMeters:number; readonly rock:number; readonly sediment:number;
 readonly ridge:number; readonly slope:number; readonly crater:number; readonly volcanic:number;
 /** Signed crater of the canonical D.3 field only; absent in fallback terrain. */
 readonly primaryCrater01?:number;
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
 const reliefMeters=i.moon
  ?Math.min(radiusKm*1000*.008,3100*clamp(Math.pow(gravity,-.14),.65,1.25)*(.72+.60*activity+.36*volcanic)*(1-.28*ice))
  :Math.min(radiusKm*1000*.014,4200*clamp(Math.pow(gravity,-.42),.50,2.4)*(.55+.85*activity+.35*volcanic)*(1-.32*ice));
 return Object.freeze({version:SURFACE_GEOLOGY_VERSION_39,seed:textSeed(JSON.stringify([SURFACE_GEOLOGY_SEED_VERSION_39,i.identity,i.variant])),
  radiusKm,reliefMeters,erosion01:erosion,activity01:activity,volcanism01:volcanic,ice01:ice,
  craterChance01:clamp((i.moon?.86:.40)*(1-.72*erosion)*(1-.40*activity)),temperatureK:temperature,
  ...(!i.moon&&style==='VOLCANIC'?{volcanicHostVOLSURF1:true as const}:{}),
  ...(i.moon?{lunar39:Object.freeze({style,surfaceLiquid01:known(i.liquid01)?liquid:null,...(i.lunarOrbitalSampler39?{orbital:i.lunarOrbitalSampler39}:{})})}:{})});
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
 readonly vegetation?:number;
}
/** The compositor emits a duplicate longitude seam column; old fixtures can
 * also have compact masks. The two formats must never be confused. */
export function surfaceAtlasStride39(width:number,height:number,length:number):number|null{
 if(!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2)return null;
 return length===width*height?width:length===(width-1)*height?width-1:null;
}
export function createSurfaceMineralSampler39(a:SurfaceMineralAtlas39,includeVegetationVOLSURF1=false,flipY399=false):((x:number,y:number,z:number)=>SurfaceMineralSample39|null)|null{
 const {width:w,height:h,surfaceClassMask:mask,reliefRgba:relief}=a,span=w-1;
 const stride=surfaceAtlasStride39(w,h,mask.length);if(stride===null)return null;
 const validRelief=relief instanceof Uint8Array&&relief.length===w*h*4;
 const at=(x:number,y:number):SurfaceMineralSample39=>{
  const col=((x%span)+span)%span,row=clamp(y,0,h-1),k=mask[row*stride+col]!;
  return {ice:Number(k===2),desert:Number(k===4),volcanic:Number(k===6),liquid:Number(k===1),
   relief:validRelief?relief![(row*w+col)*4]!/255:.5,
   ...(includeVegetationVOLSURF1?{vegetation:Number(k===5)}:{})};
 };
 const lerp=(p:SurfaceMineralSample39,q:SurfaceMineralSample39,t:number):SurfaceMineralSample39=>({
  ice:mix(p.ice,q.ice,t),desert:mix(p.desert,q.desert,t),volcanic:mix(p.volcanic,q.volcanic,t),
  liquid:mix(p.liquid,q.liquid,t),relief:mix(p.relief,q.relief,t),
  ...(includeVegetationVOLSURF1?{vegetation:mix(p.vegetation??0,q.vegetation??0,t)}:{})});
 const pole=(row:number)=>{let value=at(0,row);for(let col=1;col<span;col++)value=lerp(value,at(col,row),1/(col+1));return value;};
 const south=pole(0),north=pole(h-1);
 return (x,y,z)=>{
  const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return null;
  const v=clamp(.5+Math.asin(clamp((flipY399?-y:y)/l,-1,1))/Math.PI),u=((Math.atan2(z,-x)/(2*Math.PI)%1)+1)%1;
  if(v===0)return south;if(v===1)return north;
  const tx=u*span,ty=clamp(v*h-.5,0,h-1),ix=Math.floor(tx),iy=Math.floor(ty);
  // Same four texels and same nested mix order, without seven temporary
  // objects and repeated wrap/clamp operations per terrain vertex.
  const c0=((ix%span)+span)%span,c1=(((ix+1)%span)+span)%span,r0=clamp(iy,0,h-1),r1=clamp(iy+1,0,h-1);
  const k0=mask[r0*stride+c0],k1=mask[r0*stride+c1],k2=mask[r1*stride+c0],k3=mask[r1*stride+c1];
  const fx=tx-ix,fy=ty-iy;
  const interpolate=(a:number,b:number,c:number,d:number)=>mix(mix(a,b,fx),mix(c,d,fx),fy);
  const material=(k:number)=>interpolate(Number(k0===k),Number(k1===k),Number(k2===k),Number(k3===k));
  const sample:SurfaceMineralSample39={ice:material(2),desert:material(4),volcanic:material(6),liquid:material(1),
   relief:validRelief?interpolate(relief![(r0*w+c0)*4]!/255,relief![(r0*w+c1)*4]!/255,relief![(r1*w+c0)*4]!/255,relief![(r1*w+c1)*4]!/255):.5,
   ...(includeVegetationVOLSURF1?{vegetation:material(5)}:{})};
  // Blend the atlas' rows into one canonical pole value. All longitudes
  // converge to the same material; no separate polar texture seam.
  const polarDistance=Math.min(v,1-v)*h;
  return polarDistance<1?lerp(v<.5?south:north,sample,smooth(0,1,polarDistance)):sample;
 };
}
/** 39.9: one orientation and class-atlas authority for the displayed sphere.
 * Keep the original optical relief raster as the height proxy even when a
 * higher-resolution class raster is available; never infer altitude from HD.
 */
export interface SurfaceAtlasSource399 {readonly userData:Readonly<Record<string,unknown>>;readonly flipY?:boolean}
export function surfaceClassAtlases399(source:SurfaceAtlasSource399|null|undefined){
 const raw=source?.userData['genesisSolidSurfaceSourceVISSURF1'] as Partial<SurfaceMineralAtlas39>|undefined;
 const hd=source?.userData['genesisAqua1ClassAtlas'] as {width?:number;height?:number;mask?:Uint8Array}|undefined;
 const candidate=(width:unknown,height:unknown,mask:unknown,reliefRgba?:Uint8Array|null):SurfaceMineralAtlas39|null=>
  typeof width==='number'&&typeof height==='number'&&mask instanceof Uint8Array&&surfaceAtlasStride39(width,height,mask.length)!==null
   ?{width,height,surfaceClassMask:mask,reliefRgba}:null;
 const base=candidate(raw?.width,raw?.height,raw?.surfaceClassMask,raw?.reliefRgba);
 const detail=candidate(hd?.width,hd?.height,hd?.mask);
 const displayed=detail&&base&&detail.width===base.width&&detail.height===base.height&&detail.surfaceClassMask===base.surfaceClassMask?base:detail??base;
 return {base,displayed,flipY:source?.flipY===true};
}
export function surfaceMineralSamplerFromSource399(source:SurfaceAtlasSource399|null|undefined,vegetation=false){
 const {base,displayed,flipY}=surfaceClassAtlases399(source);
 if(!displayed)return null;
 const sample=createSurfaceMineralSampler39(displayed,vegetation,flipY)!;
 if(!base||base===displayed||!base.reliefRgba)return sample;
 const optical=createSurfaceMineralSampler39(base,false,flipY)!;
 return (x:number,y:number,z:number):SurfaceMineralSample39|null=>{
  const a=sample(x,y,z);return a?{...a,relief:optical(x,y,z)?.relief??.5}:null;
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
/** HF2 — small impact relief. Jittered Cartesian lattice, compact support,
 * no per-parcel craters. Age is a visual erosion proxy, not a dated event.
 * The support radius stays within the cell, so no jump at a cell boundary. */
export function lunarSecondaryImpact39(x:number,y:number,z:number,seed:number,chance:number,erosion:number):number{
 const a=Math.round(x),b=Math.round(y),c=Math.round(z);
 if(hash(a,b,c,seed)>chance)return 0;
 const jitter=(k:number)=>(hash(a,b,c,seed+k)-.5)*.10;
 const radius=.20+.13*hash(a,b,c,seed+7);
 const d=Math.hypot(x-a-jitter(11),y-b-jitter(13),z-c-jitter(17))/radius;
 if(d>=1.20)return 0;
 const age=clamp(.76*hash(a,b,c,seed+21)+.36*erosion);
 const floor=1-smooth(.25+.18*age,.87,d);
 const rim=smooth(.68-.12*age,.96,d)*(1-smooth(.96,1.20,d));
 const peak=(1-smooth(0,.23,d))*(1-age)*.08;
 return (.20*(1-.65*age)*rim-.70*(1-.70*age)*floor+peak);
}
/** HF2R1: unresolved fossil basins, smaller than the primary orbital
 * catalogue. A compact, rounded bowl and a broad, partially buried rim;
 * neither new orbital marks nor inferred physical ages. The support stays
 * strictly inside its Cartesian cell, so neighbouring parcels agree. */
export function lunarFossilImpact39(x:number,y:number,z:number,seed:number,chance:number):number{
 if(chance<=0)return 0;
 const a=Math.round(x),b=Math.round(y),c=Math.round(z);
 if(hash(a,b,c,seed)>chance)return 0;
 const jitter=(k:number)=>(hash(a,b,c,seed+k)-.5)*.10;
 const radius=.20+.105*hash(a,b,c,seed+7);
 const dx=x-a-jitter(11),dy=y-b-jitter(13),dz=z-c-jitter(17);
 const d=Math.hypot(dx,dy,dz)/radius;
 if(d>=1.30)return 0;
 const age=.65+.35*hash(a,b,c,seed+21);
 const bowl=1-smooth(.22,.96,d);
 const rim=smooth(.64,.98,d)*(1-smooth(.98,1.30,d));
 // Low, asymmetric relic rim; no narrow spikes or hard cutoffs.
 const rimWear=.66+.34*noise(x*3.1,y*3.1,z*3.1,seed+41);
 return (.18*rim*rimWear-.50*bowl)*(1-.42*age);
}
/** HF2R2: at most one equatorial texel of the canonical 1024-column lunar
 * atlas in diameter (the widest secondary support is .792 of a cell;
 * fossil support is .793). This is a conservative angular presentation
 * budget, not the physical resolving power of an observer. */
export function lunarUnresolvedImpactScale39(radiusKm:number):number{
 return Math.max(Number.MIN_VALUE,radiusKm*2*Math.PI/1024);
}
/** Signed local geometry is enabled only on globally dry lunar surfaces.
 * Do not change the existing water datum, bed topology or sea level. */
export function lunarDryDatumEnabled39(p:SurfaceGeologyProfile39|undefined):boolean{
 return !!p?.lunar39&&p.lunar39.surfaceLiquid01===0;
}
export interface LunarSettlementDatum39 extends SurfaceGeologySettlement39 {
 readonly elevationMeters:number;
}
/** Choose a body-fixed presentation datum, identical for all parcels of a
 * dry moon. The mean is invariant to site iteration order to floating point
 * precision. It removes the arbitrary positive offset, not crater shape.
 * Colonies never change sampleSurfaceGeology39 or any physical coordinates. */
export function lunarBodyDatum39(p:SurfaceGeologyProfile39,sites:readonly LunarSettlementDatum39[]):number{
 const valid=sites.filter(s=>Number.isFinite(s.elevationMeters)&&Number.isFinite(s.footprintAngle)&&s.footprintAngle>0);
 if(!valid.length)return .62*p.reliefMeters;
 const heights=valid.map(s=>s.elevationMeters).sort((a,b)=>a-b);
 return heights.reduce((sum,h)=>sum+h,0)/heights.length;
}
/** A shared, broad vertical reference adjustment for additional settlements
 * at different altitudes. Inside its plateau it is a constant, so natural
 * gradients and crater dimensions are preserved. The nearest grading zones
 * blend smoothly instead of introducing a step. Only the residual relief is
 * attenuated by the existing engineering mask. */
export function lunarLocalDatum39(x:number,y:number,z:number,bodyDatum:number,sites:readonly LunarSettlementDatum39[]):number{
 const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return bodyDatum;
 x/=l;y/=l;z/=l;
 let weighted=0,total=0,maxWeight=0;
 for(const site of sites){
  if(!Number.isFinite(site.elevationMeters)||!Number.isFinite(site.footprintAngle)||site.footprintAngle<=0)continue;
  const d=Math.hypot(x-site.x,y-site.y,z-site.z)/site.footprintAngle;
  if(!Number.isFinite(d)||d>=200)continue;
  const weight=1-smooth(64,200,d);
  weighted+=weight*site.elevationMeters;total+=weight;maxWeight=Math.max(maxWeight,weight);
 }
 return total>0?mix(bodyDatum,weighted/total,maxWeight):bodyDatum;
}
/** Only dry lunar patches use a signed displacement. HF3's native-globe
 * cut already hides the original sphere in the replaced region. At the
 * outer overlap the displacement must go to zero before the globe resumes. */
export function lunarSignedHeightScene39(elevationMeters:number,datumMeters:number,p:SurfaceGeologyProfile39,radiusScene:number):number{
 return (elevationMeters-datumMeters)*radiusScene/(p.radiusKm*1000);
}

function sampleLunarGeology39(p:SurfaceGeologyProfile39,x:number,y:number,z:number,atlas?:SurfaceMineralSample39|null):SurfaceGeologySample39{
 const lunar=p.lunar39!,r=p.radiusKm;
 const orbit=lunar.orbital?.(x/r,y/r,z/r);
 const wave=(km:number,offset:number)=>{const d=Math.min(km,Math.max(.001,r*.55));return noise(x/d,y/d,z/d,p.seed+offset);};
 const broad=wave(180,113),plain=wave(70,19),hill=wave(24,229),fine=wave(6,331);
 const rolling=wave(85,1019),mid=wave(12,1049),regolith=wave(2.4,1091);
 const foothills=wave(38,1217),meso=wave(17,1249),rollingDetail=wave(9,1291);
 // Scaled rolling hills keep small moons from collapsing into one smooth
 // long-wavelength field when all kilometre bands reach the radius cap.
 const smallBody=1-smooth(25,500,r);
 const smallHills=smallBody*(.43*(wave(r*.065,1307)-.5)+.20*(wave(r*.027,1321)-.5));
 const localIce=atlas?.ice??orbit?.iceMask01??p.ice01;
 const renewed=clamp(orbit?.renewed01??(.25+.45*p.activity01));
 const crater=clamp(-(orbit?.crater01??0),-1,1);
 const bowl=Math.max(0,-crater),rim=Math.max(0,crater);
 const scarp=clamp(orbit?.scarp01??0),fracture=clamp(orbit?.fracture01??0);
 const province=clamp(orbit?.province01??plain);
 const terrain=clamp(orbit?.terrain01??broad);
 const reliefProxy=clamp(orbit?.relief01??broad);
 // Region-scale plains remain quiet; even exposed old uplands have
 // rounded noise rather than the previous rectified high-frequency ridges.
 const upland=smooth(.23,.77,.55*plain+.45*province);
 const microRoughness=clamp((.32+.68*upland)*(1-.49*renewed)*(1-.55*bowl)*(1-.32*localIce));
 // HF2R2: the D.3 catalogue is the only source of resolved circular impacts.
 // Local-only impacts cannot grow into a second macro-geography. Fixed
 // angular budget, independent of the current texture LOD or parcel size.
 const maxUnresolved=lunarUnresolvedImpactScale39(r);
 const secondaryScale=Math.min(9,Math.max(.001,r*.075),maxUnresolved),tinyScale=Math.min(2.2,Math.max(.001,r*.025),maxUnresolved*.45);
 const retention=p.craterChance01*(1-.65*renewed)*(1-.42*localIce);
 const secondary=lunarSecondaryImpact39(x/secondaryScale,y/secondaryScale,z/secondaryScale,p.seed+719,retention,p.erosion01+renewed*.30);
 const tiny=lunarSecondaryImpact39(x/tinyScale,y/tinyScale,z/tinyScale,p.seed+823,retention*.8,p.erosion01+renewed*.30);
 // Secondary depth scales with diameter, not the global relief amplitude.
 const smallMeters=secondary*secondaryScale*1000*.023+tiny*tinyScale*1000*.020;
 const fossilScale=Math.min(34,Math.max(.001,r*.06),maxUnresolved);
 const fossil=lunarFossilImpact39(x/fossilScale,y/fossilScale,z/fossilScale,p.seed+1151,
   p.craterChance01*(1-.82*renewed)*(1-.58*localIce));
 // Preserve the dominant D.3 impact floor/rim: small unresolved relics
 // never replace the primary catalogue's geography.
 const fossilMeters=fossil*fossilScale*1000*.012*(1-.65*Math.max(bowl,rim));
 const volcanicScale=Math.min(100,r*.35,maxUnresolved);
 // With a canonical orbital sampler, don't introduce a second large
 // independent caldera: use the already rendered volcanic/tectonic field.
 const volcanic=orbit?(p.volcanism01>0?clamp((orbit.molten01??0)*.62+scarp*p.volcanism01*.30):0):
   impact(x/volcanicScale,y/volcanicScale,z/volcanicScale,p.seed+929,p.volcanism01*.72,true);
 // Keep broad D.3 basins, rims, and resurfaced plains; fine relief is a
 // perturbation with a small physical amplitude. No low-gravity ridge multiplier.
 const ridge=clamp(.60*scarp+.24*fracture+.16*rim);
 const craterRelief=orbit?.impactRelief01??(-.28*bowl+.21*rim);
 const macro=.62+.19*(terrain-.5)+(orbit?.impactRelief01===undefined ? .14*(reliefProxy-.5) : 0)+.065*(province-.5)
   +(.13*(rolling-.5)+.095*(foothills-.5))*(1-.50*bowl)+craterRelief+.12*scarp*p.activity01+.09*fracture*localIce+.24*volcanic;
 // Rounded mesorelief, not a return to the planetary ridge recipe. The
 // fine band is deliberately weaker than the middle and broad bands.
 const micro=microRoughness*(.235*(hill-.5)+.16*(meso-.5)+.15*(mid-.5)+.09*(rollingDetail-.5)+.085*(fine-.5)+.026*(regolith-.5)+smallHills);
 const elevationMeters=clamp(macro+micro+(smallMeters+fossilMeters)/p.reliefMeters,0,1.25)*p.reliefMeters;
 const rock=clamp(.22+.24*ridge+.20*rim+.13*(orbit?.ejecta01??0)+.16*volcanic+.12*(fine-.5)+.045*(regolith-.5)-.16*bowl-.12*renewed-.12*localIce);
 const sediment=clamp(.74-.52*rock+.14*bowl+.08*renewed);
 return {elevationMeters,rock,sediment,ridge,slope:clamp(.26*microRoughness+.32*ridge+.19*rim+.16*volcanic),
  crater:crater+secondary*.20+tiny*.05+fossil*.12,volcanic,...(orbit?{primaryCrater01:crater}:{})};
}
/** Unit direction in the native body frame. No region ID, LOD, local origin,
 * footprint, current time, or camera enters this sampler. */
export function sampleSurfaceGeology39(p:SurfaceGeologyProfile39,x:number,y:number,z:number,atlas?:SurfaceMineralSample39|null):SurfaceGeologySample39|null{
 const l=Math.hypot(x,y,z);if(!Number.isFinite(l)||l<=0)return null;
 x=x/l*p.radiusKm;y=y/l*p.radiusKm;z=z/l*p.radiusKm;
 if(p.lunar39)return sampleLunarGeology39(p,x,y,z,atlas);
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
 * of body radius, with a uniform gain (not per-vertex clipping). HF2 uses
 * a separate lunar gain and cap, rebalanced in HF2R1. Not a scientific elevation. */
export function surfaceGeologyVisualGain39(p:SurfaceGeologyProfile39):number{
 // Tiny moons need a tighter radial cap; do not make a new rugged
 // landscape dominate their existing native irregular shape.
 const lunarCap=mix(.014,.0175,smooth(10,120,p.radiusKm));
 return p.lunar39?Math.min(1.75,(p.radiusKm*1000*lunarCap)/(p.reliefMeters*1.65)):
  Math.min(3.5,(p.radiusKm*1000*.025)/(p.reliefMeters*1.65));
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
