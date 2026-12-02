import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import { EclipseIndexR8, eclipseCandidatesR8, eclipseTransmissionR8, eclipseRingTransmissionR8, type EclipseSphereR8 } from './system-scene-eclipses-orbvis1r8';
import { createEclipseBindingR8, updateEclipseBindingR8, eclipsePointWeightsR8 } from './system-scene-eclipse-binding-orbvis1r8';
import { createV2BodyLightBinding, v2SmallBodyDayNightProfile } from './system-scene-v2-body-lighting';
import { installSystemSceneDayNightMaterialV1 } from './system-scene-atmosphere-material';
const sphere=(id:string,x:number,y:number,z:number,radius:number):EclipseSphereR8=>({id,center:[x,y,z],radius});
const star=sphere('A',100,0,0,2),planet=sphere('p',50,0,0,3),moon=sphere('m',0,0,0,1);
const at=(y:number)=>eclipseTransmissionR8([0,y,0],star,[planet]).transmission;
describe('ORBVIS.1R8 finite multi-star eclipses',()=>{
  it('distinguishes umbra, penumbra, full light and impossible depth',()=>{
    expect(at(0)).toBe(0);expect(at(6)).toBeGreaterThan(0);expect(at(6)).toBeLessThan(1);expect(at(12)).toBe(1);
    expect(eclipseTransmissionR8(moon.center,star,[sphere('behind',110,0,0,3)]).transmission).toBe(1);
    expect(eclipseTransmissionR8(moon.center,star,[sphere('behind',-10,0,0,3)]).transmission).toBe(1);
  });
  it('union is order invariant and does not double-count coincident silhouettes',()=>{
    const a=sphere('a',50,.5,0,.7),b={...a,id:'b'};
    const single=eclipseTransmissionR8(moon.center,star,[a]).transmission;
    expect(eclipseTransmissionR8(moon.center,star,[a,b]).transmission).toBeCloseTo(single,2);
    expect(eclipseTransmissionR8(moon.center,star,[a,b]).transmission).toBe(eclipseTransmissionR8(moon.center,star,[b,a]).transmission);
  });
  it('keeps A/B/C weights unchanged except for the blocked source and uses one spatial field',()=>{
    const b=sphere('B',0,100,0,2),c=sphere('C',0,0,100,2),binding=createEclipseBindingR8();
    const all=[moon,star,b,c,planet];
    updateEclipseBindingR8(binding,moon,[star,b,c],new EclipseIndexR8(all),new THREE.Matrix4(),['A']);
    const before=new THREE.Vector3(1,.08,.03),after=eclipsePointWeightsR8(binding,new THREE.Vector3(),before,new THREE.Vector3());
    expect(after.toArray()).toEqual([0,.08,.03]);expect(before.toArray()).toEqual([1,.08,.03]);
    expect(binding.homeSlots.x).toBe(0);
  });
  it('keeps natural ring gaps and translucency',()=>{
    const source=sphere('A',0,0,100,.001);
    const ring={...sphere('ring',0,0,50,5),normal:[0,0,1] as const,bands:[{inner:1,outer:2,opacity:.6}]};
    expect(eclipseRingTransmissionR8([3,0,0],source,[ring])).toBeCloseTo(.4,4);
    expect(eclipseRingTransmissionR8([0,0,0],source,[ring])).toBe(1);
  });
  it('conservative spatial index does not discard eligible occultors',()=>{
    const objects=Array.from({length:250},(_,i)=>sphere(String(i),i%101,Math.sin(i)*50,Math.cos(i)*20,1+i%3));
    const index=new EclipseIndexR8(objects);
    expect(eclipseCandidatesR8(moon,star,index.query(moon,star))).toEqual(eclipseCandidatesR8(moon,star,objects));
  });
  it('connects the actual Three StandardMaterial compile hook for simple and multiple stars',()=>{
    for(const multiple of [false,true]){
      const binding=createV2BodyLightBinding(multiple,true),material=new THREE.MeshStandardMaterial();
      installSystemSceneDayNightMaterialV1(material,v2SmallBodyDayNightProfile(),binding);
      const shader={uniforms:{},vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
      material.onBeforeCompile(shader as unknown as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0],{} as THREE.WebGLRenderer);
      expect(shader.fragmentShader).toContain('genesisR8Transmissions(geometryPosition)');
      expect(shader.fragmentShader).toContain(multiple?'weight *= genesisR8T[genesisR7Index]':'directLight.color *= genesisR8T.x');
      expect(material.customProgramCacheKey()).toContain('ORBVIS1R8-ECLIPSE');material.dispose();
    }
  });
});
