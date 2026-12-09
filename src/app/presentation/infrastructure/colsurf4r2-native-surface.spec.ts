import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {colsurf4SkyProfile} from './colsurf4-colonial-atmosphere';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const lunar:Colsurf3Environment={moon:true,surfaceStyle:'rocky',iceCoverage01:.02,
 baseColorHex:'#9b9b9b',pressurePascal:0,temperatureKelvin:120,function:'HABITATION'};
const desert:Colsurf3Environment={...lunar,moon:false,baseColorHex:'#a46a48',
 pressurePascal:80000,atmosphereTintHex:'amarillenta'};

const build=(env:Colsurf3Environment)=>{
 const group=new THREE.Group();
 const surface=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshStandardMaterial());
 const site=new THREE.Group();site.position.set(0,1,0);
 group.add(surface,site);
 group.updateMatrixWorld(true);
 const original=surface.material;
 const context=attachColvis3NativeTerrainT7i(surface,site,23147,env.moon,.001,1,env);
 expect(context).not.toBeNull();
 return {surface,site,original,context:context!};
};

describe('GENESIS COLSURF.4R2 · superficie nativa sin placas ni saltos',()=>{
 it.each([{label:'luna',env:lunar},{label:'planeta',env:desert}])(
  '$label: sin placas antiguas y con terreno nativo conforme',({env})=>{
   const {site,surface,context,original}=build(env);
   const oldTerrain=site.children.find(o=>o.name.includes('COLSURF.6 terreno local'));
   expect(oldTerrain?.visible??false).toBe(false);
   // HF11R1: native geological terrain is shared by planets and moons.
   const nativeTerrains=site.children.filter(o=>o.name.includes('COLSURF.6G suelo local'));
   expect(nativeTerrains).toHaveLength(1);
   const nativeTerrain=nativeTerrains[0] as THREE.Mesh;
   expect(nativeTerrain).toBeInstanceOf(THREE.Mesh);
   expect(nativeTerrain.visible).toBe(true);
   expect(nativeTerrain.geometry.getAttribute('normal')).toBeDefined();
   expect(context.sampleGroundAt(0,0)).not.toBeNull();
   expect(site.children.some(o=>o instanceof THREE.InstancedMesh)).toBe(true);
   const camera=new THREE.PerspectiveCamera(60,1,0.001,100);
   camera.position.set(0.1,1.1,2);camera.lookAt(site.position);
   context.updateFrame(camera);
   context.dispose();
   expect(site.children).toHaveLength(0);
   expect(surface.material).toBe(original);
  });
 it.each([{label:'luna',env:lunar},{label:'planeta',env:desert}])(
  '$label: el shader conserva las normales y recorta solo el globo bajo el terreno local',({env})=>{
  const {surface,site,context}=build(env);
  const shader={vertexShader:'#include <common>\n#include <begin_vertex>',
   fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>',
   uniforms:{} as Record<string,THREE.IUniform>};
  (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
  expect(shader.vertexShader).toContain('modelViewMatrix*vec4(transformed,1.0)');
  expect(shader.fragmentShader).toContain('dot(colvisDeltaT7l,uColvisTerrainDualXViewT7l)');
  expect(shader.fragmentShader).toContain('dFdx(colsurf4HeightT7l)');
  expect(shader.fragmentShader).toContain('normal=normalize(colsurf4AbsDetT7l');
  expect(shader.fragmentShader).toContain('colsurf4GrazingT7l');
  // 39.2-HF3: el recorte del globo evita su superposición con la malla local.
  // No se permiten otros descartes, ni siquiera en el material del parche.
  const nativeCut='if(length(vSurfaceNativePoint39.xz)<uSurfaceNativeCut39&&vSurfaceNativePoint39.y>uSurfaceNativeCentreY39)discard;';
  const compact=shader.fragmentShader.replace(/\s+/g,'');
  expect(compact).toContain(nativeCut);
  expect(compact.split(nativeCut)).toHaveLength(2);
  expect(compact.replace(nativeCut,'')).not.toContain('discard');
  expect(shader.vertexShader.replace(/\s+/g,'')).toContain('vSurfaceNativePoint39=(uSurfaceToSite39*vec4(transformed,1.0)).xyz;');
  const cutRadius=shader.uniforms['uSurfaceNativeCut39']?.value as number;
  const centreY=shader.uniforms['uSurfaceNativeCentreY39']?.value as number;
  expect(Number.isFinite(cutRadius)).toBe(true);
  expect(cutRadius).toBeGreaterThan(0);
  expect(Number.isFinite(centreY)).toBe(true);
  expect(shader.uniforms['uSurfaceToSite39']?.value).toBeInstanceOf(THREE.Matrix4);
  const ground=site.children.find(o=>o.name.includes('COLSURF.6G suelo local')) as THREE.Mesh;
  expect(ground).toBeInstanceOf(THREE.Mesh);
  expect(ground.material).not.toBe(surface.material);
  const groundShader={vertexShader:'#include <common>\n#include <begin_vertex>',
    fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>',
    uniforms:{} as Record<string,THREE.IUniform>};
  (ground.material as THREE.MeshStandardMaterial).onBeforeCompile(groundShader as never,null as never);
  expect(groundShader.fragmentShader).not.toContain('discard');
  expect(groundShader.uniforms['uSurfaceNativeCut39']).toBeUndefined();
  expect(groundShader.fragmentShader).toContain('dFdx(colsurf4HeightT7l)');
  expect(shader.uniforms['uColsurf4ContextT7l']).toBeDefined();
  context.dispose();
 });
 it('mantiene la proyección sobre el suelo al cambiar la orientación de cámara',()=>{
  const {surface,site,context}=build(lunar);
  const shader={vertexShader:'#include <common>\n#include <begin_vertex>',
   fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{} as Record<string,THREE.IUniform>};
  (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
  const camera=new THREE.PerspectiveCamera(60,1,.001,100);
  const sample=new THREE.Vector3(.04,Math.sqrt(1-.04*.04),.02);
  const siteCoordinates=()=>{
   context.updateFrame(camera);
   const u=shader.uniforms;
   const view=sample.clone().applyMatrix4(camera.matrixWorldInverse);
   const delta=view.sub(u['uColvisTerrainOriginViewT7l']!.value as THREE.Vector3);
   return [delta.dot(u['uColvisTerrainDualXViewT7l']!.value as THREE.Vector3),
    delta.dot(u['uColvisTerrainDualZViewT7l']!.value as THREE.Vector3)];
  };
  camera.position.set(1,2,3);camera.lookAt(0,0,0);
  const first=siteCoordinates();
  camera.position.set(-2,3,-1);camera.lookAt(0,0,0);
  const second=siteCoordinates();
  expect(second[0]).toBeCloseTo(first[0]!,5);
  expect(second[1]).toBeCloseTo(first[1]!,5);
  context.dispose();
 });
 it('cielo blanco no se interpreta como azul; luna sin aire queda negra',()=>{
  const sky=colsurf4SkyProfile({...desert,atmosphereTintHex:'blanquecina'}).skyHex;
  const channels=[1,3,5].map(i=>parseInt(sky.slice(i,i+2),16));
  expect(Math.max(...channels)-Math.min(...channels)).toBeLessThan(50);
  expect(colsurf4SkyProfile(lunar).skyHex).toBe('#02040a');
 });
});
