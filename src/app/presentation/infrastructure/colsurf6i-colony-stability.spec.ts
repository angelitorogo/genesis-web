import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6IColonyStability} from './colsurf6i-colony-stability';
import type {Colsurf6NativePatch} from './colsurf6-native-patch';

function fixture(){
 const site=new THREE.Group();
 const g=new THREE.BoxGeometry(1,1,1);
 const m=new THREE.MeshStandardMaterial({color:'#273e50',roughness:.5,metalness:.5});
 const inst=new THREE.InstancedMesh(g,m,2);
 inst.name='colonia con fundación';
 inst.userData={colonialVisual386c:true,elementRoles:['FOUNDATION']};
 const matrix=new THREE.Matrix4();
 matrix.makeTranslation(0,.40,0);inst.setMatrixAt(0,matrix);
 matrix.makeTranslation(1.5,.40,.1);inst.setMatrixAt(1,matrix);
 site.add(inst);site.updateMatrixWorld(true);
 const patch={sampleSurfaceAt:(x:number,z:number)=>({
   height:.18+.07*x,normal:new THREE.Vector3(0,1,0)
 })} as unknown as Colsurf6NativePatch;
 return {site,inst,m,patch,g};
}

describe('GENESIS COLSURF.6I · estabilidad colonial posterior al relieve',()=>{
 it('corrige intersecciones contra el terreno final y recalcula cotas',()=>{
  const {site,inst,patch,g,m}=fixture();
  const old=new THREE.Matrix4();inst.getMatrixAt(0,old);
  const stability=attachColsurf6IColonyStability(site,patch,1,'#aa8d68');
  expect(stability.checked).toBe(2);
  expect(stability.lifted).toBe(2);
  const moved=new THREE.Matrix4();inst.getMatrixAt(0,moved);
  expect(moved.elements[13]).toBeGreaterThan(old.elements[13]!);
  expect(inst.boundingSphere).not.toBeNull();
  expect(inst.material).not.toBe(m);
  expect(stability.integratedFoundations).toBe(1);
  stability.dispose();stability.dispose();
  const restored=new THREE.Matrix4();inst.getMatrixAt(0,restored);
  expect(restored.elements).toEqual(old.elements);
  expect(inst.material).toBe(m);
  g.dispose();m.dispose();
 });
 it('no altera la cámara ni los objetos sin contrato colonial',()=>{
  const {site,patch,g,m}=fixture();
  const helper=new THREE.Mesh(new THREE.BoxGeometry(.2,.2,.2),new THREE.MeshBasicMaterial());
  site.add(helper);
  const camera=new THREE.PerspectiveCamera(60,1.8,.01,60);
  camera.position.set(0,4,6);const before=camera.matrix.toArray();
  const first=attachColsurf6IColonyStability(site,patch,1,'#9c8c72');
  first.dispose();
  expect(camera.matrix.toArray()).toEqual(before);
  expect(helper.visible).toBe(true);
  helper.geometry.dispose();(helper.material as THREE.Material).dispose();g.dispose();m.dispose();
 });
 it('excludes terrestrial colonial instances overlapping a river, reversibly, without moving their geographic anchor',()=>{
  const {site,inst,patch,g,m}=fixture(),old=new THREE.Matrix4();inst.getMatrixAt(0,old);
  const flooded={...patch,riverBankClearance395:(x:number)=>Math.abs(x)-.3};
  const stability=attachColsurf6IColonyStability(site,flooded,1,'#aa8d68');
  const hidden=new THREE.Matrix4();inst.getMatrixAt(0,hidden);
  expect(hidden.determinant()).toBe(0);expect(inst.userData['riverExcluded395'].has(0)).toBe(true);
  stability.dispose();inst.getMatrixAt(0,hidden);expect(hidden.elements).toEqual(old.elements);
  expect(inst.userData['riverExcluded395']).toBeUndefined();g.dispose();m.dispose();
 });

});
