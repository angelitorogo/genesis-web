import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,orbitalOpticalBlendsHF1j} from './surface-orbital-light-39';

describe('GENESIS 39.4-HF1k — repeat surface visits',()=>{
 it('rebinds the current observer after orbital return, including a return without an intervening render',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group();root.add(pivot);
  const geo=new THREE.BoxGeometry(),hull=new THREE.MeshStandardMaterial({color:0x728294}),lamp=new THREE.MeshBasicMaterial({color:0xaaddff});
  pivot.add(new THREE.Mesh(geo,hull),new THREE.Mesh(geo,lamp));
  const materials=[hull,lamp],profile=createSurfaceOrbitalProfile39();
  const bindings=[{material:hull,baseColor:hull.color.clone(),role:'body' as const}];
  const original=materials.map(m=>({hook:m.onBeforeCompile,key:m.customProgramCacheKey,fog:m.fog,color:m.color.clone()}));
  type Shader=Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
  // Model the renderer's per-material program cache: needsUpdate alone does
  // not guarantee another onBeforeCompile for a previously seen program key.
  const cache=new Map<THREE.Material,Map<string,Shader>>();
  let invalidations=0,compilations=0;
  for(const m of materials)m.addEventListener('dispose',()=>{cache.delete(m);invalidations++;});
  const render=(m:typeof materials[number]):Shader=>{
   let programs=cache.get(m);if(!programs){programs=new Map();cache.set(m,programs);}
   const key=m.customProgramCacheKey();let shader=programs.get(key);
   if(!shader){const lib=m instanceof THREE.MeshStandardMaterial?THREE.ShaderLib.standard:THREE.ShaderLib.basic;
    shader={...lib,uniforms:THREE.UniformsUtils.clone(lib.uniforms)} as Shader;
    m.onBeforeCompile(shader,{} as THREE.WebGLRenderer);programs.set(key,shader);compilations++;}
   return shader;
  };
  const update=(night01:number,visit:number)=>enhanceSurfaceOrbitalLights39(bindings,undefined,profile,pivot,root,[],{
   night01,opticalDensity01:.2+.1*visit,up:new THREE.Vector3(0,1,0),sky:new THREE.Color(.15,.2+.05*visit,.3)});
  const opticalKeys:string[]=[];
  try{
   materials.forEach(render); // Orbital view before first surface visit.
   for(let visit=0;visit<6;visit++){
    const before=invalidations;update(visit%2,visit);expect(invalidations-before).toBe(2);
    const shaders=materials.map(render);const compiled=compilations;
    opticalKeys.push(hull.customProgramCacheKey());
    for(const n of [0,.5,1,.25,0,1]){
     update(n,visit);
     for(const [i,m] of materials.entries()){
      const u=profile.materials.get(m)!.uniforms,shader=shaders[i]!;
      expect(shader.uniforms['hf1bNight']).toBe(u.hf1bNight);
      expect(shader.uniforms['hf1jHazeBlend']).toBe(u.hf1jHazeBlend);
      expect(shader.uniforms['hf1bDensity']?.value).toBeCloseTo(.2+.1*visit);
      expect(shader.uniforms['hf1bSky']?.value.g).toBeCloseTo(.2+.05*visit);
      expect(shader.uniforms['hf1jHazeBlend']?.value).toBe(orbitalOpticalBlendsHF1j(n).atmosphericHazeBlend);
      expect(shader.uniforms['hf1jMetalBlend']?.value).toBe(i===0?orbitalOpticalBlendsHF1j(n).orbitalMaterialNightBlend:0);
      expect(render(m)).toBe(shader);
     }
    }
    expect(compilations).toBe(compiled);expect(invalidations-before).toBe(2);
    restoreSurfaceOrbitalLights39(profile);restoreSurfaceOrbitalLights39(profile);
    expect(invalidations-before).toBe(4);expect(profile.materials.size).toBe(0);expect(profile.assets.size).toBe(0);
    for(const [i,m] of materials.entries()){
     expect(m.onBeforeCompile).toBe(original[i]!.hook);expect(m.customProgramCacheKey).toBe(original[i]!.key);
     expect(m.fog).toBe(original[i]!.fog);expect(m.color.equals(original[i]!.color)).toBe(true);
     // Alternate actual orbital return renders and immediate reopening.
     if(visit%2===0)expect(render(m).uniforms['hf1bNight']).toBeUndefined();
    }
   }
   expect(new Set(opticalKeys).size).toBe(1);
  }finally{restoreSurfaceOrbitalLights39(profile);geo.dispose();materials.forEach(m=>m.dispose());}
 });
});
