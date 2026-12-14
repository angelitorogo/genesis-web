import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachMetroGlowHF6fR7,HF6F_R7_GLOW_LIMIT,HF6F_R7_HAZE_LIMIT,type MetroGlowHF6fR7} from './surface-metropolis-glow-hf6f-r7-39';

describe('GENESIS 39.4-HF6f-R7 · local selective neon glow',()=>{
 it('batches actual emitters and bounds the glow and haze budget',()=>{
  const layer=new THREE.Group();let night=0;
  const make=(i:number,haze:boolean):MetroGlowHF6fR7=>({centre:new THREE.Vector3(i,2,0),width:1,height:1,color:[.01,.5,1],strength:haze?.10:.70,haze,night:()=>night});
  const glow=attachMetroGlowHF6fR7(layer,[...Array.from({length:200},(_,i)=>make(i,false)),...Array.from({length:10},(_,i)=>make(i,true))]);
  expect(glow).not.toBeNull();expect(layer.children).toHaveLength(1);
  const mesh=layer.children[0] as THREE.Mesh<THREE.InstancedBufferGeometry,THREE.ShaderMaterial>;
  expect(mesh.geometry.instanceCount).toBe(HF6F_R7_GLOW_LIMIT+HF6F_R7_HAZE_LIMIT);
  expect(mesh.material.depthTest).toBe(true);expect(mesh.material.depthWrite).toBe(false);expect(mesh.material.blending).toBe(THREE.AdditiveBlending);
  glow!.update();expect(mesh.visible).toBe(false);
  night=1;glow!.update();expect(mesh.visible).toBe(true);
  const attr=mesh.geometry.getAttribute('hfGlowNight');expect(attr.getX(0)).toBe(1);expect(attr.getX(attr.count-1)).toBe(1);
  night=0;glow!.update();expect(mesh.visible).toBe(false);expect(attr.getX(0)).toBe(0);
  glow!.dispose();expect(layer.children).toHaveLength(0);
 });
 it('does not allocate anything without actual emitters',()=>{
  const layer=new THREE.Group();expect(attachMetroGlowHF6fR7(layer,[])).toBeNull();expect(layer.children).toHaveLength(0);
 });
});
