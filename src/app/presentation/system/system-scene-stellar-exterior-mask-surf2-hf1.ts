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

export function stellarExteriorShaderSourcesSURF2HF1(vertex:string,fragment:string) {
  const vertexMarker='#include <logdepthbuf_vertex>';
  const fragmentMarker='#include <clipping_planes_fragment>';
  if(!vertex.includes(vertexMarker)||!fragment.includes(fragmentMarker)) {
    throw new Error('STARVIS.SURF.2-HF1: incompatible sprite shader chunks');
  }
  return {
    vertexShader:'varying vec3 vStarOpticalViewSURF2HF1;\n'+vertex.replace(vertexMarker,
      'vStarOpticalViewSURF2HF1 = mvPosition.xyz;\n'+vertexMarker),
    fragmentShader:STELLAR_EXTERIOR_MASK_GLSL_SURF2HF1+'\n'+fragment.replace(fragmentMarker,
      fragmentMarker+'\nif (starInsideOwnPhotosphereSURF2HF1()) discard;'),
  };
}
