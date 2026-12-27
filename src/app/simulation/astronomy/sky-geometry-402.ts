/** SkyModel 40.2. Read-only geometric primitives in a common Cartesian frame.
 * Distances must use the SAME unit; angles are radians unless named Degrees.
 * Body-fixed atlas convention (40.1): +Y north, -X longitude zero, +Z east.
 * Optical directions, renderer distances and gains never enter relative geometry. */
export type SkyVector402=Readonly<{x:number;y:number;z:number}>;
export const SKY_AU_KM_402=149597870.7;
export const SKY_EARTH_RADIUS_KM_402=6371;
const RAD=Math.PI/180,TAU=2*Math.PI,EPS=1e-10;
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n);
const clamp=(n:number)=>Math.max(-1,Math.min(1,n));
const clamp01=(n:number)=>Math.max(0,Math.min(1,n));
const wrap=(n:number)=>((n%TAU)+TAU)%TAU;
const vec=(x:number,y:number,z:number):SkyVector402=>({x,y,z});
export const skyDot402=(a:SkyVector402,b:SkyVector402)=>a.x*b.x+a.y*b.y+a.z*b.z;
export const skyScale402=(a:SkyVector402,s:number)=>vec(a.x*s,a.y*s,a.z*s);
export const skyAdd402=(a:SkyVector402,b:SkyVector402)=>vec(a.x+b.x,a.y+b.y,a.z+b.z);
export const skySub402=(a:SkyVector402,b:SkyVector402)=>vec(a.x-b.x,a.y-b.y,a.z-b.z);
const norm=(a:SkyVector402)=>Math.hypot(a.x,a.y,a.z);
const cross=(a:SkyVector402,b:SkyVector402)=>vec(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);
export function skyUnit402(v:SkyVector402):SkyVector402|null{
  const n=norm(v);return finite(n)&&n>0?vec(v.x/n,v.y/n,v.z/n):null;
}
export interface SkyFrame402 {
  readonly latitudeDegrees:number;readonly longitudeDegrees:number;
  readonly up:SkyVector402;readonly north:SkyVector402|null;readonly east:SkyVector402|null;
}
export function skyFrame402(latitudeDegrees:number,longitudeDegrees:number):SkyFrame402|null{
  if(!finite(latitudeDegrees)||Math.abs(latitudeDegrees)>90||!finite(longitudeDegrees))return null;
  const lat=latitudeDegrees*RAD,lon=wrap(longitudeDegrees*RAD+Math.PI)-Math.PI;
  const c=Math.cos(lat),s=Math.sin(lat),cl=Math.cos(lon),sl=Math.sin(lon);
  const polar=Math.abs(c)<EPS;
  return {latitudeDegrees,longitudeDegrees:polar?0:lon/RAD,up:polar?vec(0,Math.sign(s),0):vec(-c*cl,s,c*sl),
    north:polar?null:vec(s*cl,c,-s*sl),east:polar?null:vec(sl,0,cl)};
}
export function skyFrameFromDirection402(direction:SkyVector402):SkyFrame402|null{
  const u=skyUnit402(direction);if(!u)return null;
  return skyFrame402(Math.atan2(u.y,Math.hypot(u.x,u.z))/RAD,Math.atan2(u.z,-u.x)/RAD);
}
/** Local east/up/north frame. Undefined east/north at a geographic pole. */
export function skyToLocal402(direction:SkyVector402,frame:SkyFrame402):SkyVector402|null{
  return frame.east&&frame.north?vec(skyDot402(direction,frame.east),skyDot402(direction,frame.up),skyDot402(direction,frame.north)):null;
}
export function skyFromLocal402(direction:SkyVector402,frame:SkyFrame402):SkyVector402|null{
  return frame.east&&frame.north?skyAdd402(skyAdd402(skyScale402(frame.east,direction.x),skyScale402(frame.up,direction.y)),skyScale402(frame.north,direction.z)):null;
}
export function skyAngles402(direction:SkyVector402,frame:SkyFrame402):Readonly<{elevationRadians:number;azimuthRadians:number|null}>|null{
  const u=skyUnit402(direction);if(!u)return null;
  const local=skyToLocal402(u,frame);
  return {elevationRadians:Math.asin(clamp(skyDot402(u,frame.up))),azimuthRadians:local&&Math.hypot(local.x,local.z)>EPS?wrap(Math.atan2(local.x,local.z)):null};
}
/** Absolute radial height only when the elevation datum is known. A caller
 * may use the reference sphere plus measured height as a labelled estimate. */
export function skyObserver402(frame:SkyFrame402,radiusMeters:number,groundElevationMeters:number|null,heightMeters:number|null){
  if(!finite(radiusMeters)||radiusMeters<=0||heightMeters!==null&&(!finite(heightMeters)||heightMeters<0)||
    groundElevationMeters!==null&&!finite(groundElevationMeters))return null;
  const altitude=groundElevationMeters!==null&&heightMeters!==null?groundElevationMeters+heightMeters:null;
  const radialMeters=radiusMeters+(groundElevationMeters??0)+(heightMeters??0);
  if(!finite(radialMeters)||radialMeters<=0)return null;
  return {frame,radiusMeters,heightMeters,groundElevationMeters,altitudeMeters:altitude,radialMeters,
    positionBodyRadii:skyScale402(frame.up,radialMeters/radiusMeters),resolution:altitude===null?'REFERENCE_SPHERE':'ESTIMATED' as const};
}
/** No duplicated parallax: subtract observer exactly once. */
export function skyRelative402(target:SkyVector402,observer:SkyVector402,radius:number|null,centre?:SkyVector402){
  const relative=skySub402(target,observer),distance=norm(relative),direction=skyUnit402(relative);
  if(!direction||!finite(distance)||radius!==null&&(!finite(radius)||radius<0||distance<=radius))return null;
  const centreDirection=centre?skyUnit402(skySub402(target,centre)):null;
  // atan2(cross,dot) stays precise even for stellar parallax close to zero.
  const parallaxRadians=centreDirection?Math.atan2(norm(cross(centreDirection,direction)),clamp(skyDot402(centreDirection,direction))):null;
  return {relative,direction,distance,angularRadiusRadians:radius===null?null:Math.asin(clamp(radius/distance)),
    surfaceDistance:radius===null?null:distance-radius,parallaxRadians};
}
export function skyHorizonDepression402(radius:number|null,altitude:number|null):number|null{
  if(!finite(radius)||radius<=0||!finite(altitude)||altitude<0)return null;
  // Stable for h << R: acos(R/(R+h)) loses precision near unity.
  return -Math.atan2(Math.sqrt(altitude)*Math.sqrt(2*radius+altitude),radius);
}
export type SkyContact402='ABOVE'|'PARTIAL'|'TANGENT'|'BELOW';
/** Constant-elevation horizon contact. For an irregular silhouette use HF16
 * with the same frame and observer. No planar cut is imposed on rendering. */
export function skyContact402(elevation:number,radius:number,horizon:number):SkyContact402|null{
  if(![elevation,radius,horizon].every(Number.isFinite)||radius<0||radius>=Math.PI/2||Math.abs(elevation)>Math.PI/2||Math.abs(horizon)>Math.PI/2)return null;
  const delta=elevation-horizon;
  if(Math.abs(delta+radius)<=EPS)return 'TANGENT';
  return delta+radius<0?'BELOW':delta-radius>=0?'ABOVE':'PARTIAL';
}
/** Direction of a geometric shadow in its local tangent plane. A gain is
 * the already attenuated relative DIRECT light, not W/m². Never create light
 * or modify the renderer; incidence is reported separately from gain. */
export function skyShadow402(source:SkyVector402,normal:SkyVector402,directGain:number){
  const s=skyUnit402(source),n=skyUnit402(normal);
  if(!s||!n||!finite(directGain)||directGain<0)return null;
  const incidence=clamp(skyDot402(s,n)),gain=clamp01(directGain);
  const tangent=skySub402(skyScale402(n,incidence),s),length=norm(tangent);
  if(gain===0||incidence<=EPS)return {direction:null,lengthPerHeight:null,incidence01:Math.max(0,incidence),directGain01:gain,projectedContribution01:0};
  return {direction:length>EPS?skyUnit402(tangent):null,lengthPerHeight:length>EPS?length/incidence:0,
    incidence01:incidence,directGain01:gain,projectedContribution01:gain*incidence};
}
