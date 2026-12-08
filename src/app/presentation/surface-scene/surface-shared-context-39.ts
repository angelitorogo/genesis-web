import {surfaceDirection39,type SurfaceCoordinate39} from './surface-coordinates-39';

/** A single inspection clock; camera, render mode and entry point are not inputs. */
export interface SurfaceInspectionClock39 {
  readonly elapsed:number;
  readonly speedIndex:number;
  readonly direction:-1|1;
  readonly paused:boolean;
}

/** Coordinates have already been canonicalized (including poles and seam). */
export function surfaceCoordinateEqual39(a:SurfaceCoordinate39,b:SurfaceCoordinate39):boolean {
  return a.latitude===b.latitude&&a.longitude===b.longitude;
}

/** Preserve the approved colonial patch until a versioned global geological
 * field can reconcile overlapping legacy parcels. Both entry paths resolve
 * the same real settlement and use this exact compatibility seed. */
export function surfaceLegacyColonySeed39(id:string,x:number,y:number,z:number):number {
  const latitudeKey=Math.round(Math.asin(Math.max(-1,Math.min(1,y)))*100000);
  const longitudeKey=Math.round(Math.atan2(z,x)*100000);
  const idSeed=Array.from(id).reduce((hash,char)=>Math.imul(hash^char.charCodeAt(0),16777619)>>>0,2166136261);
  return (idSeed^Math.imul(latitudeKey,0x85ebca6b)^Math.imul(longitudeKey,0xc2b2ae35))>>>0;
}

/** Procedural reference stars must not depend on region or settlement ID.
 * This is a visual background seed, not a catalog of measured stars. */
export function surfaceBackgroundSeed39(worldKey:string,worldVariant:number):number {
  const key=JSON.stringify(['39.1-HF2/background',worldKey,worldVariant]);
  let hash=2166136261;
  for(let i=0;i<key.length;i++)hash=Math.imul(hash^key.charCodeAt(i),16777619);
  return hash>>>0;
}

/** Conservative reuse of the central, supported part of an existing colonial
 * parcel. This is measured in physical footprint radii, never optical pixels.
 * Wider overlapping legacy parcels still require a global reconciliation. */
export const SURFACE_COLONY_NEAR_FOOTPRINTS_39=6;
export function surfaceAngularDistance39(a:SurfaceCoordinate39,b:SurfaceCoordinate39):number {
  const [x,y,z]=surfaceDirection39(a),[u,v,w]=surfaceDirection39(b);
  return Math.atan2(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u),x*u+y*v+z*w);
}
export function surfaceColonyLocalDistance39(a:SurfaceCoordinate39,b:SurfaceCoordinate39,footprint:number,radius:number):number {
  if(!Number.isFinite(footprint)||footprint<=0||!Number.isFinite(radius)||radius<=0)return Infinity;
  return surfaceAngularDistance39(a,b)*radius/footprint;
}
