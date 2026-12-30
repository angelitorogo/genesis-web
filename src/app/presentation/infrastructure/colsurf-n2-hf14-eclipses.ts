import type {SkyStellarGeometry403} from '../../simulation/astronomy/sky-stellar-403';
import {hf14Eclipse,type HF14Vector,type HF14Disc,type HF14Eclipse} from '../../simulation/astronomy/sky-eclipse-4014';
export {hf14Eclipse,type HF14Vector,type HF14Disc,type HF14Eclipse,type HF14EclipseKind} from '../../simulation/astronomy/sky-eclipse-4014';
const clamp=(x:number,lo=0,hi=1)=>Math.max(lo,Math.min(hi,x));
const norm=(a:HF14Vector)=>Math.hypot(a.x,a.y,a.z);
const unit=(a:HF14Vector):HF14Vector|null=>{const n=norm(a);return n>0&&Number.isFinite(n)?{x:a.x/n,y:a.y/n,z:a.z/n}:null;};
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
