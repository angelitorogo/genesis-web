/** STARVIS.SURF.2-HF1 — optical billboards must never add light inside
 * their own projected solid photosphere. All coordinates are view-space;
 * neither a screen-space circle nor the billboard's central plane describes
 * the silhouette of an off-axis sphere in a perspective camera. */
export interface StellarViewPointSURF2HF1 {readonly x:number; readonly y:number; readonly z:number;}

/** CPU reference for the fragment mask, independent of Three.js. */
export function stellarRayHitsPhotosphereSURF2HF1(point:StellarViewPointSURF2HF1,
  center:StellarViewPointSURF2HF1,radius:number,orthographic=false):boolean {
  if(!(radius>0)||!Number.isFinite(radius))return false;
  if(orthographic)return center.z<0&&Math.hypot(point.x-center.x,point.y-center.y)<radius;
  const length=Math.hypot(point.x,point.y,point.z);
  if(!(length>0)||!Number.isFinite(length))return false;
  const x=point.x/length,y=point.y/length,z=point.z/length;
  if(x*center.x+y*center.y+z*center.z<=0)return false;
  return Math.hypot(y*center.z-z*center.y,z*center.x-x*center.z,x*center.y-y*center.x)<radius;
}

/** 41.8-HF1: a full lat/long sphere is inscribed in its analytic sphere.
 * The convex tessellated sphere contains a ball of this conservative radius.
 * The original photosphere and the depth test remain the visual authority. */
export function stellarInscribedMaskScale418HF1(widthSegments:number,heightSegments:number):number {
  if(!Number.isInteger(widthSegments)||widthSegments<3||!Number.isInteger(heightSegments)||heightSegments<2)return 1;
  return Math.cos(Math.PI/widthSegments)*Math.cos(Math.PI/(2*heightSegments))*(1-1e-6);
}

/** Applied only to additive artwork. No depth writes, depth remapping or
 * changes to the opaque photosphere/other occluders. Use the actual view ray
 * through each sprite fragment, including off-axis/asymmetric projections. */
export const STELLAR_EXTERIOR_MASK_GLSL_SURF2HF1 = `
  varying vec3 vStarOpticalViewSURF2HF1;
  uniform vec4 uStarSphereViewSURF2HF1;
  uniform float uStarOrthoSURF2HF1;
  bool starInsideOwnPhotosphereSURF2HF1() {
    float r = uStarSphereViewSURF2HF1.w;
    if (r <= 0.0) return false;
    vec3 c = uStarSphereViewSURF2HF1.xyz;
    if (uStarOrthoSURF2HF1 > 0.5) {
      vec2 delta = vStarOpticalViewSURF2HF1.xy - c.xy;
      return c.z < 0.0 && dot(delta, delta) < r*r;
    }
    vec3 ray = normalize(vStarOpticalViewSURF2HF1);
    if (dot(ray, c) <= 0.0) return false;
    // Cross product avoids catastrophic cancellation in |c|² - dot(ray,c)²
    // for small apparent discs far from the observer.
    vec3 perpendicular = cross(ray, c);
    return dot(perpendicular, perpendicular) < r*r;
  }
`;

// Soft-limb variant used when the exterior optical layers need a
// conservative overlap to hide the raster seam at the stellar contour.
const STELLAR_SOFT_LIMB_MASK_GLSL_418HF1 = `
  uniform float uStarRasterInsetSURF2HF1;
  bool starInsideRasterLimb418HF1(float distanceToAxis, float r) {
    // Leave a fragment footprint to the existing depth test, including
    // partially covered MSAA pixels. Do not mask the polygon/sphere gap.
    // HF2: ordinary stars need a slightly stronger overlap than white dwarfs
    // because their visible disk is less overexposed and the seam remains
    // perceptible unless the additive envelope enters a touch farther.
    float inset = min(0.18*r, max(1.0, uStarRasterInsetSURF2HF1) * fwidth(distanceToAxis));
    return distanceToAxis < max(0.0, r-inset);
  }
`+STELLAR_EXTERIOR_MASK_GLSL_SURF2HF1
  .replace('dot(delta, delta) < r*r','starInsideRasterLimb418HF1(length(delta), r)')
  .replace('dot(perpendicular, perpendicular) < r*r','starInsideRasterLimb418HF1(length(perpendicular), r)');

export function stellarExteriorShaderSourcesSURF2HF1(vertex:string,fragment:string,softLimb418HF1=false) {
  const vertexMarker='#include <logdepthbuf_vertex>';
  const fragmentMarker='#include <clipping_planes_fragment>';
  if(!vertex.includes(vertexMarker)||!fragment.includes(fragmentMarker)) {
    throw new Error('STARVIS.SURF.2-HF1: incompatible sprite shader chunks');
  }
  return {
    vertexShader:'varying vec3 vStarOpticalViewSURF2HF1;\n'+vertex.replace(vertexMarker,
      'vStarOpticalViewSURF2HF1 = mvPosition.xyz;\n'+vertexMarker),
    fragmentShader:(softLimb418HF1?STELLAR_SOFT_LIMB_MASK_GLSL_418HF1:STELLAR_EXTERIOR_MASK_GLSL_SURF2HF1)+'\n'+fragment.replace(fragmentMarker,
      fragmentMarker+'\nif (starInsideOwnPhotosphereSURF2HF1()) discard;'),
  };
}
