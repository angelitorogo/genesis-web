import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const planetEnv:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#84a364',pressurePascal:90000,temperatureKelvin:287,function:'HABITATION'};
const moonEnv:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:.05,
 baseColorHex:'#9a927f',pressurePascal:0,temperatureKelvin:180,function:'EXTRACTION'};

function make(){
 const root=new THREE.Group();
 const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),
   new THREE.MeshStandardMaterial({map:new THREE.DataTexture(new Uint8Array([170,150,120,255]),1,1)}));
 root.add(sphere);
 const site=new THREE.Group();
 site.position.set(1,0,0);
 site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
 root.add(site);
 root.updateMatrixWorld(true);
 return {sphere,site};
}

function maxNormalisedRockScale(env:Colsurf3Environment){
 const footprint=.00024;
 const {sphere,site}=make();
 const patch=attachColsurf6NativePatch(sphere,site,footprint,1,31877,env);
 expect(patch).not.toBeNull();
 let maxAxis=0,maxY=0;
 const m=new THREE.Matrix4();
 const p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 for(const mesh of patch!.rocks){
   for(let i=0;i<mesh.count;i++){
     mesh.getMatrixAt(i,m);
     m.decompose(p,q,s);
     maxAxis=Math.max(maxAxis,s.x/footprint,s.z/footprint);
     maxY=Math.max(maxY,s.y/footprint);
   }
 }
 patch!.dispose();
 return {maxAxis,maxY};
}

describe('GENESIS HOTFIX superficies · escala geológica normalizada',()=>{
 it('recorta megarrocas en superficies planetarias',()=>{
   const {maxAxis,maxY}=maxNormalisedRockScale(planetEnv);
   expect(maxAxis).toBeLessThan(1.25);
   expect(maxY).toBeLessThan(0.90);
   expect(maxAxis).toBeGreaterThan(0.30);
 });

 it('mantiene la misma contención de escala en superficies lunares',()=>{
   const {maxAxis,maxY}=maxNormalisedRockScale(moonEnv);
   expect(maxAxis).toBeLessThan(1.25);
   expect(maxY).toBeLessThan(0.90);
   expect(maxAxis).toBeGreaterThan(0.30);
 });
});
