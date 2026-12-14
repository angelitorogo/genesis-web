import * as THREE from 'three';
import {planetShadowTransmissionVISCIV6m} from '../system/system-scene-orbital-planet-shadow-visciv6m';

export interface OrbitalNightFillSource39 {
  readonly direction:THREE.Vector3;
  readonly brightness01?:number;
  readonly visibility01?:number;
  readonly angularRadiusRadians?:number;
  readonly color?:THREE.ColorRepresentation;
}

export interface OrbitalReflectingStarHF4a {
  readonly direction:THREE.Vector3; readonly weight:number;
  readonly color?:THREE.ColorRepresentation;
}
export interface OrbitalReflectingOccluderHF4a {
  readonly centre:THREE.Vector3; readonly radius:number;
}
/** Positions come from the rendered instance matrices, NOT unit radial vectors. */
export function orbitalRingSamplePointsHF4a(mesh:THREE.InstancedMesh,maxSamples=32):THREE.Vector3[]{
  mesh.updateWorldMatrix(true,false);
  const count=Math.min(mesh.count,Math.max(1,Math.floor(maxSamples)));
  const result:THREE.Vector3[]=[];const matrix=new THREE.Matrix4();
  for(let i=0;i<count;i++){
    mesh.getMatrixAt(Math.floor(i*mesh.count/count),matrix);
    result.push(new THREE.Vector3().setFromMatrixPosition(matrix).applyMatrix4(mesh.matrixWorld));
  }
  return result;
}
/** Diffuse visual approximation: separate reflected starlight from permanent
 * orbital luminaires. Neither channel changes the astronomical star weights. */
export function orbitalReflectingSampleHF4a(point:THREE.Vector3,observer:THREE.Vector3,
  area:number,stars:readonly OrbitalReflectingStarHF4a[],occluders:readonly OrbitalReflectingOccluderHF4a[],
  emission01:number,tint:THREE.ColorRepresentation):OrbitalNightFillSource39|null {
  const ray=point.clone().sub(observer),distance=ray.length();
  if(!Number.isFinite(distance)||distance<=1e-10||!Number.isFinite(area)||area<=0)return null;
  const direction=ray.multiplyScalar(1/distance);
  const colour=new THREE.Color(tint);const emission=clamp01(emission01);
  const mixed=colour.clone().multiplyScalar(emission);let brightness=emission;
  for(const star of stars){
    if(!Number.isFinite(star.weight)||star.weight<=0||!Number.isFinite(star.direction.lengthSq())||star.direction.lengthSq()<1e-12)continue;
    const starDir=star.direction.clone().normalize();
    let transmission=1;
    for(const body of occluders)transmission*=planetShadowTransmissionVISCIV6m(point.clone().sub(body.centre),starDir,body.radius);
    // Complex orbital structures scatter from multiple faces, not a single mirror.
    const phase=.25+.75*clamp01((1-direction.dot(starDir))*.5);
    const power=.70*star.weight*transmission*phase;
    brightness+=power;mixed.add(colour.clone().multiply(new THREE.Color(star.color??0xffffff)).multiplyScalar(power));
  }
  if(brightness<=1e-8)return null;
  return {direction,brightness01:clamp01(brightness),visibility01:1,
    angularRadiusRadians:Math.atan(Math.sqrt(area/Math.PI)/distance),color:mixed.multiplyScalar(1/brightness)};
}

export const ORBITAL_NIGHT_DIRECTIONAL_MAX_HF4a=.16;
export const ORBITAL_NIGHT_HEMISPHERE_MAX_HF4a=.07;

export interface OrbitalNightFillResult39 {
  readonly intensity:number;
  readonly hemisphereIntensity:number;
  readonly direction:THREE.Vector3;
  readonly color:THREE.Color;
}

const clamp01=(v:number)=>Math.max(0,Math.min(1,Number.isFinite(v)?v:0));
const smooth=(a:number,b:number,v:number)=>{
  const t=clamp01((v-a)/(b-a));
  return t*t*(3-2*t);
};

/** HF4: weak reflected night fill from illuminated orbital structures.
 * It is intentionally bounded and only appears in real night conditions.
 * It must not replace direct stellar lighting or artificial city lights. */
export function orbitalNightFillHF4(
  up:THREE.Vector3,
  night01:number,
  sources:readonly OrbitalNightFillSource39[],
):OrbitalNightFillResult39{
  const direction=new THREE.Vector3(0,1,0);
  const color=new THREE.Color('#b7cfff');
  if(!Number.isFinite(up.lengthSq())||up.lengthSq()<1e-12||!sources.length)return {intensity:0,hemisphereIntensity:0,direction,color};
  const localUp=up.clone().normalize();
  const night=clamp01((clamp01(night01)-.34)/.66);
  if(night<=1e-6)return {intensity:0,hemisphereIntensity:0,direction,color};
  const accumDir=new THREE.Vector3();
  const accumColor=new THREE.Color(0,0,0);
  let total=0;
  for(const source of sources){
    if(!Number.isFinite(source.direction.lengthSq())||source.direction.lengthSq()<1e-12)continue;
    const dir=source.direction.clone().normalize();
    const horizon=smooth(0,.20,localUp.dot(dir));
    if(horizon<=1e-4)continue;
    const brightness=clamp01(source.brightness01??1);
    const visibility=clamp01(source.visibility01??1);
    const angular=Number.isFinite(source.angularRadiusRadians)?Math.max(0,Math.min(Math.PI/2,source.angularRadiusRadians!)):0;
    const size=4*Math.sin(angular)**2;
    const contribution=brightness*visibility*horizon*size;
    if(contribution<=1e-6)continue;
    total+=contribution;
    accumDir.addScaledVector(dir,contribution);
    accumColor.add(new THREE.Color(source.color??'#b7cfff').multiplyScalar(contribution));
  }
  if(total<=1e-6||accumDir.lengthSq()<1e-12)return {intensity:0,hemisphereIntensity:0,direction,color};
  direction.copy(accumDir.normalize());
  color.copy(accumColor.multiplyScalar(1/total));
  // Soft exposure lift: zero at zero flux, bounded well below direct daylight.
  const coverage=-Math.expm1(-3.2*total);
  const intensity=ORBITAL_NIGHT_DIRECTIONAL_MAX_HF4a*night*coverage;
  const hemisphereIntensity=ORBITAL_NIGHT_HEMISPHERE_MAX_HF4a*night*coverage;
  return {intensity,hemisphereIntensity,direction,color};
}

/** The local terrain inherits a planet-wide night mask, including eclipse
 * attenuation of indirect BRDF light. Add only the bounded local orbital
 * bounce after that mask, but before tone mapping, fog and output encoding.
 * The diffuse texture and detailed view-space normals remain authoritative.
 */
export function patchTerrainOrbitalBounceHF4b(fragment:string):string {
  const common='#include <common>',opaque='#include <opaque_fragment>';
  if(!fragment.includes(common)||!fragment.includes(opaque)||fragment.includes('uOrbitalBounceGainsHF4b'))return fragment;
  return fragment.replace(common,`${common}
    uniform vec3 uOrbitalBounceDirectionHF4b;
    uniform vec3 uOrbitalBounceColorHF4b;
    uniform vec2 uOrbitalBounceGainsHF4b;
  `).replace(opaque,`
    if(uOrbitalBounceGainsHF4b.x+uOrbitalBounceGainsHF4b.y>0.0){
      // Do not illuminate the far side of the native sphere using the
      // observer's local sample. The high-resolution terrain is inside this cap.
      vec3 orbitalRadialHF4b=normalize(vColvisTerrainViewPositionT7l-uColvisTerrainBodyCenterViewT7l);
      float orbitalLocalHF4b=smoothstep(.86,.98,dot(orbitalRadialHF4b,uColvisTerrainNormalViewT7l));
      float orbitalIncidenceHF4b=max(0.0,dot(normal,uOrbitalBounceDirectionHF4b));
      float orbitalDiffuseHF4b=.45+.55*max(0.0,dot(normal,uColvisTerrainNormalViewT7l));
      // HF4c-HF3: halve the HF2 terrain bounce only; scene lights are unchanged.
      float orbitalEnergyHF4b=0.30*min(.18,.65*uOrbitalBounceGainsHF4b.x*orbitalIncidenceHF4b
        +.75*uOrbitalBounceGainsHF4b.y*orbitalDiffuseHF4b);
      outgoingLight+=diffuseColor.rgb*uOrbitalBounceColorHF4b*orbitalEnergyHF4b*orbitalLocalHF4b;
    }
    ${opaque}`);
}
