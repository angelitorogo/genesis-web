/** COLSURF.N2.HF11R1 — pure geometry for the host planet seen from a moon.
 * All physical distances are expressed in host planetary radii; no visual
 * orbital radius, optical minimum or camera zoom enters the angular radius.
 */
export interface HF11R1Vector { readonly x:number; readonly y:number; readonly z:number }
export function hf11r1HostGeometry(
  moonCentrePlanetRadii:HF11R1Vector,siteNormal:HF11R1Vector,
  moonRadiusEarth:number,planetRadiusEarth:number,
):Readonly<{direction:HF11R1Vector;observer:HF11R1Vector;angularRadiusRadians:number;distancePlanetRadii:number}>|null{
  const n=Math.hypot(siteNormal.x,siteNormal.y,siteNormal.z);
  if(![moonCentrePlanetRadii.x,moonCentrePlanetRadii.y,moonCentrePlanetRadii.z,n,
    moonRadiusEarth,planetRadiusEarth].every(Number.isFinite)||n<=0||
    moonRadiusEarth<=0||planetRadiusEarth<=0)return null;
  const f=moonRadiusEarth/planetRadiusEarth/n;
  const x=-moonCentrePlanetRadii.x-siteNormal.x*f;
  const y=-moonCentrePlanetRadii.y-siteNormal.y*f;
  const z=-moonCentrePlanetRadii.z-siteNormal.z*f;
  const distance=Math.hypot(x,y,z);
  if(!Number.isFinite(distance)||distance<=1)return null;
  return {direction:{x:x/distance,y:y/distance,z:z/distance},observer:{x:-x,y:-y,z:-z},
    angularRadiusRadians:Math.asin(1/distance),distancePlanetRadii:distance};
}

/** A sphere of radius r at centre distance d subtends asin(r/d), not atan.
 * Reserve the entire enclosing volume INSIDE the stellar background sphere.
 * Keep layers individually only if their conservative bound fits without
 * enclosing the observer or intersecting the near plane on the central ray.
 * This changes presentation distance and scale together, never the angle.
 */
export function hf11r1HostSkyProjection(
  near:number,skyDistance:number,angle:number,nativeRadius:number,
  coreExtent:number,optionalExtents:readonly number[],
):Readonly<{distance:number;scale:number;included:readonly boolean[]}>|null{
  if(![near,skyDistance,angle,nativeRadius,coreExtent].every(Number.isFinite)||
    near<=0||skyDistance<=near||angle<=0||angle>=Math.PI/2||
    nativeRadius<=0||coreExtent<=0)return null;
  const sin=Math.sin(angle);
  const fit=(extent:number):number|null=>{
    const ratio=extent/nativeRadius*sin;
    if(!Number.isFinite(ratio)||ratio<=0||ratio>=1)return null;
    const farthest=.97*skyDistance/(1+ratio);
    const nearest=near*1.1/(1-ratio);
    return farthest>=nearest?farthest:null;
  };
  let extent=coreExtent;
  let distance=fit(extent);
  if(distance===null)return null;
  const included:boolean[]=[];
  for(const layerExtent of optionalExtents){
    const next=Number.isFinite(layerExtent)&&layerExtent>0
      ?fit(Math.max(extent,layerExtent)):null;
    included.push(next!==null);
    if(next!==null){extent=Math.max(extent,layerExtent);distance=next;}
  }
  return {distance,scale:distance*sin/nativeRadius,included};
}
