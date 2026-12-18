import {createSurfaceMineralSampler39,surfaceAtlasStride39,type SurfaceGeologyProfile39,type SurfaceMineralSample39,type SurfaceMineralAtlas39} from './surface-global-geology-39';

/** Visual reconstruction, never a new measured volcano or geological event.
 * Body-fixed kilometres; the orbital class-6 atlas is the authority. */
const unit=(v:number)=>Math.max(0,Math.min(1,v));
const smooth=(a:number,b:number,v:number)=>{const t=unit((v-a)/(b-a));return t*t*(3-2*t);};
function hash(x:number,y:number,z:number,seed:number):number{
 let h=Math.imul(x,0x1b873593)^Math.imul(y,0x85ebca6b)^Math.imul(z,0xc2b2ae35)^seed;
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);
 return ((h^(h>>>16))>>>0)/4294967295;
}
export interface Volsurf1Sample {
 readonly xKm:number;readonly yKm:number;readonly zKm:number;
 readonly province:number;readonly heat:number;readonly heightMeters:number;
 readonly vent:number;readonly slope:number;
}
export function volsurf1Eligible(p:SurfaceGeologyProfile39|undefined,mask:Uint8Array|undefined,moon:boolean):boolean{
 return !!p&&!moon&&!p.lunar39&&!!mask&&(mask.includes(6)||
  (p.volcanicHostVOLSURF1===true&&(mask.includes(3)||mask.includes(4))));
}
/** Sample the atlas actually displayed by the native sphere. The base mask
 * uses row order in CPU memory, not GPU UV.v when the texture is flipped.
 * The retained HD class atlas shares the refined albedo's exact geography.
 * This adapter is scoped to volcanism; no existing hydrology is rewritten. */
export function volsurf1Atlas(source:{readonly userData:Readonly<Record<string,unknown>>;readonly flipY?:boolean}|null|undefined){
 if(!source)return null;
 const base=source.userData['genesisSolidSurfaceSourceVISSURF1'] as Partial<SurfaceMineralAtlas39>|undefined;
 const hd=source.userData['genesisAqua1ClassAtlas'] as {width?:number;height?:number;mask?:Uint8Array}|undefined;
 const candidate=(w:unknown,h:unknown,m:unknown):SurfaceMineralAtlas39|null=>
  typeof w==='number'&&typeof h==='number'&&m instanceof Uint8Array&&surfaceAtlasStride39(w,h,m.length)!==null?{width:w,height:h,surfaceClassMask:m}:null;
 const atlas=candidate(hd?.width,hd?.height,hd?.mask)??candidate(base?.width,base?.height,base?.surfaceClassMask);
 if(!atlas)return null;
 const sample=createSurfaceMineralSampler39(atlas,true)!;
 return {mask:atlas.surfaceClassMask,sample:(x:number,y:number,z:number)=>sample(x,source.flipY?-y:y,z)};
}
/** Shared optical eligibility and heat potential, also used by the map.
 * These are visual reconstruction weights, not a measured lava coverage. */
export function volsurf1Province(atlas:SurfaceMineralSample39|null|undefined):number|null{
 if(!atlas||![atlas.volcanic,atlas.ice,atlas.liquid].every(Number.isFinite))return null;
 return smooth(.18,.72,atlas.volcanic)*(1-smooth(.02,.30,atlas.ice))*(1-smooth(.01,.20,atlas.liquid));
}
/** Class 6 remains the sole authority for molten material. The explicit
 * volcanic planet type also allows weathered basalt on other dry mineral land.
 * This is a reconstruction of past activity, never new active coverage. */
export function volsurf1TerrainProvince(p:SurfaceGeologyProfile39,atlas:SurfaceMineralSample39|null|undefined):number|null{
 const primary=volsurf1Province(atlas);
 if(primary===null||!atlas||p.lunar39)return null;
 const dry=(1-smooth(.02,.30,atlas.ice))*(1-smooth(.01,.20,atlas.liquid));
 const barren=1-smooth(.01,.18,Number.isFinite(atlas.vegetation)?atlas.vegetation!:0);
 const ancient=p.volcanicHostVOLSURF1===true?.88*dry:0;
 return Math.max(primary,ancient)*barren;
}
export function volsurf1Heat(p:SurfaceGeologyProfile39):number{
 return unit((p.volcanism01-.58)/.42);
}
/** Cell supports never cross their boundaries. Centres, radii, age and shape
 * depend only on the body's seed, never on a selected parcel or a camera. */
function cone(x:number,y:number,z:number,spacing:number,seed:number,activity:number,scale:number):readonly [number,number]{
 x/=spacing;y/=spacing;z/=spacing;
 const a=Math.round(x),b=Math.round(y),c=Math.round(z);
 if(hash(a,b,c,seed)>.65+.34*activity)return [0,0];
 const j=(salt:number)=>(hash(a,b,c,seed+salt)-.5)*.07;
 const radius=.30+.10*hash(a,b,c,seed+7);
 const d=Math.hypot(x-a-j(11),y-b-j(13),z-c-j(17))/radius;
 if(d>=1.12)return [0,0];
 const age=hash(a,b,c,seed+29),shield=hash(a,b,c,seed+43);
 const coneHeight=Math.pow(1-smooth(.02,1.12,d),.7+shield*1.1);
 const crater=1-smooth(.12+.10*shield,.36+.13*shield,d);
 const rim=smooth(.21,.36,d)*(1-smooth(.36,.57,d));
 // A real raised edifice with a depressed summit, not a second floating mesh.
 const shape=Math.max(0,coneHeight-(.38+.25*shield)*crater+.13*rim);
 return [shape*scale*(.48+.52*(1-age)),crater*(1-.45*age)];
}
export function sampleVolsurf1(p:SurfaceGeologyProfile39,atlas:SurfaceMineralSample39|null|undefined,x:number,y:number,z:number,slope:number):Volsurf1Sample|null{
 if(!atlas||p.lunar39||![x,y,z,slope,atlas.volcanic,atlas.ice,atlas.liquid,p.radiusKm].every(Number.isFinite)||p.radiusKm<=0)return null;
 const province=volsurf1TerrainProvince(p,atlas)??0;
 const len=Math.hypot(x,y,z);if(province<=0||len<=0||!Number.isFinite(len))return null;
 const k=p.radiusKm/len;
 const xKm=x*k,yKm=y*k,zKm=z*k;
 const activity=unit(p.volcanism01);
 const primary=volsurf1Province(atlas)??0;
 // Keep thermal eligibility independent of the enlarged ancient terrain.
 const heat=volsurf1Heat(p)*Math.min(1,primary/province);
 // The same threshold as D.4c orbital emissive atlas. No global lava on
 // merely oxidised or dormant land. Macro terrain is a bounded addition.
 const base=Math.min(1800,p.reliefMeters*.36,p.radiusKm*1000*.0012);
 const a=cone(xKm,yKm,zKm,Math.min(84,p.radiusKm*.16),p.seed+811,activity,base);
 const b=cone(xKm,yKm,zKm,Math.min(29,p.radiusKm*.065),p.seed+1139,activity,base*.48);
 return {xKm,yKm,zKm,province,heat,heightMeters:province*Math.min(2500,a[0]+b[0]),vent:Math.max(a[1],b[1]),slope:unit(slope)};
}
/** Exclude roads, settlements, river beds, water and the native rim. */
export function volsurf1Weight(sample:Volsurf1Sample|null|undefined,clearance:number,boundary:number,dry:boolean):number{
 return sample&&dry?sample.province*unit(clearance)*unit(boundary):0;
}
