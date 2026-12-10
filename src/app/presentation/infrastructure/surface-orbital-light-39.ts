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
 readonly uniforms:{hf1bUp:{value:THREE.Vector3};hf1bSky:{value:THREE.Color};hf1bDensity:{value:number};hf1bNight:{value:number};hf1gHull:{value:number};hf1gDiffuse:{value:number};hf1gSpecular:{value:number};hf1gSky:{value:number};hf1iAlloy:{value:THREE.Color};hf1iNight:{value:number};hf1iFaces:{value:number};hf1jMetalBlend:{value:number};hf1jHazeBlend:{value:number}};
}
interface AssetState39 {readonly materials:Set<OpticalMaterial39>;readonly originalColors:Map<THREE.InstancedMesh,Float32Array>;readonly originalRenderOrders:Map<THREE.Mesh,number>;readonly windowMaterials:Set<OpticalMaterial39>;lastObserver?:{night01:number;opticalDensity01:number;up:THREE.Vector3;sky:THREE.Color}}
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
/** HF1j: independent observer-adaptation curves. The hull reaches its night
 * contrast before the atmospheric veil has finished fading. No clock history. */
export function orbitalOpticalBlendsHF1j(observerNight:number):Readonly<{orbitalMaterialNightBlend:number;atmosphericHazeBlend:number;metalContrastInput:number}>{
 const n=clamp39(observerNight),m=clamp39(n/.68);
 return {orbitalMaterialNightBlend:m*m*(3-2*m),atmosphericHazeBlend:n*n*(3-2*n),metalContrastInput:m};
}
// HF1m: more perceptible atmospheric contrast loss. Airlight decays more
// slowly at twilight; the very dark sky still contributes only its own hue.
// The metal radiance and intrinsic lamp emission are unchanged.
const HF1J_HAZE_NIGHT=.84,HF1J_AIRLIGHT_NIGHT=.020,HF1L_AIRLIGHT_MAX_SCALE=.85,HF1J_HULL_KNEE=.065,HF1J_HULL_SHOULDER=.075;
const HF1M_TWILIGHT_AIRLIGHT=.80,HF1M_HULL_AIRLIGHT=.30,HF1M_DISPLAY_VEIL=.80;
/** CPU reference for the GLSL transfer, before display tone mapping. */
export function orbitalAtmosphereHF1j(density:number,elevationSin:number,observerNight:number,skyPeak:number,hull:boolean):Readonly<{transmission:number;airlightScale:number}>{
 const h=orbitalOpticalBlendsHF1j(observerNight).atmosphericHazeBlend;
 const t=orbitalTransmissionHF1b(clamp39(density)*(1-(1-HF1J_HAZE_NIGHT)*h),elevationSin);
 const peak=Math.max(0,Number.isFinite(skyPeak)?skyPeak:0);
 const nightScale=Math.min(HF1L_AIRLIGHT_MAX_SCALE,HF1J_AIRLIGHT_NIGHT/Math.max(1e-6,peak));
 const airlightBlend=h-HF1M_TWILIGHT_AIRLIGHT*h*(1-h);
 const hullScale=hull?1-(.58-HF1M_HULL_AIRLIGHT)*h:1;
 return {transmission:t,airlightScale:(1-t)*(1+(nightScale-1)*airlightBlend)*hullScale};
}
/** HF1m: a bounded perceptual veil for luminous details after tone mapping.
 * HDR compression can hide extinction on bright windows. Use only a fraction
 * of the remaining daytime optical-depth budget, without changing emission.
 * This is contrast adaptation, not spatial blur or a second light source. */
export function orbitalDisplayVeilHF1m(density:number,elevationSin:number,observerNight:number,hull:boolean):number{
 if(hull)return 0;
 const h=orbitalOpticalBlendsHF1j(observerNight).atmosphericHazeBlend;
 const day=orbitalTransmissionHF1b(density,elevationSin);
 const t=orbitalTransmissionHF1b(clamp39(density)*(1-(1-HF1J_HAZE_NIGHT)*h),elevationSin);
 return HF1M_DISPLAY_VEIL*h*clamp39(1-day/t);
}
/** Hue-preserving soft shoulder, not a flat replacement colour or an emission floor. */
export function orbitalHullPeakHF1j(peak:number,observerNight:number):number{
 const p=Math.max(0,Number.isFinite(peak)?peak:0),m=orbitalOpticalBlendsHF1j(observerNight).orbitalMaterialNightBlend;
 const excess=Math.max(0,p-HF1J_HULL_KNEE);
 return p+m*(HF1J_HULL_KNEE+HF1J_HULL_SHOULDER*excess/(HF1J_HULL_SHOULDER+excess)-Math.max(p,HF1J_HULL_KNEE));
}
/** HF1k: the renderer caches programs AND their uniform bindings per material.
 * needsUpdate alone can reuse a previous program key without onBeforeCompile.
 * Dispose only the renderer's material resources at a profile boundary; the
 * material object, textures, meshes and original hooks remain reusable.
 * Keep the program key deterministic so repeat visits cannot grow shader variants. */
function invalidateOrbitalProgramHF1k(material:OpticalMaterial39):void{
 material.dispose();
 material.needsUpdate=true;
}
function bindOptics39(material:OpticalMaterial39,profile:SurfaceOrbitalProfile39):void{
 if(profile.materials.has(material))return;
 const uniforms={hf1bUp:{value:new THREE.Vector3(0,1,0)},hf1bSky:{value:new THREE.Color(0)},hf1bDensity:{value:0},hf1bNight:{value:0},hf1gHull:{value:0},hf1gDiffuse:{value:1},hf1gSpecular:{value:1},hf1gSky:{value:1},hf1iAlloy:{value:material.color.clone()},hf1iNight:{value:0},hf1iFaces:{value:0},hf1jMetalBlend:{value:0},hf1jHazeBlend:{value:0}};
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
   shader.vertexShader='varying vec2 vHF1iFaceUV; varying vec3 vHF1iFaceNormal;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vHF1iFaceUV=uv; vHF1iFaceNormal=normal;');
   shader.fragmentShader='varying vec2 vHF1iFaceUV; varying vec3 vHF1iFaceNormal;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight -= hf1gHull * (totalDiffuse * (1.0-hf1gDiffuse) + totalSpecular * (1.0-hf1gSpecular));
    outgoingLight = max(outgoingLight,vec3(0.0));
    // HF1i: bounded procedural incident radiance, not emissive hull paint.
    // Independent of the stellar shadow multiplier (artificial lighting is
    // not extinguished by planetary umbra). View-dependent specular lobes
    // remain in world space, not attached to the camera. Day is unchanged.
    if(hf1gHull > 0.5 && hf1iNight > 0.0){
      vec3 hf1iN=normalize(normal);
      vec3 hf1iV=normalize(vViewPosition);
      vec3 hf1iR=normalize(transpose(mat3(viewMatrix))*reflect(-hf1iV,hf1iN));
      vec3 hf1iWorldN=normalize(transpose(mat3(viewMatrix))*hf1iN);
      float hf1iPeak=max(0.12,max(hf1iAlloy.r,max(hf1iAlloy.g,hf1iAlloy.b)));
      vec3 hf1iTint=mix(vec3(0.74,0.78,0.84),clamp(hf1iAlloy/hf1iPeak,0.0,1.0),0.50);
      float hf1iFacing=0.5+0.5*dot(hf1iWorldN,normalize(vec3(0.37,0.83,0.42)));
      float hf1iLobe=pow(abs(dot(hf1iR,normalize(vec3(0.37,0.83,0.42)))),8.0);
      float hf1iEdge=pow(abs(dot(hf1iR,normalize(vec3(-0.82,0.19,0.54)))),18.0);
      float hf1iFresnel=pow(1.0-clamp(dot(hf1iN,hf1iV),0.0,1.0),3.0);
      float hf1iRadiance=(0.026+0.015*hf1iFacing+0.047*hf1iLobe+0.028*hf1iEdge+0.010*hf1iFresnel);
      // Canonical HF1f box faces: radial and upper/lower strips span 78%
      // of the tangential dimension and 24% across it. UV distance from
      // these actual strips drives a localized reflection shoulder.
      vec3 hf1iLocal=normalize(vHF1iFaceNormal);
      vec2 hf1iUV=vHF1iFaceUV-vec2(0.5);
      float hf1iSide=abs(hf1iLocal.x)>0.5?1.0:0.0;
      float hf1iFace=max(abs(hf1iLocal.x),abs(hf1iLocal.y));
      float hf1iAcross=mix(hf1iUV.x,hf1iUV.y,hf1iSide);
      float hf1iAlong=mix(hf1iUV.y,hf1iUV.x,hf1iSide);
      float hf1iD=length(vec2(max(abs(hf1iAcross)-0.12,0.0),max(abs(hf1iAlong)-0.39,0.0)));
      float hf1iStrip=exp(-hf1iD*13.0)*smoothstep(0.8,0.98,hf1iFace);
      float hf1iWindows=0.0;
      if(hf1iFaces>1.5 && hf1iLocal.y < -0.8){
        vec2 hf1iW1=max(abs(hf1iUV-vec2(-0.32,-0.12))-vec2(0.08,0.125),vec2(0.0));
        vec2 hf1iW2=max(abs(hf1iUV-vec2(0.32,0.12))-vec2(0.08,0.125),vec2(0.0));
        hf1iWindows=exp(-min(length(hf1iW1),length(hf1iW2))*16.0);
      }
      vec3 hf1iLocalBounce=vec3(0.58,0.79,1.0)*(0.036*hf1iStrip+0.016*hf1iWindows)*(0.45+0.55*hf1iFresnel)*step(0.5,hf1iFaces);
      outgoingLight += hf1iNight*(hf1iTint*hf1iRadiance+hf1iLocalBounce);
    }
    // HF1j: retain the HF1i reflection lobes and compress only excess hull
    // radiance, before the independent atmosphere. Keep hue and face contrast.
    if(hf1gHull > 0.5 && hf1jMetalBlend > 0.0){
      float hf1jPeak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      float hf1jKnee=${HF1J_HULL_KNEE.toFixed(3)},hf1jShoulder=${HF1J_HULL_SHOULDER.toFixed(3)};
      float hf1jExcess=max(0.0,hf1jPeak-hf1jKnee);
      float hf1jTarget=hf1jKnee+hf1jShoulder*hf1jExcess/(hf1jShoulder+hf1jExcess);
      if(hf1jPeak>hf1jKnee)outgoingLight*=mix(1.0,hf1jTarget/hf1jPeak,hf1jMetalBlend);
    }
    #include <opaque_fragment>`);
  }
  shader.fragmentShader=`varying vec3 vHF1bOrbitalRay;
   uniform vec3 hf1bUp; uniform vec3 hf1bSky; uniform float hf1bDensity; uniform float hf1bNight;
   uniform float hf1gHull; uniform float hf1gDiffuse; uniform float hf1gSpecular; uniform float hf1gSky;
   uniform vec3 hf1iAlloy; uniform float hf1iNight; uniform float hf1iFaces;
   uniform float hf1jMetalBlend; uniform float hf1jHazeBlend;
   `+shader.fragmentShader.replace('#include <tonemapping_fragment>',`
    vec3 hf1bUpView=normalize((viewMatrix*vec4(hf1bUp,0.0)).xyz);
    float hf1bSin=max(0.13,clamp(dot(normalize(vHF1bOrbitalRay),hf1bUpView),0.0,1.0));
    // HF1j: atmospheric contrast reduction only, after material shading.
    // HF1m: night optical depth is 84% of daytime; clear air is exactly neutral.
    float hf1jDensity=hf1bDensity*mix(1.0,${HF1J_HAZE_NIGHT.toFixed(3)},hf1jHazeBlend);
    float hf1bTransmission=exp(-0.32*hf1jDensity/(hf1bSin+0.18));
    float hf1jSkyPeak=max(0.000001,max(hf1bSky.r,max(hf1bSky.g,hf1bSky.b)));
    float hf1jNightAirlight=min(${HF1L_AIRLIGHT_MAX_SCALE.toFixed(3)},${HF1J_AIRLIGHT_NIGHT.toFixed(3)}/hf1jSkyPeak);
    float hf1jAirlight=mix(1.0,hf1jNightAirlight,hf1jHazeBlend);
    // Retain more of the existing sky airlight during twilight, without
    // increasing the sky itself or replacing the intrinsic metal colour.
    hf1jAirlight+=(1.0-hf1jNightAirlight)*${HF1M_TWILIGHT_AIRLIGHT.toFixed(3)}*hf1jHazeBlend*(1.0-hf1jHazeBlend);
    float hf1mHullAirlight=mix(1.0,hf1gSky,hf1gHull)+hf1gHull*${HF1M_HULL_AIRLIGHT.toFixed(3)}*hf1jHazeBlend;
    gl_FragColor.rgb=gl_FragColor.rgb*hf1bTransmission+hf1bSky*(1.0-hf1bTransmission)*hf1jAirlight*hf1mHullAirlight;
    #include <tonemapping_fragment>
    // HDR tone mapping compresses bright lamps and can make linear extinction
    // almost invisible. A small display-linear contrast veil spends part of
    // the remaining daytime extinction budget, on luminous details only.
    // No silhouette expansion, extra geometry, depth or alpha changes.
    float hf1mDayTransmission=exp(-0.32*hf1bDensity/(hf1bSin+0.18));
    float hf1mVeil=${HF1M_DISPLAY_VEIL.toFixed(3)}*hf1jHazeBlend*(1.0-hf1gHull)*clamp(1.0-hf1mDayTransmission/hf1bTransmission,0.0,1.0);
    if(hf1mVeil>0.0)gl_FragColor.rgb=mix(gl_FragColor.rgb,clamp(hf1bSky,0.0,1.0),hf1mVeil);`);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.4.HF1b.orbitalOptics.HF1i.HF1j.HF1l.HF1m`;
 invalidateOrbitalProgramHF1k(material);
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
  // Only actual HF1f illuminated boxes get the local strip reflection.
  // Shared materials on other meshes are deliberately excluded to avoid
  // inventing luminous bands on unrelated geometry.
  const faceSources=new Map<THREE.Mesh,number>();
  for(const layer of ring?.architecturalLightsVISCIV6j??[]){
   if(layer.sourceHF1f)faceSources.set(layer.sourceHF1f,(layer.facesHF1f??0)>4?2:1);
  }
  const faceModes=new Map<OpticalMaterial39,number>();
  pivot.traverse(obj=>{if(obj instanceof THREE.Mesh){
   const mode=faceSources.get(obj)??0;
   for(const m of Array.isArray(obj.material)?obj.material:[obj.material]){
    if(!(m instanceof THREE.MeshStandardMaterial))continue;
    const existing=faceModes.get(m);
    faceModes.set(m,existing===undefined?mode:existing===mode?mode:0);
   }
  }});
  for(const [m,mode] of faceModes){const state=profile.materials.get(m);if(state)state.uniforms.hf1iFaces.value=mode;}
  asset={materials:unique,originalColors,originalRenderOrders,windowMaterials};profile.assets.set(pivot,asset);
 }
 // The sky producer is normally updated before this call. During scene
 // transitions an omitted/invalid observation must not reset a valid night.
 // A new asset without any valid observation retains the historical day default.
 if(observer&&Number.isFinite(observer.night01)&&Number.isFinite(observer.opticalDensity01)
   &&Number.isFinite(observer.up.lengthSq())&&observer.up.lengthSq()>1e-12
   &&[observer.sky.r,observer.sky.g,observer.sky.b].every(v=>Number.isFinite(v)&&v>=0)){
  const saved=asset.lastObserver??={night01:0,opticalDensity01:0,up:new THREE.Vector3(),sky:new THREE.Color()};
  saved.night01=clamp39(observer.night01);saved.opticalDensity01=clamp39(observer.opticalDensity01);
  saved.up.copy(observer.up);saved.sky.copy(observer.sky);
 }
 const currentObserver=asset.lastObserver;
 const night=clamp39(currentObserver?.night01??0);
 const blends=orbitalOpticalBlendsHF1j(night);
 const contrast=orbitalMetalContrastHF1g(blends.metalContrastInput);
 for(const material of asset.materials){const state=profile.materials.get(material)!;const u=state.uniforms;
  u.hf1bNight.value=night;u.hf1bDensity.value=clamp39(currentObserver?.opticalDensity01??0);
  if(currentObserver){u.hf1bUp.value.copy(currentObserver.up);u.hf1bSky.value.copy(currentObserver.sky);}
  u.hf1jHazeBlend.value=blends.atmosphericHazeBlend;
  material.color.copy(state.color);
  const hull=material instanceof THREE.MeshStandardMaterial&&!asset.windowMaterials.has(material);
  u.hf1gHull.value=hull?1:0;u.hf1iNight.value=hull?night*night*(3-2*night):0;u.hf1gDiffuse.value=contrast.diffuse;u.hf1gSpecular.value=contrast.specular;u.hf1gSky.value=1-.58*blends.atmosphericHazeBlend;u.hf1jMetalBlend.value=hull?blends.orbitalMaterialNightBlend:0;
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
  profile.materials.get(material)?.uniforms.hf1iAlloy.value.copy(baseColor);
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
  invalidateOrbitalProgramHF1k(material);
 }
 for(const asset of profile.assets.values()){
  for(const [mesh,order] of asset.originalRenderOrders)mesh.renderOrder=order;
  for(const [mesh,colors] of asset.originalColors)if(mesh.instanceColor){mesh.instanceColor.array.set(colors);mesh.instanceColor.needsUpdate=true;}
 }
 profile.materials.clear();profile.assets.clear();
}
