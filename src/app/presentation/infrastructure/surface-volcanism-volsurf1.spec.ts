import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {sampleVolsurf1,volsurf1Eligible,volsurf1Province,volsurf1Heat,volsurf1Weight,volsurf1Atlas,volsurf1TerrainProvince} from './surface-volcanism-volsurf1';
import {surfaceGeologyProfile39,createSurfaceMineralSampler39} from './surface-global-geology-39';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const profile=surfaceGeologyProfile39({identity:'volsurf-fixture',variant:122,radiusEarth:1,activity01:.9,volcanism01:.95,ice01:0,liquid01:0,temperatureK:400,pressurePa:0,style:'volcanic',moon:false})!;
const env:Colsurf3Environment={moon:false,surfaceStyle:'volcanic',iceCoverage01:0,baseColorHex:'#ab431e',temperatureKelvin:400,pressurePascal:0,function:'RECONSTRUCTION',globalGeology39:profile};
const land={ice:0,desert:0,volcanic:1,liquid:0,relief:.5};
const rockyProfile={...profile,volcanicHostVOLSURF1:undefined};
function fixture(kind:number){
 const w=17,h=8,rgba=new Uint8Array(w*h*4).fill(150),map=new THREE.DataTexture(rgba,w,h);
 map.userData['genesisSolidSurfaceSourceVISSURF1']={width:w,height:h,surfaceClassMask:new Uint8Array(w*h).fill(kind),rgba,cloudRgba:null};
 const root=new THREE.Group(),site=new THREE.Group(),mesh=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),new THREE.MeshStandardMaterial({map}));
 site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
 root.add(mesh,site);root.updateMatrixWorld(true);
 return {site,mesh,map,original:mesh.material,dispose(){mesh.geometry.dispose();this.original.dispose();map.dispose();}};
}
describe('GENESIS VOLSURF.1 — reconstrucción volcánica local',()=>{
 it('usa la clase volcánica real, no el RGB; la lava antigua no emite',()=>{
  expect(volsurf1Eligible(rockyProfile,new Uint8Array([3,4]),false)).toBe(false);
  expect(volsurf1Eligible(profile,new Uint8Array([3,4]),false)).toBe(true);
  expect(volsurf1Eligible(profile,new Uint8Array([6]),false)).toBe(true);
  expect(volsurf1Province({...land,ice:1})).toBe(0);
  expect(volsurf1Province({...land,liquid:1})).toBe(0);
  expect(sampleVolsurf1(rockyProfile,{...land,volcanic:0},1,0,0,.2)).toBeNull();
  const ancient=sampleVolsurf1(profile,{...land,volcanic:0},1,0,0,.2)!;
  expect(ancient.province).toBeCloseTo(.88);expect(ancient.heat).toBe(0);
  expect(volsurf1TerrainProvince(profile,{...land,volcanic:0,vegetation:1})).toBe(0);
  expect(volsurf1Heat({...profile,volcanism01:.4})).toBe(0);
  const a=sampleVolsurf1(profile,land,1,0,0,.2)!;
  expect(a).toEqual(sampleVolsurf1(profile,land,1,0,0,.2));
  expect(volsurf1Weight(a,0,1,true)).toBe(0);
  expect(volsurf1Weight(a,1,0,true)).toBe(0);
  expect(volsurf1Weight(a,1,1,false)).toBe(0);
 });
 it('mantiene la autoridad geográfica al pasar de atlas a coordenada corporal',()=>{
  const atlas={width:5,height:3,surfaceClassMask:new Uint8Array([3,3,3,3,3,6,3,2,1,6,3,3,3,3,3])};
  const at=createSurfaceMineralSampler39(atlas)!;
  expect(at(-1,0,0)!.volcanic).toBe(1);
  expect(sampleVolsurf1(profile,at(-1,0,0),-1,0,0,.1)?.province).toBe(1);
  expect(sampleVolsurf1(rockyProfile,at(1,0,0),1,0,0,.1)).toBeNull();
 });
 it('conecta atributos, shader final y borde a la malla real, preservando el atlas original',()=>{
  const f=fixture(6);let binding:ReturnType<typeof attachColvis3NativeTerrainT7i>=null;
  try{
   binding=attachColvis3NativeTerrainT7i(f.mesh,f.site,123,false,.00015,1,env,undefined,true);
   expect(binding).not.toBeNull();
   const ground=f.site.children.find(c=>c.name.includes('COLSURF.6G suelo local')) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(ground).toBeDefined();
   const positions=ground.geometry.getAttribute('position'),context=ground.geometry.getAttribute('volsurfContext'),km=ground.geometry.getAttribute('volsurfKm');
   expect(context.count).toBe(positions.count);expect(km.count).toBe(positions.count);
   expect(context.getX(0)).toBeCloseTo(1);expect(context.getY(0)).toBeGreaterThan(.8);
   expect(context.getX(context.count-1)).toBe(0);
   expect(ground.material.customProgramCacheKey()).toContain('GENESIS.VOLSURF.1');
   const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n#include <opaque_fragment>',uniforms:{} as Record<string,THREE.IUniform>};
   ground.material.onBeforeCompile(shader as never,null as never);
   expect(shader.fragmentShader).toContain('outgoingLight+=volsurfWeight');
   expect(shader.vertexShader).toContain('attribute vec4 volsurfContext');
   expect(f.mesh.material.customProgramCacheKey()).not.toContain('GENESIS.VOLSURF.1');
   expect(f.map.userData['genesisSolidSurfaceSourceVISSURF1'].surfaceClassMask.every((v:number)=>v===6)).toBe(true);
   expect(binding!.sampleGroundAt(0,0)).toBeCloseTo(positions.getY(0),7);
  }finally{binding?.dispose();f.dispose();}
 },15_000);
 it('no modifica las superficies rojas sin clase volcánica',()=>{
  const f=fixture(3);const patch=attachColsurf6NativePatch(f.mesh,f.site,.00015,1,123,{...env,surfaceStyle:'rocky',globalGeology39:rockyProfile},true);
  try{expect(patch).not.toBeNull();expect(patch!.terrain.geometry.hasAttribute('volsurfContext')).toBe(false);expect(patch!.terrain.material.customProgramCacheKey()).not.toContain('VOLSURF.1');}
  finally{patch?.dispose();f.dispose();}
 },15_000);
 it('respeta flipY y el atlas HD realmente mostrado, incluso si la máscara base no marca esa provincia',()=>{
  const f=fixture(3);f.map.flipY=true;
  const width=17,height=8,mask=Uint8Array.from({length:width*height},(_,i)=>i>=width*height/2?6:3);
  f.map.userData['genesisAqua1ClassAtlas']={width,height,mask};
  const at=volsurf1Atlas(f.map)!;
  expect(at.sample(-Math.SQRT1_2,-Math.SQRT1_2,0)?.volcanic).toBe(1);
  expect(at.sample(-Math.SQRT1_2,Math.SQRT1_2,0)?.volcanic).toBe(0);
  const dir=new THREE.Vector3(-Math.SQRT1_2,-Math.SQRT1_2,0);
  f.site.position.copy(dir);f.site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);f.site.parent!.updateMatrixWorld(true);
  const patch=attachColsurf6NativePatch(f.mesh,f.site,.00015,1,123,env,true);
  try{expect(patch).not.toBeNull();const context=patch!.terrain.geometry.getAttribute('volsurfContext');
   expect(context.getX(0)).toBeCloseTo(1);expect(context.getY(0)).toBeGreaterThan(.8);
  }finally{patch?.dispose();f.dispose();}
 },15_000);
 it('un planeta volcánico de clase mineral seca conserva basalto antiguo sin incandescencia',()=>{
  const f=fixture(3);const patch=attachColsurf6NativePatch(f.mesh,f.site,.00015,1,123,env,true);
  try{expect(patch).not.toBeNull();const context=patch!.terrain.geometry.getAttribute('volsurfContext');
   expect(context.getX(0)).toBeCloseTo(.88);expect(context.getY(0)).toBe(0);
   expect(context.getX(context.count-1)).toBe(0);
  }finally{patch?.dispose();f.dispose();}
 },15_000);
});
