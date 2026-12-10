import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {buildSystemSceneOrbitalRingPlansV1,createSystemSceneOrbitalRingVisualV1,updateOrbitalRingNightLightsVISCIV6g} from './system-scene-artificial-satellites-visciv2';
import {createV2BodyLightBinding} from './system-scene-v2-body-lighting';
import {installOrbitalHullLightingHF2R2,createPreviewRingHullHF2R2,updatePreviewRingHullHF2R2} from './system-scene-orbital-hull-light-hf2r2';
import {updateEclipseBindingR8,eclipsePointWeightsR8} from './system-scene-eclipse-binding-orbvis1r8';
import type {EclipseSphereR8} from './system-scene-eclipses-orbvis1r8';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39} from '../infrastructure/surface-orbital-light-39';
const create=()=>createSystemSceneOrbitalRingVisualV1(buildSystemSceneOrbitalRingPlansV1(1,'VERY_ADVANCED')[0]!,1);
function compile(material:THREE.Material,library:typeof THREE.ShaderLib.standard){
  const shader={uniforms:{},vertexShader:library.vertexShader,fragmentShader:library.fragmentShader} as Parameters<THREE.Material['onBeforeCompile']>[0];
  material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);return shader;
}
const sphere=(id:string,x:number,y:number,z:number,radius:number):EclipseSphereR8=>({id,center:[x,y,z],radius});
const host=sphere('host',0,0,0,1),a=sphere('A',100,0,0,1),b=sphere('B',-100,0,0,1),moon=sphere('moon',4,0,0,.2);
describe('GENESIS 39.4-HF2R5 — contrast and physical shadows on ring metal',()=>{
  it('uses the exact instanced fragment in the R8 field and does not increase metal radiance in eclipse',()=>{
    const ring=create();try{
      const binding=createV2BodyLightBinding(true,true);
      installOrbitalHullLightingHF2R2(ring,binding);
      const mesh=ring.planetShadowVISCIV6m!.batches[0]!.mesh,metal=mesh.material as THREE.MeshStandardMaterial;
      const shader=compile(metal,THREE.ShaderLib.standard);
      expect(shader.vertexShader).toContain('vHF2R5HullView=mvPosition.xyz');
      expect(shader.fragmentShader).toContain('genesisR8Transmissions(vHF2R5HullView)');
      expect(shader.fragmentShader).toContain('weight *= genesisR8T[genesisR7Index]');
      expect(shader.fragmentShader).toContain('if(uGenesisR8Sources[genesisR7Index].w<=0.0)weight=0.0');
      expect(shader.fragmentShader).toContain('outgoingLight+=hf2r3Tint*hf2r3Radiance+hf2r3Bounce');
      expect(shader.fragmentShader).not.toContain('float hf2r3Activation =');
      expect(shader.fragmentShader).toContain('outgoingLight-totalEmissiveRadiance');
      expect(metal.customProgramCacheKey()).toContain('HF2R5');
      const eclipse=binding.eclipseORBVIS1R8!,weights=new THREE.Vector3(.7,.3,0),out=new THREE.Vector3();
      for(const view of [new THREE.Matrix4(),new THREE.Matrix4().makeRotationZ(Math.PI/2),new THREE.Matrix4().makeTranslation(3,-2,-10)]){
        updateEclipseBindingR8(eclipse,{...host,radius:3},[a,b],[host],view,[],true);
        expect(shader.uniforms['uGenesisR8Sources']!.value).toBe(eclipse.sources);
        const point=new THREE.Vector3(-2,0,0).applyMatrix4(view);
        eclipsePointWeightsR8(eclipse,point,weights,out);expect(out.x).toBeCloseTo(0,8);expect(out.y).toBeCloseTo(.3,8);
        const exterior=new THREE.Vector3(-1.1,1.3,0).applyMatrix4(view);
        eclipsePointWeightsR8(eclipse,exterior,weights,out);expect(out.x).toBeCloseTo(.7,8);
        updateEclipseBindingR8(eclipse,{...host,radius:3},[a],[host,moon],view,[],true);
        eclipsePointWeightsR8(eclipse,new THREE.Vector3(2,0,0).applyMatrix4(view),new THREE.Vector3(1,0,0),out);
        expect(out.x).toBeCloseTo(0,8);
      }
    }finally{ring.resources.forEach(r=>r.dispose());}
  });
  it('retains the same hull shader and permanent architectural lamps on surface reentry and projected host scaling',()=>{
    const ring=create(),scene=new THREE.Scene(),root=new THREE.Group(),profile=createSurfaceOrbitalProfile39();scene.add(root);root.add(ring.group);
    try{
      createPreviewRingHullHF2R2(ring,1);
      updatePreviewRingHullHF2R2(ring,[{x:1,y:0,z:0,weight01:1,sourceRadiusSolar:1,distanceAuHF14:1}],[],1);
      const hull=ring.planetShadowVISCIV6m!.batches[0]!.mesh,metal=hull.material as THREE.MeshStandardMaterial;
      const lamps=[ring.nightBeaconsVISCIV6g!,...ring.architecturalLightsVISCIV6j!.map(l=>l.mesh)];
      const initial=lamps.map(m=>m.instanceColor!.array.slice());
      const camera=new THREE.PerspectiveCamera(),sources=[{direction:new THREE.Vector3(1,0,0),weight:1}];
      for(const scale of [1,30,.5]){
        root.scale.setScalar(scale);camera.position.set(0,0,10*scale);camera.lookAt(0,0,0);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
        for(const night of [0,.5,1]){
          enhanceSurfaceOrbitalLights39(ring.materials,ring,profile,ring.rotationPivot,root,sources,{night01:night,opticalDensity01:.6,up:new THREE.Vector3(0,1,0),sky:new THREE.Color('#445566')});
          const shader=compile(metal,THREE.ShaderLib.standard);
          hull.onBeforeRender({} as THREE.WebGLRenderer,scene,camera,hull.geometry,metal,new THREE.Group());
          expect(shader.fragmentShader).toContain('genesisR8Transmissions(vHF2R5HullView)');
          expect(shader.fragmentShader).toContain('hf1bTransmission');
          expect(shader.uniforms['hf1iNight']!.value).toBe(0);
          expect(shader.uniforms['hf1jMetalBlend']!.value).toBe(0);
          const occultors=shader.uniforms['uGenesisR8Occultors']!.value as THREE.Vector4[];
          expect(occultors[0]!.w).toBeCloseTo(scale,7);
          updateOrbitalRingNightLightsVISCIV6g(ring,sources,true);
          lamps.forEach((m,i)=>expect(m.instanceColor!.array).toEqual(initial[i]));
        }
        restoreSurfaceOrbitalLights39(profile);
        expect(compile(metal,THREE.ShaderLib.standard).fragmentShader).toContain('genesisR8Transmissions(vHF2R5HullView)');
      }
    }finally{restoreSurfaceOrbitalLights39(profile);ring.resources.forEach(r=>r.dispose());}
  },15000);
});
