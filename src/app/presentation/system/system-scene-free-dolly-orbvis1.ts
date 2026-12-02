/** ORBVIS.1R2: free perspective navigation in renderer units only. */
export interface FreeDollyVector { readonly x:number; readonly y:number; readonly z:number; }
export interface FreeDollyAnchor {
  readonly direction: FreeDollyVector;
  readonly distance: number;
  readonly radius: number;
  readonly angularError: number;
  readonly intersects: boolean;
}

/** A small angular pick tolerance makes even sub-pixel distant planets reachable.
 * Actual foreground disc intersections take precedence over assisted targets. */
export function freeDollyAnchor(
  origin:FreeDollyVector, ray:FreeDollyVector, center:FreeDollyVector,
  radius:number, angularTolerance:number,
):FreeDollyAnchor|null {
  const x=center.x-origin.x,y=center.y-origin.y,z=center.z-origin.z;
  const depth=x*ray.x+y*ray.y+z*ray.z;
  const distance=Math.hypot(x,y,z);
  if(!(depth>0 && distance>0 && Number.isFinite(distance) && radius>0 && Number.isFinite(radius))) return null;
  const direction={x:x/distance,y:y/distance,z:z/distance};
  const error=Math.hypot(direction.y*ray.z-direction.z*ray.y,
    direction.z*ray.x-direction.x*ray.z,direction.x*ray.y-direction.y*ray.x);
  const intersects=error<=Math.min(1,radius/distance);
  if(!intersects && error>Math.max(0,angularTolerance)) return null;
  return {direction,distance,radius,angularError:error,intersects};
}

export function preferFreeDollyAnchor(current:FreeDollyAnchor|null,next:FreeDollyAnchor):FreeDollyAnchor {
  if(!current) return next;
  if(current.intersects!==next.intersects) return next.intersects?next:current;
  if(current.intersects) {
    // Compare front intersections, not centers (a large nearer disc can cover a small body).
    const front=(a:FreeDollyAnchor)=>a.distance*Math.sqrt(Math.max(0,1-a.angularError*a.angularError))-
      Math.sqrt(Math.max(0,a.radius*a.radius-(a.distance*a.angularError)**2));
    return front(next)<front(current)?next:current;
  }
  return next.angularError<current.angularError ||
    (next.angularError===current.angularError && next.distance<current.distance)?next:current;
}

/** Region depth is a navigation reference, not a selected or tracked body.
 * It may come from a wide cursor cone even when no solid disc is under it. */
export interface FreeDollyResolution {
  readonly anchor: FreeDollyAnchor | null;
  readonly regionDepth: number | null;
  readonly nearestDistance: number;
}

/** Without a disc hit, preserve travel at the scale of the surrounding space.
 * Nearby bodies provide precision; in empty space the scale grows as the
 * camera leaves the local neighbourhood. Never derive travel only from a
 * pivot that has already reached its floor. */
export function freeDollyNavigationDepth(
  pivotDepth: number, overviewRadius: number, minimum: number,
  regionDepth: number | null, nearestDistance: number,
): number {
  const floor = Math.max(minimum, 1e-6);
  const overview = Number.isFinite(overviewRadius) && overviewRadius > 0 ? overviewRadius : 4.8;
  if (regionDepth !== null && Number.isFinite(regionDepth) && regionDepth > 0) {
    return Math.max(floor, regionDepth);
  }
  const local = Number.isFinite(nearestDistance) && nearestDistance >= 0
    ? Math.max(floor, nearestDistance * 0.8) : overview * 0.2;
  return Math.max(floor, Number.isFinite(pivotDepth) ? pivotDepth : floor, Math.min(overview * 0.2, local));
}

export interface FreeDollyStep { readonly travel:number; readonly targetDistance:number; }
/** Continuous dolly along the cursor ray. The pivot floor is NOT a travel floor.
 * With a body anchor, scale by its distance instead of the old orbit pivot. */
export function freeDollyStep(input:{
  wheelPixels:number; pivotDistance:number; forwardCosine:number;
  minimumPivot:number; maximumPivot:number; near:number; anchor:FreeDollyAnchor|null;
  navigationDepth?:number;
  /** Optional presentation-only sensitivity, applied before travel limits. */
  travelScale?:number;
}):FreeDollyStep {
  const {anchor}=input;
  const min=input.minimumPivot,max=input.maximumPivot;
  const cosine=Math.max(0.05,Math.min(1,input.forwardCosine));
  const pivot=Math.max(min,Math.min(max,input.pivotDistance));
  const wheel=Number.isFinite(input.wheelPixels)?Math.max(-240,Math.min(240,input.wheelPixels)):0;
  const factor=Math.exp(wheel*0.0018);
  if(wheel===0)return {travel:0,targetDistance:pivot};
  const navigationDepth = input.navigationDepth;
  const depth=anchor?anchor.distance:Math.max(min,
    navigationDepth !== undefined && Number.isFinite(navigationDepth) && navigationDepth > 0
      ? navigationDepth : pivot/cosine);
  const travelScale = input.travelScale !== undefined && Number.isFinite(input.travelScale)
    ? Math.max(0, Math.min(1, input.travelScale)) : 1;
  let travel=depth*(1-factor)*travelScale;
  if(travel>0 && anchor) {
    const clearance=anchor.radius+Math.max(input.near*1.6,anchor.radius*0.035);
    travel=Math.min(travel,Math.max(0,depth-clearance));
  }
  if(travel<0) travel=Math.max(travel,-Math.max(0,max/cosine-depth));
  // When the pivot reaches its floor, camera AND pivot keep travelling together.
  // Region depth controls travel only: do not snap the free orbit pivot to
  // an invisible reference or a nearby stellar subsystem.
  const targetDistance=Math.max(min,Math.min(max,((anchor ? depth : pivot/cosine)-travel)*cosine));
  return {travel,targetDistance};
}
