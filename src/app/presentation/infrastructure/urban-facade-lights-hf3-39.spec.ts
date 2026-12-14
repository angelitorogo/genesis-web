import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createUrbanFacadeSamplerHF3} from './urban-facade-lights-hf3-39';
import {surfaceArtificialNight39} from './surface-settlement-catalog-39';

describe('HF3: actual facade contacts and common stellar exposure',()=>{
 for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'])for(const advanced of [false,true]){
  it(`attaches multiple panels to real transformed surfaces (${lineage}, ${advanced})`,()=>{
   const sampler=createUrbanFacadeSamplerHF3();
   const geometries=[new THREE.BoxGeometry(1,1,1),new THREE.CylinderGeometry(.42,.48,1,10),new THREE.SphereGeometry(.5,12,10)];
   const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
   try{
    for(const geometry of geometries){
     const frame=new THREE.Matrix4().compose(new THREE.Vector3(.01,.002,.001),new THREE.Quaternion().setFromEuler(new THREE.Euler(.1,.8,.2)),new THREE.Vector3(.0003,.0012,.00024));
     const panels=sampler.sample(geometry,frame,1,lineage,advanced);
     expect(panels.length).toBeGreaterThan(8);
     const mesh=new THREE.Mesh(geometry,material);mesh.matrixAutoUpdate=false;mesh.matrix.copy(frame);mesh.updateMatrixWorld(true);
     for(const panel of panels){
      const origin=new THREE.Vector3(),scale=new THREE.Vector3(),q=new THREE.Quaternion();panel.decompose(origin,q,scale);
      const inward=new THREE.Vector3(0,0,-1).applyQuaternion(q);
      const hit=new THREE.Raycaster(origin,inward).intersectObject(mesh,false)[0];
      expect(hit).toBeDefined();expect(hit!.distance).toBeGreaterThan(scale.z*.5);expect(hit!.distance).toBeLessThan(scale.z*2);
     }
    }
   }finally{sampler.dispose();material.dispose();geometries.forEach(g=>g.dispose());}
  });
 }
 it('adds perimeter markers on actual port roofs',()=>{
  const sampler=createUrbanFacadeSamplerHF3(),geometry=new THREE.BoxGeometry(1,1,1);
  const frame=new THREE.Matrix4().makeScale(.001,.0001,.001);
  try{
   const panels=sampler.sample(geometry,frame,1,'HUMANOID',true,true);
   expect(panels.filter(m=>m.elements[13]!>.00005)).toHaveLength(12);
  }finally{sampler.dispose();geometry.dispose();}
 });
 it('does not extinguish artificial lighting during eclipses or invent nonphysical sources',()=>{
  const up=[1,0,0],star={x:1,y:0,z:0,weight01:1};
  expect(surfaceArtificialNight39(up,[star])).toBe(0);
  expect(surfaceArtificialNight39(up,[{...star,transmission01:0}])).toBe(1);
  expect(surfaceArtificialNight39(up,[{...star,physicallyResolved:false}])).toBe(1);
  expect(surfaceArtificialNight39(up,[{...star,weight01:.5},{...star,x:-1,weight01:.5}])).toBeCloseTo(.5);
  expect(surfaceArtificialNight39(up,[{...star,x:-1,weight01:.2},{...star,weight01:.4},{...star,weight01:.4}])).toBeLessThan(.2);
 });
});
