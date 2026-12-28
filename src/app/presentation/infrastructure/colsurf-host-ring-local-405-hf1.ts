import {hostSkyProjectionHF1,type HostSkyLayerExtentHF1} from './colsurf-hostvis-hf1-optics';
import type {HF4RingBand} from './colsurf-ringvis1-hf4-optics';
import {viscorbMoonOrbitPresentationScaleV1,type ViscorbLocalOrbitLayoutV1} from '../system/viscorb-local-orbit-projection';
import type {HF11R1Vector} from './colsurf-n2-hf11r1-host-projection';

export const HOST_RING_BLEND_OUTER_405_HF1=1.25;
export interface HostRingProjection405HF1 {
  readonly distance:number;readonly scale:number;readonly included:readonly boolean[];
  readonly local405HF1?:boolean;
  readonly ficheReference405HF2?:boolean;
}
/** An observer inside the ring envelope is not outside the system. Keep
 * native planet radii and a single similarity transform of the whole host.
 * Outside, return to the approved HOSTVIS reconstruction continuously. */
export function hostRingProjection405HF1(near:number,skyDistance:number,angle:number,nativeRadius:number,
  coreExtent:number,layers:readonly HostSkyLayerExtentHF1[],physicalDistance:number|undefined,naturalOuter:number|undefined,ficheDistance405HF2?:number):HostRingProjection405HF1|null{
  const legacy=hostSkyProjectionHF1(near,skyDistance,angle,nativeRadius,coreExtent,layers);
  // The fiche uses a separate scale for the orbit centres and the host/rings.
  // Reconstruct that observer only for presentation; never replace the
  // physical distance of HF14, HF16, HF5R5 or SkyModel.
  const ficheValid=ficheDistance405HF2!==undefined&&Number.isFinite(ficheDistance405HF2)&&ficheDistance405HF2>coreExtent;
  const reference=ficheValid?ficheDistance405HF2:physicalDistance;
  if(!legacy||physicalDistance===undefined||!Number.isFinite(physicalDistance)||physicalDistance<=coreExtent||
    reference===undefined||naturalOuter===undefined||!Number.isFinite(reference)||
    !Number.isFinite(naturalOuter)||naturalOuter<=coreExtent||reference<=coreExtent||
    reference>=HOST_RING_BLEND_OUTER_405_HF1*naturalOuter)return legacy;
  const t=Math.max(0,Math.min(1,(reference/naturalOuter-1)/(HOST_RING_BLEND_OUTER_405_HF1-1)));
  const blend=t*t*(3-2*t);
  const exterior=legacy.distance/legacy.scale;
  const d=reference+(exterior-reference)*blend;
  const extent=Math.max(coreExtent,...layers.map((layer,i)=>legacy.included[i]?layer.extentRadius:0));
  const scale=.97*skyDistance/(d+extent);
  if(!(d>coreExtent&&scale>0&&Number.isFinite(scale)))return legacy;
  return {distance:d*scale,scale,included:legacy.included,local405HF1:true,...(ficheValid?{ficheReference405HF2:true}:{})};
}

/** Convert the physical observer distance into the very same radius units
 * used by the fiche (orbit scene scale / drawn planet radius). Both the
 * centre and the small physical surface offset receive the same similarity.
 * Reject the entire orbit if its conservative periapsis could intersect the
 * optically enlarged globe; do not jump between references every revolution.
 */
export function hostRingFicheDistance405HF2(layout:ViscorbLocalOrbitLayoutV1|null,
  physicalDistance:number,periapsis:number,observerRadius:number,coreExtent:number):number|undefined{
  if(!layout||![physicalDistance,periapsis,observerRadius,coreExtent].every(Number.isFinite)||
    physicalDistance<=coreExtent||periapsis<=0||observerRadius<0||coreExtent<=0)return undefined;
  const factor=viscorbMoonOrbitPresentationScaleV1(layout);
  if(!Number.isFinite(factor)||factor<=0||(periapsis-observerRadius)*factor<=coreExtent)return undefined;
  const distance=physicalDistance*factor;
  return Number.isFinite(distance)&&distance>coreExtent?distance:undefined;
}

/** Minimum distance to the finite thin annuli (including gaps). The radial
 * coordinate is in the tilted equatorial plane, not the lunar orbital plane. */
export function hostRingObserver405HF1(observer:HF11R1Vector,normal:HF11R1Vector,bands:readonly Pick<HF4RingBand,'inner'|'outer'>[]){
  const n=Math.hypot(normal.x,normal.y,normal.z);
  if(!(n>0)||![n,observer.x,observer.y,observer.z].every(Number.isFinite)||!bands.length)return null;
  const height=(observer.x*normal.x+observer.y*normal.y+observer.z*normal.z)/n;
  const radial=Math.hypot(observer.x-height*normal.x/n,observer.y-height*normal.y/n,observer.z-height*normal.z/n);
  let nearest=Infinity,bandIndex:number|null=null,inner=Infinity,outer=0;
  for(const [i,band] of bands.entries()){
    if(!Number.isFinite(band.inner)||!Number.isFinite(band.outer)||band.inner<0||band.outer<=band.inner)continue;
    inner=Math.min(inner,band.inner);outer=Math.max(outer,band.outer);
    const delta=Math.max(0,band.inner-radial,radial-band.outer);
    nearest=Math.min(nearest,Math.hypot(height,delta));
    if(delta===0&&bandIndex===null)bandIndex=i+1;
  }
  if(!Number.isFinite(nearest))return null;
  return {height,radial,nearest,bandIndex,region:bandIndex!==null?'band':radial<inner?'inner':radial>outer?'outer':'gap'} as const;
}

/** Only the isolated host sky pass may reduce its near clip. Do not touch
 * the observer/terrain camera. The finite floor avoids zero near or an
 * unbounded depth ratio for an eye exactly in the mathematical ring plane. */
export function hostRingNear405HF1(cameraNear:number,skyDistance:number,scale:number,nearest:number):number{
  if(![cameraNear,skyDistance,scale,nearest].every(Number.isFinite)||cameraNear<=0||skyDistance<=cameraNear||scale<=0||nearest<0)return cameraNear;
  return Math.min(cameraNear,Math.max(skyDistance*1e-7,nearest*scale*.1));
}
