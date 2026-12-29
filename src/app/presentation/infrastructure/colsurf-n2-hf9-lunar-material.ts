import * as THREE from 'three';
import type {HF9Light} from './colsurf-n2-hf9-lunar-light';

/** Aislado por luna: los focos, ambiente y balizas de la colonia no intervienen.
 * Mantiene mapas de albedo, normales, bump y emisión intrínseca. */
/** Preserve only the already evaluated city-light term, never upstream natural light.
 * Host-only: other moons keep their exact original HF9 shader. */
export function hf9HostUrbanEmissionHF4(fragment:string,host:boolean):string{
  const term='genesisUrbanEmission * genesisUrbanVisibility * 2.30';
  return host&&fragment.includes('outgoingLight += '+term+';')?'+'+term:'';
}
export function hf9BindLunarMaterial(root:THREE.Object3D,hostUrbanHF4=false,deduplicateHF5=false){
  const directions={value:Array.from({length:3},()=>new THREE.Vector3())};
  const colors={value:Array.from({length:3},()=>new THREE.Color(0,0,0))};
  const veil={value:0}, sky={value:new THREE.Color(0,0,0)};
  const declarations=`
uniform vec3 hf9Directions[3];
uniform vec3 hf9Colors[3];
uniform float hf9Veil;
uniform vec3 hf9Sky;
vec3 hf9Incident(vec3 n){
  vec3 illumination=vec3(0.0);
  for(int i=0;i<3;i++){
    vec3 lightView=(viewMatrix*vec4(hf9Directions[i],0.0)).xyz;
    illumination+=hf9Colors[i]*max(0.0,dot(n,lightView));
  }
  return illumination;
}
vec3 hf9Contrast(vec3 value,vec3 illumination){
  float lit=clamp(max(max(illumination.r,illumination.g),illumination.b),0.0,1.0);
  return mix(value,hf9Sky,hf9Veil*(1.0-0.85*lit));
}
`;
  const uniforms={hf9Directions:directions,hf9Colors:colors,hf9Veil:veil,hf9Sky:sky};
  const seenHF5=new Set<THREE.Material>();
  root.traverse(obj=>{
    if(!(obj instanceof THREE.Mesh))return;
    for(const material of (Array.isArray(obj.material)?obj.material:[obj.material])){
      if(deduplicateHF5&&seenHF5.has(material))continue;
      if(deduplicateHF5)seenHF5.add(material);
      if(material instanceof THREE.MeshStandardMaterial){
        // Artificial ring hulls have their own per-star PBR eclipse binding.
        // HF9's globe colour approximation must not replace their reflected light.
        if(material.userData['genesisOrbitalHullLightHF2R2']===true||material.userData['genesisNaturalRingRINGVIS1']===true)continue;
        material.fog=false;
        const previous=material.onBeforeCompile;
        const previousKey=material.customProgramCacheKey();
        material.onBeforeCompile=function(shader,renderer){
          previous.call(this,shader,renderer);
          Object.assign(shader.uniforms,uniforms);
          shader.fragmentShader=declarations+shader.fragmentShader;
          const urbanHF4=hf9HostUrbanEmissionHF4(shader.fragmentShader,hostUrbanHF4);
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
            vec3 hf9Light=hf9Incident(normal);
            outgoingLight=hf9Contrast(diffuseColor.rgb*hf9Light+totalEmissiveRadiance${urbanHF4},hf9Light);
            #include <opaque_fragment>`);
        };
        material.customProgramCacheKey=()=> `${previousKey}|COLSURF.N2.HF9.localMoon.v1${hostUrbanHF4?"|hostUrbanHF4":""}`;
        material.needsUpdate=true;
      }else if(material instanceof THREE.ShaderMaterial&&material.name==='GENESIS moon atmosphere graded D3d'){
        Object.assign(material.uniforms,uniforms);
        material.fragmentShader=declarations+material.fragmentShader.replace(
          'gl_FragColor = vec4(uGenesisMoonAtmosphereColor, genesisAlpha);',
          `vec3 hf9Light=hf9Incident(genesisNormal);
          gl_FragColor=vec4(uGenesisMoonAtmosphereColor*hf9Light,genesisAlpha*clamp(max(max(hf9Light.r,hf9Light.g),hf9Light.b),0.0,1.0));`);
        material.needsUpdate=true;
      }
    }
  });
  return {update(lights:readonly HF9Light[],contrast:number,background:THREE.Color):void{
    for(let i=0;i<3;i++){
      const light=lights[i];
      if(light){directions.value[i]!.set(light.direction.x,light.direction.y,light.direction.z);
        colors.value[i]!.set(light.colorHex).multiplyScalar(light.gain);}
      else{directions.value[i]!.set(0,0,0);colors.value[i]!.setRGB(0,0,0);}
    }
    veil.value=contrast;sky.value.copy(background);
  }};
}
