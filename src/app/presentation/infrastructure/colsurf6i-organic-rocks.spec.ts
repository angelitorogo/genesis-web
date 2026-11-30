import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {colsurf6iOrganicRockGeometry,colsurf6iContactOnTriangle} from './colsurf6i-organic-rocks';

const positions=(geometry:THREE.BufferGeometry):number[]=>
  Array.from(geometry.getAttribute('position').array as ArrayLike<number>);

describe('GENESIS COLSURF.6I · rocas orgánicas cerradas y suaves',()=>{
 it('las tres familias tienen malla cerrada y cada arista se comparte exactamente dos veces',()=>{
  for(const family of ['GRAVEL','COBBLE','OUTCROP'] as const){
   const geometry=colsurf6iOrganicRockGeometry(3914,family,'NEAR');
   const index=geometry.getIndex();
   expect(index).not.toBeNull();
   const sides=new Map<string,number>();
   const pos=geometry.getAttribute('position') as THREE.BufferAttribute;
   const norm=geometry.getAttribute('normal') as THREE.BufferAttribute;
   let minArea=Infinity;
   for(let j=0;j<index!.count;j+=3){
     const vertices=[index!.getX(j),index!.getX(j+1),index!.getX(j+2)];
     for(let k=0;k<3;k++){
       const a=vertices[k]!,b=vertices[(k+1)%3]!;
       const key=[Math.min(a,b),Math.max(a,b)].join(':');
       sides.set(key,(sides.get(key)??0)+1);
     }
     const [a,b,c]=vertices.map(i=>new THREE.Vector3().fromBufferAttribute(pos,i));
     minArea=Math.min(minArea,new THREE.Vector3().crossVectors(b!.sub(a!),c!.sub(a!)).length()*.5);
   }
   expect([...sides.values()].every(count=>count===2)).toBe(true);
   expect(minArea).toBeGreaterThan(1e-7);
   expect(index!.count).toBeGreaterThan(850);
   expect(positions(geometry).every(Number.isFinite)).toBe(true);
   expect(Array.from(norm.array as ArrayLike<number>).every(Number.isFinite)).toBe(true);
   expect(Math.abs(norm.getY(0))).toBeLessThanOrEqual(1.000001);
   geometry.dispose();
  }
 });
 it('repetir semilla produce la misma roca y otra semilla cambia realmente la geometría',()=>{
  const a=colsurf6iOrganicRockGeometry(7123,'COBBLE','NEAR',1);
  const b=colsurf6iOrganicRockGeometry(7123,'COBBLE','NEAR',1);
  const c=colsurf6iOrganicRockGeometry(7124,'COBBLE','NEAR',1);
  expect(positions(a)).toEqual(positions(b));
  expect(positions(a)).not.toEqual(positions(c));
  const far=colsurf6iOrganicRockGeometry(7123,'COBBLE','FAR',1);
  expect(far.getIndex()!.count).toBeLessThan(a.getIndex()!.count);
  a.dispose();b.dispose();c.dispose();far.dispose();
 });
 it('interpola altura y normal del triángulo renderizado, no de una esfera ideal',()=>{
  const a=new THREE.Vector3(0,1,0),b=new THREE.Vector3(4,3,0),c=new THREE.Vector3(0,2,4);
  const contact=colsurf6iContactOnTriangle(a,b,c,1,1);
  expect(contact).not.toBeNull();
  expect(contact!.height).toBeCloseTo(1.75,7);
  expect(contact!.normal.y).toBeGreaterThan(0);
  expect(colsurf6iContactOnTriangle(a,b,c,8,8)).toBeNull();
 });
});
