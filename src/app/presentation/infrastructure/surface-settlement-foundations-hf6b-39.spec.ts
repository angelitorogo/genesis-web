import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';

// A mild nonzero slope triggers the foundation branch, unlike a flat fixture.
// Compare the actual instanced geometry to the footprint of its building.
describe('39.4-HF6b · foundations cannot cover the landscape',()=>{
 for(const tier of ['ADVANCED','VERY_ADVANCED'] as const){
  for(const lineage of ['HUMANOID','REPTILIAN','INSECTOID'] as const){
   it(`contains foundations within the building footprint (${tier}/${lineage})`,()=>{
    const radius=.8;
    const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier,bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[{id:'city0',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8}],links:[]};
    const root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group();
    const surface=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
    root.add(site,old,surface);site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
    const binding=attachSurfaceSettlements39(site,surface,radius,.0001*radius,plan,null,old,[],[],(x,z)=>({ground:.04*x+.07*z,water:null}),{tier,lineage});
    try{
     expect(binding.count).toBe(9);
     const layer=site.children[0]!;
     const foundation=layer.getObjectByName('HF6 building foundations');
     expect(foundation).toBeInstanceOf(THREE.InstancedMesh);
     const dimensions=(mesh:THREE.InstancedMesh)=>{
      const matrix=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
      return Array.from({length:mesh.count},(_,i)=>{mesh.getMatrixAt(i,matrix);matrix.decompose(p,q,s);return [s.x,s.z] as const;});
     };
     const names=['HF6 humanoid/reptilian main volumes','HF6 civic/accent volumes','HF6 transport/spaceport structures','HF6 spires','HF6 hive domes'];
     const buildings=names.flatMap(name=>{const mesh=layer.getObjectByName(name);return mesh instanceof THREE.InstancedMesh?dimensions(mesh):[];});
     const foundations=dimensions(foundation as THREE.InstancedMesh);
     expect(buildings).toHaveLength(9);expect(foundations).toHaveLength(9);
     for(const [w,d] of foundations){
      expect(w).toBeGreaterThan(0);expect(d).toBeGreaterThan(0);
      expect(Math.max(w,d)).toBeLessThan(radius*.002);
      expect(buildings.some(([bw,bd])=>Math.abs(w-bw)<radius*1e-8&&Math.abs(d-bd)<radius*1e-8)).toBe(true);
     }
    }finally{binding.dispose();surface.geometry.dispose();surface.material.dispose();}
    expect(old.visible).toBe(true);expect(site.children).toHaveLength(0);
   });
  }
 }
});
