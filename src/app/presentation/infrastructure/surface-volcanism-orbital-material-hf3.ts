import type * as THREE from 'three';

const bound=new WeakSet<THREE.MeshStandardMaterial>();
/** Attach after day/night + R8. Native emission must NOT also be assigned
 * as material.emissiveMap: it would be counted twice on the day side. The
 * original atlas lives with the texture lease and survives LOD map swaps. */
export function bindVolsurfOrbitalHF3(material:THREE.MeshStandardMaterial,texture:THREE.Texture,scale:number):void{
 if(bound.has(material))return;
 bound.add(material);
 const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms['uGenesisVolsurfThermalHF3']={value:texture};
  shader.uniforms['uGenesisVolsurfRadianceHF3']={value:scale};
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform sampler2D uGenesisVolsurfThermalHF3;
uniform float uGenesisVolsurfRadianceHF3;`)
   .replace('#include <opaque_fragment>',`// VOLSURF.1-HF3: endogenous heat, independent of all stellar weights.
   vec3 volsurfOrbitalHeatHF3=texture2D(uGenesisVolsurfThermalHF3,vMapUv).rgb;
   float volsurfOrbitalVisibilityHF3=mix(1.0,0.18,smoothstep(0.06,0.8,genesisDayFactor));
   outgoingLight+=volsurfOrbitalHeatHF3*uGenesisVolsurfRadianceHF3*volsurfOrbitalVisibilityHF3;
   #include <opaque_fragment>`);
 };
 material.customProgramCacheKey=()=>`${key}|GENESIS.VOLSURF.1-HF3-ORBITAL`;
 material.needsUpdate=true;
}
