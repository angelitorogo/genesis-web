import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {surfaceRayBatchPERF1} from './surface-perf1-ray-39';
describe('GENESIS 39.5-PERF.1 · exact remote support rays',()=>{
 it('retains the original intersections on oblique transformed terrain with near/far clipping',()=>{
  const geometry=new THREE.PlaneGeometry(10,10,100,100);geometry.rotateX(-Math.PI/2);
  const p=geometry.getAttribute('position');for(let i=0;i<p.count;i++)p.setY(i,.1*Math.sin(p.getX(i)*3)*Math.cos(p.getZ(i)*4));
  const material=new THREE.MeshStandardMaterial({side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material);
  mesh.position.set(1,-2,3);mesh.rotation.set(.2,.3,.1);mesh.scale.set(.9,1.3,1.1);mesh.updateMatrixWorld(true);
  const batch=surfaceRayBatchPERF1(),ray=new THREE.Raycaster();
  try{
   for(let i=0;i<160;i++){
    const x=Math.sin(i*.7)*4,z=Math.cos(i*.39)*4,origin=mesh.localToWorld(new THREE.Vector3(x,3,z));
    const target=mesh.localToWorld(new THREE.Vector3(x+.23,-1,z-.14));ray.set(origin,target.sub(origin).normalize());ray.near=i%5===0?4:0;ray.far=i%7===0?2:10;
    const expected=ray.intersectObject(mesh,false),actual=batch.hits(ray,mesh);
    expect(actual.length).toBe(expected.length);for(let j=0;j<expected.length;j++){expect(actual[j]!.point.distanceTo(expected[j]!.point)).toBeLessThan(1e-10);expect(actual[j]!.distance).toBeCloseTo(expected[j]!.distance,10);}
   }
   expect(batch.stats.candidateTriangles).toBeLessThan(batch.stats.originalTriangles*.20);
  }finally{batch.dispose();geometry.dispose();material.dispose();}
 });
});
