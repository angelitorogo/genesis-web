import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {colsurf6GeographyAtDirection} from './colsurf6-geography';
import {surfaceGeologyProfile39,sampleSurfaceGeology39,geologyHeightScene39,surfaceGeologyVisualGain39} from './surface-global-geology-39';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const profile=surfaceGeologyProfile39({identity:'real-mesh-test',variant:18750,radiusEarth:1,
 gravityMps2:9.8,activity01:.7,volcanism01:.1,ice01:0,liquid01:0,temperatureK:285,pressurePa:70000,style:'ROCKY',moon:false})!;
const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',iceCoverage01:0,baseColorHex:'#947e6a',
 temperatureKelvin:285,pressurePascal:70000,function:'RECONSTRUCTION',globalGeology39:profile};
function fixture(){
 const root=new THREE.Group(),site=new THREE.Group();
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,40,28),new THREE.MeshStandardMaterial());
 site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
 root.add(mesh,site);root.updateMatrixWorld(true);
 return {root,site,mesh,original:mesh.material};
}
describe('GENESIS 39.2 — integración de la geología global en el renderer real',()=>{
 it('dos semillas de región no regeneran la geometría natural ni sus materiales de vértice',()=>{
  const a=fixture(),b=fixture();
  // El modo de soporte de HF3 utiliza los mismos anillos cercanos sin crear
  // agua ni rocas. Se prueba el generador real, no una copia de su fórmula.
  const pa=attachColsurf6NativePatch(a.mesh,a.site,.00015,1,123,env,true,true)!;
  const pb=attachColsurf6NativePatch(b.mesh,b.site,.00015,1,98321,env,true,true)!;
  try{
   expect(pa).not.toBeNull();expect(pb).not.toBeNull();
   expect(pa.terrain.geometry.getAttribute('position').array).toEqual(pb.terrain.geometry.getAttribute('position').array);
   expect(pa.terrain.geometry.getAttribute('color').array).toEqual(pb.terrain.geometry.getAttribute('color').array);
   expect(pa.diagnostics.maxReliefFootprints).toBeGreaterThan(0);
   // At the exact centre of the spherical fixture the original native
   // surface is y=0 in site coordinates. The natural patch has no clearing,
   // no boundary fade here, and a known .024-footprint anti-z-fighting lift.
   const physical=sampleSurfaceGeology39(profile,1,0,0)!.elevationMeters;
   const renderedHeight=geologyHeightScene39(physical,profile,1)*surfaceGeologyVisualGain39(profile);
   expect(pa.terrain.geometry.getAttribute('position').getY(0)).toBeCloseTo(renderedHeight+.00015*.024,6);
   expect(pa.diagnostics.maxReliefFootprints).toBeGreaterThanOrEqual(renderedHeight/.00015-1e-8);
  }finally{pa?.dispose();pb?.dispose();a.mesh.geometry.dispose();b.mesh.geometry.dispose();a.original.dispose();b.original.dispose();}
 },15_000);
 it('la proyección de detalle usa el marco corporal aun al girar y ampliar la cámara',()=>{
  const {root,site,mesh,original}=fixture();
  const context=attachColvis3NativeTerrainT7i(mesh,site,123,false,.00015,1,env,undefined,true)!;
  try{
   expect(context).not.toBeNull();
   const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{} as Record<string,THREE.IUniform>};
   mesh.material.onBeforeCompile(shader as never,null as never);
   expect(shader.fragmentShader).toContain('geologyTri39');
   expect(shader.fragmentShader).toContain('length(vSurfaceNativePoint39.xz)<uSurfaceNativeCut39');
   const ground=site.children.find(c=>c.name.includes('COLSURF.6G suelo local')) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   const groundShader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>',uniforms:{} as Record<string,THREE.IUniform>};
   ground.material.onBeforeCompile(groundShader as never,null as never);
   expect(groundShader.fragmentShader).not.toContain('uSurfaceNativeCut39');
   expect(ground.material.customProgramCacheKey()).not.toContain('SURFACE-NATIVE-CUT-39.2-HF3');
   const fixedCut=(shader.uniforms['uSurfaceToSite39']!.value as THREE.Matrix4).clone();
   expect(mesh.material.customProgramCacheKey()).toContain('GLOBAL-GEOLOGY-39.2');
   const camera=new THREE.PerspectiveCamera(54,1.7,.00001,50);
   const bodyPoint=new THREE.Vector3(.92,.12,.19);
   for(const zoom of [1,3,5]){
    root.rotation.y+=.21;root.updateMatrixWorld(true);
    camera.position.set(2*zoom,.6,1.8);camera.lookAt(site.getWorldPosition(new THREE.Vector3()));
    context.setZoom(zoom);context.updateFrame(camera);
    expect((shader.uniforms['uSurfaceToSite39']!.value as THREE.Matrix4).equals(fixedCut)).toBe(true);
    const view=mesh.localToWorld(bodyPoint.clone()).applyMatrix4(camera.matrixWorldInverse);
    const reconstructed=view.applyMatrix4(shader.uniforms['uGeologyViewToBody39']!.value as THREE.Matrix4);
    expect(reconstructed.distanceTo(bodyPoint)).toBeLessThan(1e-9);
   }
  }finally{context?.dispose();expect(mesh.material).toBe(original);mesh.geometry.dispose();original.dispose();}
 },15_000);
 it('la máscara real del atlas, con columna duplicada, no desplaza filas ni descarta suelo volcánico',()=>{
  const w=5,h=3,rgba=new Uint8Array(w*h*4).fill(150),map=new THREE.DataTexture(rgba,w,h);
  map.userData['genesisSolidSurfaceSourceVISSURF1']={width:w,height:h,surfaceClassMask:new Uint8Array([3,3,3,3,3,2,4,6,1,2,3,3,3,3,3]),rgba,cloudRgba:null};
  try{
   expect(colsurf6GeographyAtDirection(map,new THREE.Vector3(-1,0,0))?.surfaceClass).toBe('ICE');
   expect(colsurf6GeographyAtDirection(map,new THREE.Vector3(0,0,1))?.surfaceClass).toBe('DESERT');
   expect(colsurf6GeographyAtDirection(map,new THREE.Vector3(1,0,0))?.surfaceClass).toBe('LAND');
   expect(colsurf6GeographyAtDirection(map,new THREE.Vector3(0,0,-1))?.surfaceClass).toBe('LIQUID');
  }finally{map.dispose();}
 });
});
