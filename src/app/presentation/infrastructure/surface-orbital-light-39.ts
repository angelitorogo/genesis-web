/** HF1b: scoped orbital optics. The ground fog must not erase a spacecraft
 * at astronomical distance. HF1f: canonical VISCIV ring lights are reused; the surface profile changes optics only. */
import * as THREE from 'three';
import type {SystemSceneArtificialSatelliteMaterialBindingV1,SystemSceneOrbitalRingVisualV1} from '../system/system-scene-artificial-satellites-visciv2';

type OpticalMaterial39=THREE.MeshStandardMaterial|THREE.MeshBasicMaterial;
export interface SurfaceOrbitalObserver39 {
 readonly night01:number; readonly opticalDensity01:number;
 readonly up:THREE.Vector3; readonly sky:THREE.Color;
}
interface MaterialState39 {
 readonly fog:boolean; readonly hook:OpticalMaterial39['onBeforeCompile'];
 readonly cacheKey:OpticalMaterial39['customProgramCacheKey'];
 readonly emission?:{color:THREE.Color;intensity:number};
 readonly polygonOffset:boolean; readonly polygonOffsetFactor:number; readonly polygonOffsetUnits:number;
 readonly color:THREE.Color; readonly metalness?:number; readonly roughness?:number; readonly envMapIntensity?:number;
 readonly uniforms:{hf1bUp:{value:THREE.Vector3};hf1bSky:{value:THREE.Color};hf1bDensity:{value:number};hf1bNight:{value:number};hf1gHull:{value:number};hf1gDiffuse:{value:number};hf1gSpecular:{value:number};hf1gSky:{value:number}};
}
interface AssetState39 {readonly materials:Set<OpticalMaterial39>;readonly originalColors:Map<THREE.InstancedMesh,Float32Array>;readonly originalRenderOrders:Map<THREE.Mesh,number>;readonly windowMaterials:Set<OpticalMaterial39>}
export interface SurfaceOrbitalProfile39 {readonly materials:Map<OpticalMaterial39,MaterialState39>;readonly assets:Map<THREE.Group,AssetState39>}
export function createSurfaceOrbitalProfile39():SurfaceOrbitalProfile39{return {materials:new Map(),assets:new Map()};}
const clamp39=(x:number)=>Math.max(0,Math.min(1,Number.isFinite(x)?x:0));
/** HF1g: photographic contrast for the observer, not new physical eclipses.
 * Metallic specular response remains substantially stronger than diffuse fill.
 * Emitters use neither of these factors. */
export function orbitalMetalContrastHF1g(observerNight:number):Readonly<{diffuse:number;specular:number;sky:number;emission:number}> {
 const n=clamp39(observerNight), t=n*n*(3-2*n);
 // HF1h: keep nighttime orbital metal dark and secondary to the luminous bands,
 // but never collapse the whole structure into featureless black.
 return {diffuse:1-.80*t,specular:1-.48*t,sky:1-.58*t,emission:1-t};
}
/** Observer contrast is distinct from the lighting of the orbital segment. */
export function orbitalArtificialGainHF1b(segmentNight:number,observerNight:number):number{
 return .16+.56*clamp39(segmentNight)+.90*clamp39(observerNight);
}
export function orbitalTransmissionHF1b(density:number,elevationSin:number):number{
 return Math.exp(-.32*clamp39(density)/(Math.max(.13,clamp39(elevationSin))+.18));
}
function bindOptics39(material:OpticalMaterial39,profile:SurfaceOrbitalProfile39):void{
 if(profile.materials.has(material))return;
 const uniforms={hf1bUp:{value:new THREE.Vector3(0,1,0)},hf1bSky:{value:new THREE.Color(0)},hf1bDensity:{value:0},hf1bNight:{value:0},hf1gHull:{value:0},hf1gDiffuse:{value:1},hf1gSpecular:{value:1},hf1gSky:{value:1}};
 const previous=material.onBeforeCompile,cacheKey=material.customProgramCacheKey,key=cacheKey.call(material);
 profile.materials.set(material,{fog:material.fog,hook:previous,cacheKey,uniforms,color:material.color.clone(),
  polygonOffset:material.polygonOffset,polygonOffsetFactor:material.polygonOffsetFactor,polygonOffsetUnits:material.polygonOffsetUnits,
  ...(material instanceof THREE.MeshStandardMaterial?{emission:{color:material.emissive.clone(),intensity:material.emissiveIntensity},metalness:material.metalness,roughness:material.roughness,envMapIntensity:material.envMapIntensity}:{})});
 material.fog=false;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);Object.assign(shader.uniforms,uniforms);
  shader.vertexShader='varying vec3 vHF1bOrbitalRay;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vHF1bOrbitalRay=mvPosition.xyz;');
  // Standard-material radiance is reduced selectively; BasicMaterial lamps retain their exact output.
  if(material instanceof THREE.MeshStandardMaterial){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight -= hf1gHull * (totalDiffuse * (1.0-hf1gDiffuse) + totalSpecular * (1.0-hf1gSpecular));
    outgoingLight = max(outgoingLight,vec3(0.0));
    #include <opaque_fragment>`);
  }
  shader.fragmentShader=`varying vec3 vHF1bOrbitalRay;
   uniform vec3 hf1bUp; uniform vec3 hf1bSky; uniform float hf1bDensity; uniform float hf1bNight;
   uniform float hf1gHull; uniform float hf1gDiffuse; uniform float hf1gSpecular; uniform float hf1gSky;
   `+shader.fragmentShader.replace('#include <tonemapping_fragment>',`
    vec3 hf1bUpView=normalize((viewMatrix*vec4(hf1bUp,0.0)).xyz);
    float hf1bSin=max(0.13,clamp(dot(normalize(vHF1bOrbitalRay),hf1bUpView),0.0,1.0));
    float hf1bTransmission=exp(-0.32*hf1bDensity/(hf1bSin+0.18));
    gl_FragColor.rgb=gl_FragColor.rgb*hf1bTransmission+hf1bSky*(1.0-hf1bTransmission)*(1.0-0.8*hf1bNight)*mix(1.0,hf1gSky,hf1gHull);
    #include <tonemapping_fragment>`);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.4.HF1b.orbitalOptics.HF1g`;
 material.needsUpdate=true;
}
export function enhanceSurfaceOrbitalLights39(materials:readonly SystemSceneArtificialSatelliteMaterialBindingV1[],ring:SystemSceneOrbitalRingVisualV1|undefined,
 profile:SurfaceOrbitalProfile39,pivot:THREE.Group,root:THREE.Group,sources:readonly {direction:THREE.Vector3;weight:number}[],observer?:SurfaceOrbitalObserver39):void{
 let asset=profile.assets.get(pivot);
 if(!asset){
  const unique=new Set<OpticalMaterial39>();
  pivot.traverse(obj=>{if(obj instanceof THREE.Mesh)for(const m of Array.isArray(obj.material)?obj.material:[obj.material])
   if(m instanceof THREE.MeshStandardMaterial||m instanceof THREE.MeshBasicMaterial){unique.add(m);bindOptics39(m,profile);}});
  const originalColors=new Map<THREE.InstancedMesh,Float32Array>();
  for(const mesh of [ring?.nightBeaconsVISCIV6g,...(ring?.architecturalLightsVISCIV6j??[]).map(l=>l.mesh)])
   if(mesh?.instanceColor)originalColors.set(mesh,new Float32Array(mesh.instanceColor.array));
  const originalRenderOrders=new Map<THREE.Mesh,number>();
  const orderLight=(light:THREE.Mesh)=>{
   originalRenderOrders.set(light,light.renderOrder);light.renderOrder=Math.max(2,light.renderOrder);
  };
  // The canonical emissive detail can also be coplanar with the hull.
  // Bias only actual light materials, never the main structural meshes.
  for(const light of [ring?.nightBeaconsVISCIV6g,...(ring?.architecturalLightsVISCIV6j??[]).map(l=>l.mesh)]){
   if(!light)continue;
   orderLight(light);
   for(const m of Array.isArray(light.material)?light.material:[light.material]){
    if(!(m instanceof THREE.MeshBasicMaterial))continue;
    m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;
   }
  }
  // Station windows are distinct meshes. Do not bias the ring's entire
  // residential modules, whose historical role can also be 'window'.
  // Ring role 'window' includes entire residential modules and terminals.
  // The actual ring lamps are the canonical BasicMaterial batches; keep only
  // discrete station windows as StandardMaterial emitters.
  const windowMaterials=new Set(materials.filter(b=>!ring&&b.role==='window').map(b=>b.material));
  if(!ring){
   pivot.traverse(obj=>{if(obj instanceof THREE.Mesh){
    const list=Array.isArray(obj.material)?obj.material:[obj.material];
    if(!list.length||!list.every(m=>windowMaterials.has(m as OpticalMaterial39)))return;
    orderLight(obj);
    for(const m of list){m.polygonOffset=true;m.polygonOffsetFactor=-1;m.polygonOffsetUnits=-2;}
   }});
  }
  asset={materials:unique,originalColors,originalRenderOrders,windowMaterials};profile.assets.set(pivot,asset);
 }
 const night=clamp39(observer?.night01??0);
 const contrast=orbitalMetalContrastHF1g(night);
 for(const material of asset.materials){const state=profile.materials.get(material)!;const u=state.uniforms;
  u.hf1bNight.value=night;u.hf1bDensity.value=clamp39(observer?.opticalDensity01??0);
  if(observer){u.hf1bUp.value.copy(observer.up);u.hf1bSky.value.copy(observer.sky);}
  material.color.copy(state.color);
  const hull=material instanceof THREE.MeshStandardMaterial&&!asset.windowMaterials.has(material);
  u.hf1gHull.value=hull?1:0;u.hf1gDiffuse.value=contrast.diffuse;u.hf1gSpecular.value=contrast.specular;u.hf1gSky.value=contrast.sky;
  if(material instanceof THREE.MeshStandardMaterial){
   material.metalness=Math.max(state.metalness??0,.74+.10*night);
   material.roughness=Math.min(state.roughness??1,.36-.06*night);
   material.envMapIntensity=Math.max(state.envMapIntensity??1,1.00+0.55*night);
   if(hull&&state.emission){
    // Never use entire panels, beams, or habitats as night-light emitters.
    material.emissive.copy(state.emission.color).multiplyScalar(contrast.emission);
    material.emissiveIntensity=Math.min(.015,state.emission.intensity);
   }
  }
 }
 const radial=new THREE.Vector3(),color=new THREE.Color();
 const valid=sources.filter(s=>Number.isFinite(s.weight)&&s.weight>0&&Number.isFinite(s.direction.lengthSq())&&s.direction.lengthSq()>1e-12)
  .map(s=>({weight:s.weight,direction:s.direction.clone().normalize()}));
 const segmentNight=(r:THREE.Vector3)=>{let weighted=0,total=0;for(const s of valid){
  weighted+=s.weight*clamp39((.12-r.dot(s.direction))/.50);total+=s.weight;}
  return total>0?weighted/total:1;};
 const center=root.getWorldPosition(new THREE.Vector3());
 const point=pivot.children[0]?.getWorldPosition(new THREE.Vector3())??pivot.getWorldPosition(new THREE.Vector3());
 radial.copy(point).sub(center).normalize();
 const gain=orbitalArtificialGainHF1b(ring?0:segmentNight(radial),night);
 for(const {material,baseColor,role} of materials){
  if(!(material instanceof THREE.MeshStandardMaterial))continue;
  if(asset.windowMaterials.has(material)){
   material.emissive.copy(baseColor).lerp(new THREE.Color(0xcceaff),.35);
   material.emissiveIntensity=gain*1.55;
  }
  // Keep the approved HF1c metallic response, without whitening the alloy.
  if(role==='panel'){material.metalness=Math.max(material.metalness,.82);material.roughness=Math.min(material.roughness,.28);}
  if(role==='accent'){material.metalness=Math.max(material.metalness,.78);material.roughness=Math.min(material.roughness,.30);}
 }
 if(!ring)return;
 const quaternion=pivot.getWorldQuaternion(new THREE.Quaternion());
 const apply=(mesh:THREE.InstancedMesh,radials:readonly THREE.Vector3[],colors:readonly THREE.Color[],strengths:readonly number[],factor:number)=>{
  for(let i=0;i<mesh.count;i++){
   const r=radials[i],c=colors[i];if(!r||!c)continue;
   radial.copy(r).applyQuaternion(quaternion).normalize();
   const power=Math.min(1.9,orbitalArtificialGainHF1b(segmentNight(radial),night)*factor*(strengths[i]??1));
   mesh.setColorAt(i,color.copy(c).multiplyScalar(power));
  }
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 };
 if(ring.nightBeaconsVISCIV6g&&ring.beaconRadialsVISCIV6g&&ring.beaconColorVISCIV6g){
  const mesh=ring.nightBeaconsVISCIV6g;
  for(let i=0;i<mesh.count;i++){
   const r=ring.beaconRadialsVISCIV6g[i];if(!r)continue;
   radial.copy(r).applyQuaternion(quaternion).normalize();
   mesh.setColorAt(i,color.copy(ring.beaconColorVISCIV6g).multiplyScalar(Math.min(1.9,orbitalArtificialGainHF1b(segmentNight(radial),night))));
  }
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 for(const layer of ring.architecturalLightsVISCIV6j??[])apply(layer.mesh,layer.radialDirections,layer.colors,layer.brightness,.55+layer.nighttimeIntensity*.65);
}
export function restoreSurfaceOrbitalLights39(profile:SurfaceOrbitalProfile39):void{
 for(const [material,value] of profile.materials){
  material.fog=value.fog;material.onBeforeCompile=value.hook;material.customProgramCacheKey=value.cacheKey;
  material.polygonOffset=value.polygonOffset;material.polygonOffsetFactor=value.polygonOffsetFactor;material.polygonOffsetUnits=value.polygonOffsetUnits;
  material.color.copy(value.color);
  if(material instanceof THREE.MeshStandardMaterial&&value.emission){material.emissive.copy(value.emission.color);material.emissiveIntensity=value.emission.intensity;material.metalness=value.metalness??material.metalness;material.roughness=value.roughness??material.roughness;material.envMapIntensity=value.envMapIntensity??material.envMapIntensity;}
  material.needsUpdate=true;
 }
 for(const asset of profile.assets.values()){
  for(const [mesh,order] of asset.originalRenderOrders)mesh.renderOrder=order;
  for(const [mesh,colors] of asset.originalColors)if(mesh.instanceColor){mesh.instanceColor.array.set(colors);mesh.instanceColor.needsUpdate=true;}
 }
 profile.materials.clear();profile.assets.clear();
}
