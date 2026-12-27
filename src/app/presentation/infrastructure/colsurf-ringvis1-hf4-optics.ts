/** RINGVIS.1-HF4 — CPU optical queries; no Three.js, scene state or persisted science. */
import {hf14Eclipse,type HF14Vector,type HF14Disc,type HF14SourceState,type HF14BodyGeometry} from './colsurf-n2-hf14-eclipses';
import {acquireRingProfileRINGVIS1,RINGVIS1_MAX_TAU,ringTransmissionRINGVIS1} from '../system/system-scene-ring-profile-ringvis1';
import type {SystemSceneRingBandSpecV1} from '../system/system-scene-ring-bands-ringvis1-hf2';
import type {SystemScenePlanetRingPresentationV1} from '../system/system-scene-planet-special-presentation';

export interface HF4RingBand {readonly inner:number;readonly outer:number;readonly profile:Uint8Array}
export interface HF4RingPlane {
  /** Observer-relative centre and ray limit use the same units (host radii). */
  readonly centre:HF14Vector;readonly normal:HF14Vector;readonly bands:readonly HF4RingBand[];
}
export interface HF4RingRay {readonly region:'outside'|'gap'|'band'|'parallel';readonly transmission:number;readonly tau:number;readonly radius:number|null}
const dot=(a:HF14Vector,b:HF14Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const norm=(a:HF14Vector)=>Math.hypot(a.x,a.y,a.z);
const unit=(a:HF14Vector):HF14Vector|null=>{const n=norm(a);return n>0&&Number.isFinite(n)?{x:a.x/n,y:a.y/n,z:a.z/n}:null;};
const cross=(a:HF14Vector,b:HF14Vector):HF14Vector=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const clear=(region:HF4RingRay['region']='outside',radius:number|null=null):HF4RingRay=>({region,transmission:1,tau:0,radius});

/** Retain the same immutable byte profiles as the material; built once per host. */
export function hf4RingBands(rings:SystemScenePlanetRingPresentationV1,bands:readonly SystemSceneRingBandSpecV1[]):readonly HF4RingBand[]{
  return bands.map((band,ordinal)=>({inner:band.innerRadiusPlanetRadii,outer:band.outerRadiusPlanetRadii,
    profile:acquireRingProfileRINGVIS1({seed:rings.presentationSeedUint32,ordinal,opacity:band.opacity01,
      ice:rings.iceFraction01,dust:rings.dustFraction01,inner:band.innerRadiusPlanetRadii,outer:band.outerRadiusPlanetRadii})}));
}

/** Actual GL linear sampling at texel centres, base mip level. */
export function hf4RingTau(band:HF4RingBand,radius:number):number{
  const count=band.profile.length/4;
  if(!Number.isFinite(radius)||!(band.outer>band.inner)||count<1||!Number.isInteger(count)||radius<band.inner||radius>band.outer)return 0;
  const x=Math.max(0,Math.min(count-1,clamp((radius-band.inner)/(band.outer-band.inner))*count-.5));
  const i=Math.floor(x),j=Math.min(count-1,i+1),f=x-i;
  return ((band.profile[4*i+3]??0)*(1-f)+(band.profile[4*j+3]??0)*f)*RINGVIS1_MAX_TAU/255;
}

/** Thin annulus, no invented thickness. A coplanar ray is unresolved and
 * left to the actual rasterized rings; never turn it into an opaque wall. */
export function hf4RingRay(plane:HF4RingPlane,ray:HF14Vector,maxDistance=Infinity):HF4RingRay{
  const n=unit(plane.normal),d=unit(ray);
  if(!n||!d||!Number.isFinite(norm(plane.centre))||!(maxDistance>0)||!plane.bands.length)return clear();
  const mu=dot(n,d);
  if(Math.abs(mu)<1e-12)return clear('parallel');
  const t=dot(n,plane.centre)/mu;
  if(!(t>0&&t<maxDistance)||!Number.isFinite(t))return clear();
  const hit={x:d.x*t-plane.centre.x,y:d.y*t-plane.centre.y,z:d.z*t-plane.centre.z};
  const r=norm(hit);
  if(!Number.isFinite(r))return clear();
  const b=plane.bands.find(b=>r>=b.inner&&r<=b.outer);
  if(!b)return clear(r>=plane.bands[0]!.inner&&r<=plane.bands[plane.bands.length-1]!.outer?'gap':'outside',r);
  const tau=hf4RingTau(b,r);
  return {region:'band',radius:r,tau,transmission:ringTransmissionRINGVIS1(tau,mu)};
}

/** Equal projected-area deterministic sampling of a finite photosphere.
 * Conditioning on surviving rays prevents double-counting solid/horizon masks.
 * The exact solid eclipse remains the responsibility of HF14/HF16. */
export function hf4RingDisc(plane:HF4RingPlane,star:HF14Disc,maxDistance:number,
  survives?:(ray:HF14Vector)=>boolean):{transmission:number;centre:HF4RingRay;sampleCount:number;bandFraction:number}{
  const centre=hf4RingRay(plane,star.direction,maxDistance),d=unit(star.direction);
  if(!d||!Number.isFinite(star.angularRadius)||star.angularRadius<0||star.angularRadius>=Math.PI/2||!plane.bands.length)return {transmission:1,centre,sampleCount:0,bandFraction:0};
  // Bounding sphere reject, including the angular extent of the photosphere.
  const distance=norm(plane.centre),outer=plane.bands[plane.bands.length-1]!.outer;
  const c=unit(plane.centre);
  if(c&&distance>outer&&Math.atan2(norm(cross(c,d)),dot(c,d))>Math.asin(outer/distance)+star.angularRadius)return {transmission:1,centre,sampleCount:0,bandFraction:0};
  const x=unit(cross(Math.abs(d.z)<.9?{x:0,y:0,z:1}:{x:1,y:0,z:0},d))!,y=cross(d,x);
  const count=star.angularRadius>1e-8?48:1,s=Math.sin(star.angularRadius);
  let sum=0,eligible=0,band=0;
  for(let i=0;i<count;i++){
    const r=count===1?0:s*Math.sqrt((i+.5)/count),a=i*2.399963229728653,xx=r*Math.cos(a),yy=r*Math.sin(a),z=Math.sqrt(1-r*r);
    const ray={x:d.x*z+x.x*xx+y.x*yy,y:d.y*z+x.y*xx+y.y*yy,z:d.z*z+x.z*xx+y.z*yy};
    if(survives&&!survives(ray))continue;
    const result=hf4RingRay(plane,ray,maxDistance);sum+=result.transmission;eligible++;if(result.region==='band')band++;
  }
  return {transmission:eligible?clamp(sum/eligible):1,centre,sampleCount:eligible,bandFraction:eligible?band/eligible:0};
}

/** Actual solid angular radius after HOSTVIS fits the entire ring volume.
 * Inscribed radius is conservative for an oblate sphere: no false total
 * eclipse; the real globe compositor owns the exact noncircular silhouette. */
export function hf4ProjectedSolidAngle(projection:{distance:number;scale:number}|null,solidRadius:number):number{
  if(!projection||!(projection.distance>0&&projection.scale>0&&solidRadius>0)||![projection.distance,projection.scale,solidRadius].every(Number.isFinite))return 0;
  return Math.asin(Math.min(.999999,solidRadius*projection.scale/projection.distance));
}

export function hf4PhysicalRaySurvives(ray:HF14Vector,star:HF14Disc,occluders:readonly HF14Disc[]):boolean{
  return !occluders.some(o=>{if(o.id===star.id||!(o.distance>0&&o.distance<star.distance)||!(o.angularRadius>0&&o.angularRadius<Math.PI/2))return false;
    const d=unit(o.direction);return d!==null&&dot(d,ray)>=Math.cos(o.angularRadius);});
}

/** The compositor already applies the alpha of the rings to all stellar
 * sprites. Never send the physical/ring illumination gain to their opacity. */
export function hf4OpticalStarState(eclipse:HF14SourceState|null|undefined,aboveLegacyHorizon:boolean,nativeTerrain:boolean){
  return {coreVisible:(nativeTerrain||aboveLegacyHorizon)&&(eclipse?.transmission??1)>0,
    haloTransmission:eclipse?.transmission??1};
}

/** Optional HF16 overrides are absent for legacy sources. Consumers retain
 * their existing fallback to the ordinary transmission in that case. */
export interface HF4LocalIllumination {
  readonly transmission01:number;
  readonly directTransmissionHF14:number;
  readonly horizonTransmissionHF16:number|undefined;
  readonly horizonDiffuseHF16?:number;
  readonly diffuseTransmissionHF16?:number;
}

/** Local presentation must agree with the visible solid occultor. Preserve
 * physical and optical eclipse estimates in HF14, but bound local irradiance
 * by both (not their product). The physical ring factor is applied once.
 * Legacy sources retain their original HF14 contract. */
export function hf4LocalIllumination(eclipse:HF14SourceState,external:number|undefined,ringFull=1,ringDirect=1,vacuum=false):HF4LocalIllumination {
  const physical=eclipse.physicalDiscHF4!==undefined;
  const bound=external!==undefined&&Number.isFinite(external)?clamp(external):1;
  const opticalLight=eclipse.lightTransmission403??eclipse.transmission;
  const opticalDirect=eclipse.lightDirectTransmission403??eclipse.directTransmission;
  const full=physical?Math.min(bound,eclipse.physical.transmission,opticalLight)*clamp(ringFull):opticalLight;
  const direct=physical?Math.min(bound,eclipse.physicalHorizonHF4?.conditional??eclipse.physical.directTransmission,
    opticalDirect)*clamp(ringDirect):opticalDirect;
  const horizon=physical?eclipse.physicalHorizonHF4?.available:eclipse.horizonTransmissionHF16;
  return {transmission01:full,directTransmissionHF14:direct,horizonTransmissionHF16:horizon,
    ...(vacuum&&horizon!==undefined?{horizonDiffuseHF16:horizon,diffuseTransmissionHF16:direct}:physical?{diffuseTransmissionHF16:full}:{})};
}

/** Presentation-only correction to planetshine from one source. The physical
 * Lambert estimate remains available for diagnostics. A total occultation by
 * the projected host must not receive the amplified crescent fill of HF11R5.
 * Sibling eclipses and the local terrain do not extinguish host reflection. */
export function hf4HostReflectionTransmission(eclipse:HF14SourceState|null|undefined,
  direction:HF14Vector,host:HF14BodyGeometry|undefined):number {
  if(!host||!eclipse||!eclipse.optical.occultors.includes(host.id))return 1;
  return hf14Eclipse({id:`star:${eclipse.index}`,direction,angularRadius:eclipse.visualRadius,distance:eclipse.distance},
    [{id:host.id,direction:host.direction,angularRadius:host.visualAngle,distance:host.distance}]).transmission;
}
