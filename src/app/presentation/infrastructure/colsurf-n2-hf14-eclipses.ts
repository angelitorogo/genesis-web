import type {SkyStellarGeometry403} from '../../simulation/astronomy/sky-stellar-403';
/** HF14: observer-space angular caps; no camera, Three.js or persistent state.
 * Uniform radiance across the projected stellar disc. Integrate the union of
 * blocked azimuth intervals over equal projected-area rings. */
export interface HF14Vector {readonly x:number;readonly y:number;readonly z:number}
export interface HF14Disc {
  readonly id:string;
  readonly direction:HF14Vector;
  readonly angularRadius:number;
  /** Earth radii, or Infinity for a stellar direction without distance. */
  readonly distance:number;
}
export type HF14EclipseKind='NONE'|'CONTACT'|'PARTIAL'|'ANNULAR'|'TOTAL';
export interface HF14Eclipse {readonly transmission:number;readonly occultors:readonly string[];readonly directTransmission:number;readonly kind:HF14EclipseKind}
const TAU=2*Math.PI;
const clamp=(x:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const dot=(a:HF14Vector,b:HF14Vector)=>a.x*b.x+a.y*b.y+a.z*b.z;
const cross=(a:HF14Vector,b:HF14Vector):HF14Vector=>({x:a.y*b.z-a.z*b.y,y:a.z*b.x-a.x*b.z,z:a.x*b.y-a.y*b.x});
const norm=(a:HF14Vector)=>Math.hypot(a.x,a.y,a.z);
const unit=(a:HF14Vector):HF14Vector|null=>{const n=norm(a);return n>0&&Number.isFinite(n)?{x:a.x/n,y:a.y/n,z:a.z/n}:null;};
const sep=(a:HF14Vector,b:HF14Vector)=>Math.atan2(norm(cross(a,b)),dot(a,b));
interface Cap {readonly d:number;readonly r:number;readonly phi:number}
type Arc=[number,number];
function arcs(cap:Cap,t:number):Arc[]{
  if(cap.d+t<=cap.r)return [[0,TAU]];
  if(Math.abs(cap.d-t)>=cap.r)return [];
  const denom=Math.sin(cap.d)*Math.sin(t);
  if(denom<=0)return cap.d<cap.r?[[0,TAU]]:[];
  // Stable cos(r)-cos(d) even for a distant, sub-arcsecond star.
  const q=(2*Math.sin((cap.d+cap.r)/2)*Math.sin((cap.d-cap.r)/2)+2*Math.cos(cap.d)*Math.sin(t/2)**2)/denom;
  if(q<=-1)return [[0,TAU]];if(q>=1)return [];
  const a=Math.acos(q),lo=cap.phi-a,hi=cap.phi+a;
  if(lo<0)return [[0,hi],[lo+TAU,TAU]];
  if(hi>TAU)return [[lo,TAU],[0,hi-TAU]];
  return [[lo,hi]];
}
function unionLength(caps:readonly Cap[],t:number):number{
  const all=caps.flatMap(c=>arcs(c,t)).sort((a,b)=>a[0]-b[0]);
  let sum=0,end=0;
  for(const [a,b] of all){if(b<=end)continue;sum+=b-Math.max(a,end);end=b;}
  return clamp(sum/TAU);
}
function coverage(radius:number,caps:readonly Cap[]):number{
  const active=caps.filter(c=>c.d<radius+c.r);
  if(!active.length)return 0;
  if(active.some(c=>c.d+radius<=c.r))return 1;
  if(radius===0)return 0;
  const s=Math.sin(radius);
  // Split at each contact; cosine substitution smooths square-root endpoints.
  const points=[0,1];
  for(const c of active)for(const t of [Math.abs(c.d-c.r),c.d+c.r]){
    if(t>0&&t<radius)points.push((Math.sin(t)/s)**2);
  }
  points.sort((a,b)=>a-b);
  let result=0;
  for(let i=1;i<points.length;i++){
    const lo=points[i-1]!,hi=points[i]!;
    if(hi-lo<1e-14)continue;
    // Composite midpoint quadrature in the smoothed coordinate, 64 samples
    // per radial interval. Contact-free and total cases return above in O(n).
    let integral=0,normalizer=0;
    const n=64;
    for(let j=0;j<n;j++){
      const a=Math.PI*(j+.5)/n,w=Math.sin(a);
      const u=lo+(hi-lo)*(1-Math.cos(a))/2;
      integral+=w*unionLength(active,Math.asin(clamp(s*Math.sqrt(u))));normalizer+=w;
    }
    result+=(hi-lo)*integral/normalizer;
  }
  return clamp(result);
}
/** Physical order from the observer, never sky mesh depth. The horizon cap
 * conditions direct transmission on the already-visible part of the disc,
 * so a region behind both horizon and occultor is not counted twice. */
export function hf14Eclipse(star:HF14Disc,occluders:readonly HF14Disc[],up?:HF14Vector):HF14Eclipse{
  const direction=unit(star.direction),r=star.angularRadius;
  if(!direction||!Number.isFinite(r)||r<0||r>=Math.PI/2||!(star.distance>0))return {transmission:1,directTransmission:1,occultors:[],kind:'NONE'};
  const x=unit(cross(Math.abs(direction.z)<.9?{x:0,y:0,z:1}:{x:1,y:0,z:0},direction))!;
  const y=cross(direction,x);
  const cap=(d:HF14Vector,rad:number):Cap=>({d:sep(direction,d),r:rad,phi:(Math.atan2(dot(d,y),dot(d,x))+TAU)%TAU});
  const caps:Cap[]=[],ids:string[]=[];let contact=false;
  for(const body of occluders){
    if(body.id===star.id||!(body.distance>0&&body.distance<star.distance)||!Number.isFinite(body.angularRadius)||body.angularRadius<=0||body.angularRadius>=Math.PI/2)continue;
    const d=unit(body.direction);if(!d)continue;
    const c=cap(d,body.angularRadius);
    if(c.d>=r+c.r){if(Math.abs(c.d-r-c.r)<Math.max(1e-14,r*1e-8))contact=true;continue;}
    caps.push(c);ids.push(body.id);
  }
  const transmission=1-coverage(r,caps);
  let directTransmission=transmission;
  const n=up&&unit(up);
  if(n&&r>0&&transmission>0&&transmission<1&&Math.abs(dot(n,direction))<Math.sin(r)){
    const horizon=cap({x:-n.x,y:-n.y,z:-n.z},Math.PI/2);
    const available=1-coverage(r,[horizon]);
    if(available>1e-8)directTransmission=clamp((1-coverage(r,[horizon,...caps]))/available);
  }
  const kind:HF14EclipseKind=transmission<=1e-12?'TOTAL':transmission>=1-1e-12?(contact?'CONTACT':'NONE'):
    caps.length===1&&caps[0]!.d<caps[0]!.r&&caps[0]!.d+caps[0]!.r<r?'ANNULAR':'PARTIAL';
  return {transmission,directTransmission,occultors:ids,kind};
}
/** The HF5 minimum footprint is an optical PSF. Its reference angular size
 * is fixed at inspection entry for light calculations, independent of zoom. */
export function hf14VisualStarRadius(physical:number,floorPx:number,fovDegrees:number,height:number):number{
  return Math.max(clamp(physical,.0004,.09),Math.atan(Math.tan(fovDegrees*Math.PI/360)*Math.max(2.75,floorPx)/Math.max(2,height)));
}
export function hf14PhysicalStar(direction:HF14Vector,angularRadius:number|undefined,distanceAu:number|undefined,observerEarthRadii?:HF14Vector):Omit<HF14Disc,'id'> & {readonly calibrated:boolean}{
  const u=unit(direction),distance=Number(distanceAu)*149597870.7/6371;
  if(!u||!Number.isFinite(distance)||distance<=0||angularRadius===undefined||!Number.isFinite(angularRadius)||angularRadius<0){
    return {direction,angularRadius:angularRadius!==undefined&&Number.isFinite(angularRadius)&&angularRadius>=0&&angularRadius<Math.PI/2?angularRadius:0,distance:Infinity,calibrated:false};
  }
  const delta={x:u.x*distance-(observerEarthRadii?.x??0),y:u.y*distance-(observerEarthRadii?.y??0),z:u.z*distance-(observerEarthRadii?.z??0)};
  const d=norm(delta),rad=distance*Math.sin(angularRadius);
  if(!(d>rad&&d>0))return {direction,angularRadius,distance,calibrated:false};
  return {direction:delta,angularRadius:Math.asin(clamp(rad/d)),distance:d,calibrated:true};
}

export interface HF14SourceGeometry extends HF14Vector {
  readonly sourceStarId?:string;readonly weight01:number;readonly physicallyResolved?:boolean;
  readonly angularRadiusRadians?:number;readonly distanceAuHF14?:number;readonly transmission01?:number;
  readonly geometry403?:SkyStellarGeometry403;readonly dynamicDirection403?:boolean;
}
export interface HF14BodyGeometry {
  readonly id:string;readonly direction:HF14Vector;readonly visualDirectionHF6?:HF14Vector;readonly physicalAngle:number;readonly visualAngle:number;readonly distance:number;readonly physicalOnly403?:boolean;
}
export interface HF14SourceState {
  readonly index:number;readonly id:string;readonly physical:HF14Eclipse;readonly optical:HF14Eclipse;
  readonly physicalCalibrated:boolean;readonly physicalRadius:number;readonly visualRadius:number;
  readonly transmission:number;readonly directTransmission:number;readonly distance:number;
  readonly horizonTransmissionHF16?:number;
  readonly lightTransmission403?:number;readonly lightDirectTransmission403?:number;
  /** HF4: independent calibrated physical photosphere and horizon. */
  readonly physicalDiscHF4?:HF14Disc;
  readonly physicalOccludersHF4?:readonly HF14Disc[];
  readonly physicalHorizonHF4?:{available:number;conditional:number};
}
/** Compute both geometries once per frame. External transmission is a legacy
 * upper bound, not an additional multiplier for the same occultation. */
export function hf14Snapshot(sources:readonly HF14SourceGeometry[],bodies:readonly HF14BodyGeometry[],up:HF14Vector,
  visualRadii:readonly number[],observerEarthRadii?:HF14Vector,
  topographicHorizonHF16?:(star:HF14Disc,occluders:readonly HF14Disc[],opticalTransmission:number)=>{available:number;conditional:number},
  physicalLightingHF4=false,
):readonly (HF14SourceState|null)[]{
  const physicalStars=sources.map((source,i)=>{
    const geometry=source.geometry403;
    if(geometry&&geometry.angularRadius!==null&&Number.isFinite(geometry.angularRadius)&&geometry.angularRadius>=0&&geometry.angularRadius<Math.PI/2&&
      Number.isFinite(geometry.distanceAu)&&geometry.distanceAu>0&&unit(geometry.direction)){
      // 40.2 already subtracted the observer: never apply parallax twice.
      return {id:`star:${i}`,direction:geometry.direction,angularRadius:geometry.angularRadius,
        distance:geometry.distanceAu*149597870.7/6371,calibrated:true};
    }
    return {id:`star:${i}`,...hf14PhysicalStar(source,source.angularRadiusRadians,source.distanceAuHF14,observerEarthRadii)};
  });
  const visualStars=sources.map((source,i):HF14Disc=>({id:`star:${i}`,direction:source,angularRadius:visualRadii[i]??.0004,distance:physicalStars[i]!.distance}));
  const valid=(source:HF14SourceGeometry)=>source.physicallyResolved!==false&&Number.isFinite(source.weight01)&&source.weight01>0&&unit(source)!==null;
  const physicalBodies=bodies.map(b=>({id:b.id,direction:b.direction,angularRadius:b.physicalAngle,distance:b.distance}));
  const visualBodies=bodies.filter(b=>!b.physicalOnly403).map(b=>({id:b.id,direction:b.visualDirectionHF6??b.direction,angularRadius:b.visualAngle,distance:b.distance}));
  return sources.map((source,index)=>{
    if(!valid(source))return null;
    const p=physicalStars[index]!,v=visualStars[index]!;
    const physicalOccluders=[...physicalBodies,...physicalStars.filter((s,i)=>p.calibrated&&s.calibrated&&
      (valid(sources[i]!)||(sources[i]!.geometry403!==undefined&&sources[i]!.physicallyResolved!==false)))];
    const physical=hf14Eclipse(p,physicalOccluders,up);
    const visualOccluders=[...visualBodies,...visualStars.filter((s,i)=>p.calibrated&&physicalStars[i]!.calibrated&&valid(sources[i]!))];
    const optical=hf14Eclipse(v,visualOccluders,up);
    // HF16 integrates the union of terrain and occultor coverage, then
    // conditions the eclipse on the still-visible photosphere. Never count
    // an already terrain-blocked patch of the stellar disc twice.
    // A magnified stellar PSF may overlap another PSF without a physical eclipse.
    // Keep that overlap for compositing, but only real stellar discs reduce
    // energy in the new dynamic field. Preserve the approved moon/host mask.
    const horizon=topographicHorizonHF16?.(v,visualOccluders,optical.transmission);
    const separateStellarMask=source.dynamicDirection403&&optical.occultors.some(id=>id.startsWith('star:'));
    const lightOptical=separateStellarMask?hf14Eclipse(v,visualBodies,up):optical;
    const lightHorizon=separateStellarMask?topographicHorizonHF16?.(v,visualBodies,lightOptical.transmission):horizon;
    const usePhysical=(physicalLightingHF4||source.dynamicDirection403===true||physical.occultors.some(id=>bodies.some(b=>b.physicalOnly403&&b.id===id)))&&p.calibrated;
    const physicalHorizon=usePhysical?topographicHorizonHF16?.(p,physicalOccluders,physical.transmission):undefined;
    const external=Number.isFinite(source.transmission01)?clamp(source.transmission01!):1;
    return {index,id:source.sourceStarId??String(index+1),physical,optical,physicalCalibrated:p.calibrated,
      physicalRadius:p.angularRadius,visualRadius:v.angularRadius,distance:p.distance,
      transmission:Math.min(external,optical.transmission),
      directTransmission:Math.min(external,horizon?.conditional??optical.directTransmission),
      ...(separateStellarMask?{lightTransmission403:Math.min(external,lightOptical.transmission),
        lightDirectTransmission403:Math.min(external,lightHorizon?.conditional??lightOptical.directTransmission)}:{}),
      ...(horizon?{horizonTransmissionHF16:clamp(horizon.available)}:{}),
      ...(usePhysical?{physicalDiscHF4:p,physicalOccludersHF4:physicalOccluders,...(physicalHorizon?{physicalHorizonHF4:physicalHorizon}:{})}:{})};
  });
}
