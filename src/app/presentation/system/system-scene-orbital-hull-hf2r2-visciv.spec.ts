import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {buildSystemSceneOrbitalRingPlansV1,createSystemSceneOrbitalRingVisualV1,
  updateOrbitalRingNightLightsVISCIV6g} from './system-scene-artificial-satellites-visciv2';
import {createV2BodyLightBinding} from './system-scene-v2-body-lighting';
import {createPreviewRingHullHF2R2,updatePreviewRingHullHF2R2,installOrbitalHullLightingHF2R2,
  ORBITAL_HULL_LIGHT_HF2R2} from './system-scene-orbital-hull-light-hf2r2';
import {eclipseTransmissionR8,type EclipseSphereR8} from './system-scene-eclipses-orbvis1r8';

const plan=()=>buildSystemSceneOrbitalRingPlansV1(1,'VERY_ADVANCED')[0]!;
const sphere=(id:string,x:number,y:number,z:number,radius:number):EclipseSphereR8=>({id,center:[x,y,z],radius});
function compile(material:THREE.MeshStandardMaterial){
  const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,
    fragmentShader:THREE.ShaderLib.standard.fragmentShader} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
  material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  return shader;
}
describe('GENESIS 39.4-HF2R2 — independent reflected stellar light on artificial ring hulls',()=>{
  it('uses the real Three.js chunks, excludes traffic and lamps, keeps albedo and instance geometry',()=>{
    const ring=createSystemSceneOrbitalRingVisualV1(plan(),1);
    try{
      const hull=ring.planetShadowVISCIV6m!.batches[0]!.mesh;
      const metal=hull.material as THREE.MeshStandardMaterial;
      const colour=metal.color.clone(),roughness=metal.roughness,metalness=metal.metalness;
      const matrix=hull.instanceMatrix.array.slice();
      const binding=createV2BodyLightBinding(false,true);
      installOrbitalHullLightingHF2R2(ring,binding);
      const key=metal.customProgramCacheKey();
      installOrbitalHullLightingHF2R2(ring,binding);
      expect(metal.customProgramCacheKey()).toBe(key);
      const shader=compile(metal);
      expect(shader.fragmentShader).toContain('HF2R2: ring receives only its explicit stars');
      expect(shader.fragmentShader).toContain('weight *= genesisR8T[genesisR7Index];');
      expect(shader.fragmentShader).toContain('hf2r2StellarRay');
      expect(shader.fragmentShader).not.toContain('totalEmissiveRadiance *=');
      expect(shader.uniforms['uGenesisR8Sources']!.value).toBe(binding.eclipseORBVIS1R8!.sources);
      ring.orbitalTrafficVISCIV6k!.group.traverse(object=>{
        if(object instanceof THREE.Mesh)for(const m of Array.isArray(object.material)?object.material:[object.material])
          expect(m.userData[ORBITAL_HULL_LIGHT_HF2R2]).toBeUndefined();
      });
      expect((ring.nightBeaconsVISCIV6g!.material as THREE.Material).userData[ORBITAL_HULL_LIGHT_HF2R2]).toBeUndefined();
      updateOrbitalRingNightLightsVISCIV6g(ring,[{direction:new THREE.Vector3(1,0,0),weight:1}],true);
      expect(metal.color.equals(colour)).toBe(true);expect(metal.roughness).toBe(roughness);expect(metal.metalness).toBe(metalness);
      expect(hull.instanceMatrix.array).toEqual(matrix);
      const white=new THREE.Color();hull.getColorAt(0,white);expect(white.toArray()).toEqual([1,1,1]);
    }finally{ring.resources.forEach(r=>r.dispose());}
  });
  it('separates local moon and host shadows for each finite stellar disk',()=>{
    const a=sphere('A',100,0,0,1),b=sphere('B',-100,0,0,1),host=sphere('host',0,0,0,1),moon=sphere('moon',4,0,0,.2);
    expect(eclipseTransmissionR8([-2,0,0],a,[host]).transmission).toBe(0);
    expect(eclipseTransmissionR8([-2,0,0],b,[host]).transmission).toBe(1);
    expect(eclipseTransmissionR8([2,0,0],a,[host,moon]).transmission).toBe(0);
    const t=eclipseTransmissionR8([-2,1.02,0],a,[host]).transmission;
    expect(t).toBeGreaterThan(0);expect(t).toBeLessThan(1);
  });
  it('keeps projected preview uniforms bound across camera turns and host translations',()=>{
    const ring=createSystemSceneOrbitalRingVisualV1(plan(),1);
    try{
      createPreviewRingHullHF2R2(ring,1);
      updatePreviewRingHullHF2R2(ring,[{x:1,y:0,z:0,weight01:1,sourceRadiusSolar:1,distanceAuHF14:1}],
        [{id:'moon',center:[4,0,0],radius:.2}],1);
      const mesh=ring.planetShadowVISCIV6m!.batches[0]!.mesh,metal=mesh.material as THREE.MeshStandardMaterial;
      const shader=compile(metal),key=metal.customProgramCacheKey();
      const scene=new THREE.Scene();scene.add(ring.group);
      const camera=new THREE.PerspectiveCamera();camera.position.set(0,0,10);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);
      const draw=()=>{scene.updateMatrixWorld(true);mesh.onBeforeRender({} as THREE.WebGLRenderer,scene,camera,mesh.geometry,metal,new THREE.Group());};
      draw();const sources=shader.uniforms['uGenesisR8Sources']!.value as THREE.Vector4[];
      const initial=sources[0]!.clone();expect(initial.x).toBeGreaterThan(0);
      camera.position.set(10,0,0);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);ring.group.position.set(100,20,0);draw();
      expect(sources[0]!.clone().sub(initial).length()).toBeGreaterThan(1);
      expect(sources[0]!.w).toBe(initial.w);
      expect(metal.customProgramCacheKey()).toBe(key);
      expect(shader.uniforms['uGenesisLightWeights']!.value.toArray()).toEqual([1,0,0]);
    }finally{ring.resources.forEach(r=>r.dispose());}
  });
});
