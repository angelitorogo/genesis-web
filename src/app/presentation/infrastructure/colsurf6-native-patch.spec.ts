import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#b17646',pressurePascal:90000,temperatureKelvin:291,function:'EXTRACTION'};

describe('GENESIS COLSURF.6G · malla planetaria con geometría nativa',()=>{
 const make=()=>{
   const root=new THREE.Group();
   const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),
     new THREE.MeshStandardMaterial({map:new THREE.DataTexture(new Uint8Array([200,155,110,255]),1,1)}));
   root.add(sphere);
   const site=new THREE.Group();
   site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
   root.add(site);root.updateMatrixWorld(true);return {root,sphere,site};
 };
 it('genera >10k triángulos con normales hacia arriba y relieve no plano',()=>{
   const {sphere,site}=make();
   const patch=attachColsurf6NativePatch(sphere,site,.00024,1,45678,env);
   expect(patch).not.toBeNull();
   expect(patch!.triangles).toBeGreaterThan(40000);
   expect(patch!.triangles).toBeLessThan(45000);
   expect(patch!.diagnostics.maxReliefFootprints).toBeGreaterThan(1.0);
   // COLSURF.6H: el paisaje se prolonga mucho más allá de las 165 huellas antiguas.
   expect(patch!.radiusFootprints).toBeGreaterThan(350);
   const normals=patch!.terrain.geometry.getAttribute('normal') as THREE.BufferAttribute;
   expect(normals.getY(1)).toBeGreaterThan(0);
   expect(patch!.terrain.material.map).toBe(sphere.material.map);
   expect(patch!.rocks.length).toBeGreaterThanOrEqual(6);
   expect(patch!.diagnostics.rockCount).toBeGreaterThan(80);
   expect(patch!.diagnostics.rockFamilies).toBe(patch!.rocks.length);
   const sample=patch!.sampleSurfaceAt(0,0);
   expect(sample).not.toBeNull();
   expect(sample!.normal.y).toBeGreaterThan(0);
   expect(patch!.sampleSurfaceAt(patch!.radiusFootprints*.00024*1.01,0)).toBeNull();
   patch!.dispose();expect(site.children.length).toBe(0);
 });
 it('misma colonia crea la misma geometría y no altera el planeta original',()=>{
   const a=make(),b=make();
   const pa=attachColsurf6NativePatch(a.sphere,a.site,.00024,1,9182,env)!;
   const pb=attachColsurf6NativePatch(b.sphere,b.site,.00024,1,9182,env)!;
   expect(Array.from((pa.terrain.geometry.getAttribute('position') as THREE.BufferAttribute).array))
     .toEqual(Array.from((pb.terrain.geometry.getAttribute('position') as THREE.BufferAttribute).array));
   expect(a.sphere.geometry.getAttribute('position').count).toBe(b.sphere.geometry.getAttribute('position').count);
   pa.dispose();pb.dispose();
 });
 it('sin cuerpo válido no dibuja una placa decorativa como fallback',()=>{
   const {sphere,site}=make();
   expect(attachColsurf6NativePatch(sphere,site,.1,1,20,env)).toBeNull();
 });
});
