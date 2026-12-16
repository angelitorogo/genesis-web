import * as THREE from 'three';
import {hostAtmosphericVeilHF1} from './colsurf-hostvis-hf1-optics';

/** Host visual only. Keep the existing lighting, opacity, depth and shader
 * hooks. Apply a single optical transfer after lighting/tone mapping and output colour conversion for stock
 * materials. HF2 attenuates DISPLAY contrast, including bright untonemapped
 * orbital lamps. Transparent shells retain their alpha. */
export function bindHostAtmosphereHF1(root:THREE.Object3D){
  const veil={value:0}, sky={value:new THREE.Color()};
  const declarations='uniform float hostVeilHF1;\nuniform vec3 hostSkyHF1;\n';
  const transfer='gl_FragColor.rgb = mix(gl_FragColor.rgb, hostSkyHF1, hostVeilHF1);';
  // Match the visible sky in the renderer output colour space. The branch
  // keeps vacuum exactly unchanged, including any HDR values.
  const displayTransfer=`if (hostVeilHF1 > 0.0) {
    vec3 hostDisplaySkyHF2 = linearToOutputTexel(vec4(hostSkyHF1, 1.0)).rgb;
    gl_FragColor.rgb = mix(clamp(gl_FragColor.rgb, 0.0, 1.0), hostDisplaySkyHF2, hostVeilHF1);
  }`;
  const seen=new Set<THREE.Material>();
  root.traverse(obj=>{
    if(!(obj instanceof THREE.Mesh))return;
    for(const material of Array.isArray(obj.material)?obj.material:[obj.material]){
      if(seen.has(material))continue;
      seen.add(material);
      if(material instanceof THREE.MeshStandardMaterial||material instanceof THREE.MeshBasicMaterial){
        const previous=material.onBeforeCompile,key=material.customProgramCacheKey();
        material.onBeforeCompile=function(shader,renderer){
          previous.call(this,shader,renderer);
          shader.uniforms['hostVeilHF1']=veil;shader.uniforms['hostSkyHF1']=sky;
          shader.fragmentShader=declarations+shader.fragmentShader.replace('#include <colorspace_fragment>','#include <colorspace_fragment>\n'+displayTransfer);
        };
        material.customProgramCacheKey=()=>`${key}|GENESIS.HOSTVIS.1.HF2.localAtmosphere`;
        material.needsUpdate=true;
      }else if(material instanceof THREE.ShaderMaterial&&material.name==='GENESIS atmosphere limb 25.6'){
        const marker='gl_FragColor = vec4(genesisTint, genesisAlpha);';
        if(!material.fragmentShader.includes(marker))continue;
        material.uniforms['hostVeilHF1']=veil;material.uniforms['hostSkyHF1']=sky;
        material.fragmentShader=declarations+material.fragmentShader.replace(marker,marker+'\n'+transfer);
        material.needsUpdate=true;
      }
    }
  });
  return {update(density:number,night:number,elevation:number,background:THREE.Color):void{
    veil.value=hostAtmosphericVeilHF1(density,night,elevation);sky.value.copy(background);
  }};
}
