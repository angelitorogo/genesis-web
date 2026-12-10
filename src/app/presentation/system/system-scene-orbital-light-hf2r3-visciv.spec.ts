import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {buildSystemSceneOrbitalRingPlansV1,createSystemSceneOrbitalRingVisualV1,updateOrbitalRingNightLightsVISCIV6g} from './system-scene-artificial-satellites-visciv2';
import {createV2BodyLightBinding} from './system-scene-v2-body-lighting';
import {installOrbitalHullLightingHF2R2,createPreviewRingHullHF2R2,updatePreviewRingHullHF2R2} from './system-scene-orbital-hull-light-hf2r2';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39} from '../infrastructure/surface-orbital-light-39';
import {orbitalArtificialActivationHF2R3,HF2R3_LAMP_MARKER} from './system-scene-orbital-irradiance-hf2r3';
function compile(material:THREE.Material,library:typeof THREE.ShaderLib.standard){
  const shader={uniforms:{},vertexShader:library.vertexShader,fragmentShader:library.fragmentShader} as Parameters<THREE.Material['onBeforeCompile']>[0];
  material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);return shader;
}
const create=()=>createSystemSceneOrbitalRingVisualV1(buildSystemSceneOrbitalRingPlansV1(1,'VERY_ADVANCED')[0]!,1);
describe('GENESIS 39.4-HF2R3 — shared eclipse controlled architectural emission',()=>{
  it('retains the HF2R3 metal shadow-fill curve',()=>{
    expect(orbitalArtificialActivationHF2R3([1],[1])).toBe(0);
    expect(orbitalArtificialActivationHF2R3([1],[0])).toBe(1);
    expect(orbitalArtificialActivationHF2R3([1,.5],[0,1])).toBe(0);
    expect(orbitalArtificialActivationHF2R3([1,.03],[0,1])).toBe(1);
    const penumbra=orbitalArtificialActivationHF2R3([1],[.3]);expect(penumbra).toBeGreaterThan(0);expect(penumbra).toBeLessThan(1);
  });
  it('binds the shared eclipse field for metal and lens reflections, with permanent emission',()=>{
    const ring=create();try{
      const binding=createV2BodyLightBinding(false,true),irradiance=new THREE.Vector3(1,.5,0);
      installOrbitalHullLightingHF2R2(ring,binding,irradiance);
      const metal=ring.planetShadowVISCIV6m!.batches[0]!.mesh.material as THREE.MeshStandardMaterial;
      const hull=compile(metal,THREE.ShaderLib.standard);
      for(const mesh of [ring.nightBeaconsVISCIV6g!,...ring.architecturalLightsVISCIV6j!.map(l=>l.mesh)]){
        const lamp=mesh.material as THREE.MeshBasicMaterial,shader=compile(lamp,THREE.ShaderLib.basic);
        expect(lamp.userData[HF2R3_LAMP_MARKER]).toBe(true);
        expect(shader.uniforms['uGenesisR8Sources']!.value).toBe(hull.uniforms['uGenesisR8Sources']!.value);
        expect(shader.uniforms['uHF2R3Irradiance']!.value).toBe(irradiance);
        expect(shader.vertexShader).toContain('vHF2R3LampView=mvPosition.xyz');
        expect(shader.fragmentShader).not.toContain('outgoingLight * hf2r3Activation');
        expect(shader.fragmentShader).toContain('outgoingLight += vec3(0.035,0.045,0.055)*clamp(hf2r3Lens,0.0,1.0)');
      }
      const lamp=ring.nightBeaconsVISCIV6g!,initial=lamp.instanceColor!.array.slice(),matrix=lamp.instanceMatrix.array.slice();
      updateOrbitalRingNightLightsVISCIV6g(ring,[{direction:new THREE.Vector3(-1,0,0),weight:1}],true);
      expect(lamp.instanceColor!.array).toEqual(initial);expect(lamp.instanceMatrix.array).toEqual(matrix);
      ring.orbitalTrafficVISCIV6k!.group.traverse(o=>{if(o instanceof THREE.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])expect(m.userData[HF2R3_LAMP_MARKER]).toBeUndefined();});
      expect(hull.uniforms['uHF2R3Irradiance']!.value).toBe(irradiance);
    }finally{ring.resources.forEach(r=>r.dispose());}
  });
  it('HF2R4 keeps all architectural instance colours and matrices across stars, observer and reentry',()=>{
    for(const physical of [false,true]){
      const ring=create(),root=new THREE.Group(),profile=createSurfaceOrbitalProfile39();root.add(ring.group);
      try{
        if(physical)installOrbitalHullLightingHF2R2(ring,createV2BodyLightBinding(false,true),new THREE.Vector3(1,.5,0));
        const meshes=[ring.nightBeaconsVISCIV6g!,...ring.architecturalLightsVISCIV6j!.map(l=>l.mesh)];
        const colors=meshes.map(m=>m.instanceColor!.array.slice()),matrices=meshes.map(m=>m.instanceMatrix.array.slice());
        const c=new THREE.Color();
        for(let i=0;i<meshes[0]!.count;i++){
          meshes[0]!.getColorAt(i,c);expect(c.r).toBeCloseTo(ring.beaconColorVISCIV6g!.r*.392,6);
        }
        for(const [j,l] of ring.architecturalLightsVISCIV6j!.entries())for(let i=0;i<l.mesh.count;i++){
          meshes[j+1]!.getColorAt(i,c);expect(c.r).toBeCloseTo(l.colors[i]!.r*l.brightness[i]!*(.004+l.nighttimeIntensity),6);
        }
        const stable=()=>meshes.forEach((m,i)=>{expect(m.instanceColor!.array).toEqual(colors[i]);expect(m.instanceMatrix.array).toEqual(matrices[i]);});
        for(let visit=0;visit<2;visit++){
          for(const [x,night] of [[1,0],[-1,1],[1,.5],[-1,0],[1,1]] as const){
            const sources=[{direction:new THREE.Vector3(x,0,0),weight:1}];
            updateOrbitalRingNightLightsVISCIV6g(ring,sources,physical);
            enhanceSurfaceOrbitalLights39(ring.materials,ring,profile,ring.rotationPivot,root,sources,{night01:night,opticalDensity01:.5,up:new THREE.Vector3(0,1,0),sky:new THREE.Color('#445566')});
            stable();
          }
          restoreSurfaceOrbitalLights39(profile);stable();
        }
      }finally{restoreSurfaceOrbitalLights39(profile);ring.resources.forEach(r=>r.dispose());}
    }
  },15000);
  it('updates preview field on lamp-first draws and maintains flux during camera movement',()=>{
    const ring=create();try{
      createPreviewRingHullHF2R2(ring,1);updatePreviewRingHullHF2R2(ring,[{x:1,y:0,z:0,weight01:1,sourceRadiusSolar:1,sourceLuminositySolar:1,distanceAuHF14:1}],[],1);
      const mesh=ring.nightBeaconsVISCIV6g!,material=mesh.material as THREE.MeshBasicMaterial;
      const shader=compile(material,THREE.ShaderLib.basic);const scene=new THREE.Scene();scene.add(ring.group);
      const camera=new THREE.PerspectiveCamera();
      const draw=(x:number,z:number)=>{camera.position.set(x,0,z);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);mesh.onBeforeRender({} as THREE.WebGLRenderer,scene,camera,mesh.geometry,material,new THREE.Group());};
      draw(0,10);expect(shader.uniforms['uHF2R3Irradiance']!.value.toArray()).toEqual([1,0,0]);
      const source=shader.uniforms['uGenesisR8Sources']!.value[0] as THREE.Vector4;const initial=source.clone();draw(10,0);
      expect(source.w).toBe(initial.w);expect(source.clone().sub(initial).length()).toBeGreaterThan(1);expect(shader.uniforms['uHF2R3Irradiance']!.value.toArray()).toEqual([1,0,0]);
    }finally{ring.resources.forEach(r=>r.dispose());}
  });
});
