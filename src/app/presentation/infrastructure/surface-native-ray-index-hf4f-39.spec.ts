import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';

describe('GENESIS 39.4-HF4f · native surface opening acceleration',()=>{
 it('preserves exact native hits with translated, rotated, scaled irregular geometry',()=>{
  const geometry=new THREE.SphereGeometry(1,64,32),position=geometry.getAttribute('position');
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),y=position.getY(i),z=position.getZ(i),r=1+.025*Math.sin(x*8+y*5)*Math.cos(z*9);
   position.setXYZ(i,x*r,y*r,z*r);
  }
  geometry.computeBoundingSphere();
  const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),mesh=new THREE.Mesh(geometry,material),candidate=new THREE.BufferGeometry();
  const site=new THREE.Group(),root=new THREE.Group();root.add(site,mesh);root.position.set(1,2,-3);root.rotation.set(.2,.3,.4);
  mesh.scale.set(1,.83,1.04);site.position.set(.9,.2,.1);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),site.position.clone().normalize());root.updateMatrixWorld(true);
  const matrix=site.matrixWorld.clone().invert().multiply(mesh.matrixWorld),point=new THREE.Vector3();
  const positions=new Float64Array(position.count*3);
  for(let i=0;i<position.count;i++){point.set(position.getX(i),position.getY(i),position.getZ(i)).applyMatrix4(matrix);positions[i*3]=point.x;positions[i*3+1]=point.y;positions[i*3+2]=point.z;}
  const index=geometry.getIndex()!,indices=Uint32Array.from({length:index.count},(_,i)=>index.getX(i));
  const grid=surfaceNativeRayIndexHF4f(positions,indices)!;
  candidate.setAttribute('position',position);candidate.boundingSphere=geometry.boundingSphere!.clone();
  const subset=new THREE.Mesh(candidate,material);subset.matrixAutoUpdate=false;subset.matrix.copy(mesh.matrixWorld);subset.updateMatrixWorld(true);
  const down=new THREE.Vector3(0,-1,0).transformDirection(site.matrixWorld),ray=new THREE.Raycaster();
  let originalTriangles=0,candidateTriangles=0;
  try{
   for(let j=0;j<21;j++)for(let i=0;i<21;i++){
    const x=(i-10)*.065,z=(j-10)*.065;
    ray.set(site.localToWorld(new THREE.Vector3(x,1,z)),down);ray.far=4;
    const expected=ray.intersectObject(mesh,false)[0];
    const data=grid.query(x,z);expect(data).not.toBeNull();
    candidate.setIndex(new THREE.BufferAttribute(data!,1));
    const actual=ray.intersectObject(subset,false)[0];
    expect(!!actual).toBe(!!expected);
    if(actual&&expected)expect(actual.point.distanceTo(expected.point)).toBeLessThan(1e-10);
    originalTriangles+=indices.length/3;candidateTriangles+=data!.length/3;
   }
   expect(candidateTriangles).toBeLessThan(originalTriangles*.15);
  }finally{geometry.dispose();candidate.dispose();material.dispose();}
 });
 it('retains the original ordering, includes long triangles and supports non-indexed data',()=>{
  const positions:number[]=[];
  for(let z=0;z<12;z++)for(let x=0;x<12;x++)positions.push(x,0,z,x+1,0,z,x,0,z+1);
  const start=positions.length/3;positions.push(0,2,0,12,2,0,0,2,12);
  const grid=surfaceNativeRayIndexHF4f(positions,null)!;
  for(let z=0;z<=12;z++)for(let x=0;x<=12;x++){
   const data=grid.query(x,z)!;expect(data).toContain(start);
   const values=Array.from(data);expect(values).toEqual(values.slice().sort((a,b)=>a-b));
  }
  expect(grid.query(-100,0)).toBeNull();expect(grid.query(NaN,0)).toBeNull();
  expect(surfaceNativeRayIndexHF4f([0,0,0,1,0,0,0,0,1],null)).toBeNull();
 });
});
