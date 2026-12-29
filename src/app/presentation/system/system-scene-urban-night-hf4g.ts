/** HF4g: immutable road/facade buffers. Evaluate the original artificial-night
 * curve on GPU with the same stellar and eclipse uniforms as the receiver.
 * No camera-dependent rebuild, CPU per-panel loop or per-frame buffer upload. */
import * as THREE from 'three';
import type {SystemScenePlanetLightBindingV1} from './system-scene-atmosphere-material';
import {ECLIPSE_GLSL_R8} from './system-scene-eclipses-orbvis1r8';
import {ARTIFICIAL_ROAD_INCIDENCE_GLSL_408,ARTIFICIAL_NIGHT_GLSL_408} from '../infrastructure/artificial-lighting-408';

export type UrbanNightKindHF4g='ROAD'|'FACADE';
export function patchUrbanNightVertexHF4g(vertex:string,kind:UrbanNightKindHF4g,eclipses:boolean):string{
 const common='#include <common>',color='#include <color_vertex>';
 if(!vertex.includes(common)||!vertex.includes(color))throw new Error('HF4g requires Three.js basic vertex shader chunks');
 const header=`
 varying float vHF4hNightAlpha;
 uniform vec3 uHF4gDirections[3];
 uniform vec3 uHF4gWeights;
 uniform float uHF4gRadius;
 uniform vec3 uHF4gNightRoad;
 ${eclipses?ECLIPSE_GLSL_R8:''}
 float hf4gNight(vec3 radial,vec3 pointView){
   float exposure=0.0;
   for(int i=0;i<3;i++){
     float weight=max(0.0,uHF4gWeights[i]);
     float n=length(uHF4gDirections[i]);
     if(weight<=0.0||n<=0.0)continue;
     float incidence=${ARTIFICIAL_ROAD_INCIDENCE_GLSL_408};
     if(incidence<=0.0)continue;
     float transmission=${eclipses?'genesisR8Transmission(pointView,i)':'1.0'};
     exposure+=incidence*weight*clamp(transmission,0.0,1.0);
   }
   float day=clamp(exposure,0.0,1.0);
   return ${ARTIFICIAL_NIGHT_GLSL_408};
 }
 `;
 // Same sample location as the HF3 CPU path: road vertex or radial projection
 // of the facade panel centre (NOT its face normal or each corner).
 const sample=kind==='ROAD'?`
   vec3 hf4gRadial=normalize(mat3(modelViewMatrix)*position);
   vec3 hf4gPoint=(modelViewMatrix*vec4(position,1.0)).xyz;
   float hf4hNight=hf4gNight(hf4gRadial,hf4gPoint);
   vColor.rgb=uHF4gNightRoad*hf4hNight;
   vHF4hNightAlpha=smoothstep(0.0,0.15,hf4hNight);
 `:`
   vHF4hNightAlpha=0.0;
   #ifdef USE_INSTANCING_COLOR
     vec3 hf4gRadial=normalize(mat3(modelViewMatrix)*instanceMatrix[3].xyz);
     vec3 hf4gPoint=(modelViewMatrix*vec4(normalize(instanceMatrix[3].xyz)*uHF4gRadius,1.0)).xyz;
     float hf4hNight=hf4gNight(hf4gRadial,hf4gPoint);
     vColor.rgb*=hf4hNight;
     vHF4hNightAlpha=smoothstep(0.0,0.15,hf4hNight);
   #endif
 `;
 return vertex.replace(common,`${common}\n${header}`).replace(color,`${color}\n${sample}`);
}
/** Daylight must reveal the actual terrain, not a black substitute road.
 * Discard zero-emission fragments and blend the twilight transition.
 * Opaque planet depth still hides the far hemisphere. */
export function patchUrbanNightFragmentHF4h(fragment:string):string{
 const common='#include <common>',color='#include <color_fragment>';
 if(!fragment.includes(common)||!fragment.includes(color))throw new Error('HF4h requires Three.js basic fragment shader chunks');
 return fragment.replace(common,`${common}\nvarying float vHF4hNightAlpha;`)
   .replace(color,`${color}\nif(vHF4hNightAlpha<=0.001)discard;\ndiffuseColor.a*=vHF4hNightAlpha;`);
}
export function installSystemSceneUrbanNightHF4g(material:THREE.MeshBasicMaterial,kind:UrbanNightKindHF4g,radius:number,light:SystemScenePlanetLightBindingV1):void{
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 const eclipse=light.eclipseORBVIS1R8;
 material.onBeforeCompile=(shader,renderer)=>{
   previous.call(material,shader,renderer);
   shader.uniforms['uHF4gDirections']={value:light.lightDirectionsView};
   shader.uniforms['uHF4gWeights']={value:light.lightWeightsView};
   shader.uniforms['uHF4gRadius']={value:radius};
   shader.uniforms['uHF4gNightRoad']={value:new THREE.Color(0x94b5cc)};
   if(eclipse)Object.assign(shader.uniforms,{
     uGenesisR8CenterView:{value:eclipse.centerView},uGenesisR8Sources:{value:eclipse.sources},
     uGenesisR8Occultors:{value:eclipse.occultors},uGenesisR8Counts:{value:eclipse.counts},
     uGenesisR8RingCount:eclipse.ringCount,uGenesisR8RingCenters:{value:eclipse.ringCenters},
     uGenesisR8RingNormals:{value:eclipse.ringNormals},uGenesisR8RingBands:{value:eclipse.ringBands},
   });
   shader.vertexShader=patchUrbanNightVertexHF4g(shader.vertexShader,kind,!!eclipse);
   shader.fragmentShader=patchUrbanNightFragmentHF4h(shader.fragmentShader);
 };
 // Invisible/daylight fragments must not write depth or mask the terrain.
 material.transparent=true;
 material.blending=THREE.AdditiveBlending;
 material.depthWrite=false;
 // A thin DoubleSide road is a single emission sheet, not a glass volume.
 if(kind==='ROAD')material.forceSinglePass=true;
 material.customProgramCacheKey=()=>`${key}|HF4h-R2-urban-night-${kind}-${eclipse?'R8':'direct'}`;
 material.needsUpdate=true;
}
