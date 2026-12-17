import {environmentKey398} from './environment-cache-398';
import {surfaceResourceCache398} from '../infrastructure/surface-resource-cache-398';
import {inputForWorld398} from './environment-parallel-398-core';
import {runEnvironment398} from './environment-parallel-398';
import * as THREE from 'three';
import {snowSurfaceOpacityHF6} from './environment-snow-morphology-hf6-396';
import {snowAtmosphereEligibleHF4} from './environment-snow-hf4-396';
import {buildSnowFieldHF4,snowRasterHF4} from './environment-snow-raster-hf4-396';
import type {EnvironmentWorld396} from './environment-world-396';
import type {EnvironmentFacts396} from './regional-environment-396';
const snowWorldsHF5=new WeakMap<THREE.MeshStandardMaterial,()=>EnvironmentWorld396|null>();
export function snowWorldForMaterialHF5(material:THREE.MeshStandardMaterial):EnvironmentWorld396|null{
 try{return snowWorldsHF5.get(material)?.()??null;}catch(error){console.warn('[GENESIS 39.6] No se pudo consultar la cobertura nival',error);return null;}
}
const snowMasksHF4=new WeakMap<THREE.MeshStandardMaterial,THREE.DataTexture>();
export const snowMaskForMaterialHF4=(material:THREE.MeshStandardMaterial)=>snowMasksHF4.get(material)??null;
/** HF6 material: one continuous optical mask, without screen/UV noise.
 * Apply after native albedo, before lighting, and reduce only mineral normal
 * detail in snowy areas. Geometric normals, shadows, emissions and depth stay.
 * Markers permit a cloned local material to replace (not stack) orbital snow. */
function removeSnowOpticsHF6(fragment:string):string{
 return fragment.replace(/\/\/ GENESIS_SNOW_COLOR_START[\s\S]*?\/\/ GENESIS_SNOW_COLOR_END/g,'')
   .replace(/\/\/ GENESIS_HF6_OPTICS_START[\s\S]*?\/\/ GENESIS_HF6_OPTICS_END/g,'');
}
function opticsHF6(fragment:string,expression:string,local:boolean):string{
 const block=`// GENESIS_HF6_OPTICS_START
 float genesisSnowBlendHF6=0.0;
 #ifdef USE_MAP
 genesisSnowBlendHF6=${expression};
 ${local&&fragment.includes('varying float vAquaBedDepth;')?'if(vAquaBedDepth>0.0) genesisSnowBlendHF6=0.0;':''}
 // Neutral snow albedo in linear colour space, not emission or white paint
 // driven by the mineral substrate. A little mineral detail remains at edges.
 float snowAlbedoDetailHF6=mix(0.91,1.0,clamp(dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722)),0.0,1.0));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.86,0.90,0.94)*snowAlbedoDetailHF6,genesisSnowBlendHF6);
 #endif
 // GENESIS_HF6_OPTICS_END`;
 const marker='#include <roughnessmap_fragment>';
 const full=fragment.includes(marker);
 let result=full?fragment.replace(marker,block+'\n'+marker):fragment.replace('#include <color_fragment>','#include <color_fragment>\n'+block);
 if(full&&result.includes('#include <metalnessmap_fragment>'))result=result.replace('#include <metalnessmap_fragment>',`// GENESIS_HF6_OPTICS_START
 roughnessFactor=mix(roughnessFactor,0.88,genesisSnowBlendHF6);
 // GENESIS_HF6_OPTICS_END
 #include <metalnessmap_fragment>`);
 // Capture the original geometric normal; remove only excess mineral/bump
 // contrast where snow actually covers the surface. No new normal derivative.
 if(full&&result.includes('#include <normal_fragment_maps>')&&result.includes('#include <emissivemap_fragment>')){
  result=result.replace('#include <normal_fragment_maps>',`// GENESIS_HF6_OPTICS_START
 vec3 snowBaseNormalHF6=normal;
 // GENESIS_HF6_OPTICS_END
 #include <normal_fragment_maps>`);
  result=result.replace('#include <emissivemap_fragment>',`// GENESIS_HF6_OPTICS_START
 if(genesisSnowBlendHF6>0.0){
  vec3 snowNormalHF6=mix(normal,snowBaseNormalHF6,0.70*genesisSnowBlendHF6);
  if(dot(snowNormalHF6,snowNormalHF6)>1e-8) normal=normalize(snowNormalHF6);
 }
 // GENESIS_HF6_OPTICS_END
 #include <emissivemap_fragment>`);
 }
 return result;
}
export function bindSnowMaterialHF4(material:THREE.MeshStandardMaterial,mask:THREE.DataTexture,local=false):void{
 if(snowMasksHF4.get(material)===mask)return;
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 snowMasksHF4.set(material,mask);
 material.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.uniforms['genesisSnowMaskHF4']={value:mask};
  if(local){
   shader.vertexShader='attribute float snowGroundHF4;\nvarying float vSnowGroundHF4;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSnowGroundHF4 = snowGroundHF4;');
  }
  shader.fragmentShader='uniform sampler2D genesisSnowMaskHF4;\n'+(local?'varying float vSnowGroundHF4;\n':'')+opticsHF6(removeSnowOpticsHF6(shader.fragmentShader),`clamp(texture2D(genesisSnowMaskHF4, vMapUv).r${local?' * clamp(vSnowGroundHF4, 0.0, 1.0)':''},0.0,1.0)`,local);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.6.HF6.snow.${local?'ground':'globe'}`;
 material.needsUpdate=true;
}
/** Local mask is absolute, not multiplied by an asynchronously loaded globe. */
const localSnowBoundHF5=new WeakSet<THREE.MeshStandardMaterial>();
export function bindSnowGroundHF5(material:THREE.MeshStandardMaterial):void{
 if(localSnowBoundHF5.has(material))return;localSnowBoundHF5.add(material);
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  prior.call(this,shader,renderer);
  shader.vertexShader=(shader.vertexShader.includes('attribute float snowGroundHF4;')?'':'attribute float snowGroundHF4;\n')+'varying float vLocalSnowHF5;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLocalSnowHF5 = snowGroundHF4;');
  shader.fragmentShader='varying float vLocalSnowHF5;\n'+opticsHF6(removeSnowOpticsHF6(shader.fragmentShader),'clamp(vLocalSnowHF5,0.0,1.0)',true);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.39.6.HF6.directGround`;
 material.needsUpdate=true;
}
/** One bounded, disposable, initially neutral texture per rendered body.
 * Sequential jobs yield between samples so system generation remains usable.
 * Closing the view abandons queued or unfinished results. */
let queueHF4:Promise<void>=Promise.resolve();
export function attachSnowMaterialHF4(material:THREE.MeshStandardMaterial,facts:EnvironmentFacts396,worldFactory:()=>EnvironmentWorld396|null,priority=false):{dispose():void}|null{
 const source=material.map;if(!source||!snowAtmosphereEligibleHF4(facts))return null;
 if(snowMasksHF4.has(material))return null;
 const w=512,h=256,data=new Uint8Array(w*h),mask=new THREE.DataTexture(data,w,h,THREE.RedFormat,THREE.UnsignedByteType);
 mask.name='GENESIS 39.6-HF6 cobertura nival continua';mask.colorSpace=THREE.NoColorSpace;mask.flipY=false;
 mask.wrapS=THREE.RepeatWrapping;mask.wrapT=THREE.ClampToEdgeWrapping;mask.minFilter=THREE.LinearFilter;mask.magFilter=THREE.LinearFilter;mask.generateMipmaps=false;mask.needsUpdate=true;
 let disposed=false;
 let resolved:EnvironmentWorld396|null|undefined;
 const resolveWorld=()=>{if(disposed)return null;if(resolved===undefined)resolved=worldFactory();return resolved;};
 snowWorldsHF5.set(material,resolveWorld);
 bindSnowMaterialHF4(material,mask);
 const job=async()=>{
  if(disposed)return;
  const world=resolveWorld();if(!world||disposed)return;
  const key398=environmentKey398(world,'snow');
  const cached398=key398?surfaceResourceCache398.get<Uint8Array>(key398):undefined;
  if(cached398&&cached398.length===data.length){data.set(cached398);mask.needsUpdate=true;return;}
  const input398=inputForWorld398(world);
  const parallel398=input398?await runEnvironment398({kind:'snow',input:input398},()=>disposed,priority?5:1):null;
  if(disposed)return;
  if(parallel398?.kind==='snow'&&parallel398.pixels instanceof Uint8Array&&parallel398.pixels.length===data.length){if(key398)surfaceResourceCache398.put(key398,parallel398.pixels,parallel398.pixels.byteLength+key398.length*2);data.set(parallel398.pixels);mask.needsUpdate=true;return;}
  const field=await buildSnowFieldHF4(world,()=>disposed,undefined,256,128,snowSurfaceOpacityHF6);
  if(!field||disposed)return;
  const pixels=snowRasterHF4(field,source,w,h);if(key398)surfaceResourceCache398.put(key398,pixels,pixels.byteLength+key398.length*2);data.set(pixels);mask.needsUpdate=true;
 };
 const failed=(error:unknown)=>{if(!disposed)console.warn("[GENESIS 39.6] No se pudo generar la cobertura nival orbital",error);};
 if(priority)void Promise.resolve().then(job).catch(failed);else queueHF4=queueHF4.then(job,job).catch(failed);
 return {dispose(){if(disposed)return;disposed=true;snowMasksHF4.delete(material);snowWorldsHF5.delete(material);mask.dispose();}};
}
