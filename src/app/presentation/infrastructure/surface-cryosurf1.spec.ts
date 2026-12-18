import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {buildCryosurfMask1} from './surface-cryosurf1';
import {bindCryosurf1SolidMaterial,patchCryosurf1Fragment,patchCryosurf1SolidFragment} from './surface-cryosurf1-material';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const env:Colsurf3Environment={moon:false,surfaceStyle:'icy',iceCoverage01:.85,baseColorHex:'#dde8ef',pressurePascal:0,temperatureKelvin:11.11,function:'RECONSTRUCTION'};
describe('GENESIS CRYOSURF.1 — óptica local de planetas helados',()=>{
 it('respeta las clases HD, la orientación y la costura, sin crear hielo nuevo',()=>{
  const base=Uint8Array.of(3,3,3,3,3,3,3,3);
  const hd=Uint8Array.of(2,1,6,2,3,4,5,3);
  const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:{width:4,height:2,surfaceClassMask:base},genesisAqua1ClassAtlas:{width:4,height:2,mask:hd}}};
  const result=buildCryosurfMask1(env,source)!;
  expect([...result.data]).toEqual([255,0,0,255,166,166,0,166]);
  expect(result.flipY).toBe(true);expect(result.icePixels).toBe(1);expect(result.coldMineralPixels).toBe(2);
  expect([...hd]).toEqual([2,1,6,2,3,4,5,3]);
  expect(buildCryosurfMask1({...env,surfaceStyle:'rocky',iceCoverage01:.1},source)).toBeNull();
  expect(buildCryosurfMask1({...env,moon:true},source)).toBeNull();
  expect(buildCryosurfMask1({...env,surfaceStyle:'volcanic'},source)).toBeNull();
  expect(buildCryosurfMask1({...env,temperatureKelvin:290},source)!.coldMineralPixels).toBe(0);
 });
 it('inyecta la óptica en el ShaderLib real, manteniendo las puertas de luz y emisión',()=>{
  const raw=THREE.ShaderLib.standard.fragmentShader.replace('#include <opaque_fragment>',`vec3 genesisNightTint=vec3(1.0);vec3 genesisStellarTint=vec3(1.0);float genesisNightVisibility=1.0;
  outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;
  #include <opaque_fragment>`);
  const patched=patchCryosurf1Fragment(raw);
  expect(patched).not.toBe(raw);
  expect(patched).toContain('totalDiffuse=cryosurfReflected1');
  expect(patched).toContain('genesisStellarTint=mix(genesisStellarTint,vec3(1.0),cryosurfOpticalWeight1)');
  expect(patched).toContain('outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;');
  expect(patched).toMatch(/totalDiffuse\s*\+\s*totalSpecular\s*\+\s*totalEmissiveRadiance/);
  expect(patchCryosurf1Fragment(patched)).toBe(patched);
 });

 it('puede neutralizar materiales sólidos sin mapa para rocas y bloques criogénicos',()=>{
  const raw=THREE.ShaderLib.standard.fragmentShader.replace('#include <opaque_fragment>',`vec3 genesisNightTint=vec3(1.0);vec3 genesisStellarTint=vec3(1.0);float genesisNightVisibility=1.0;
  outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;
  #include <opaque_fragment>`);
  const patched=patchCryosurf1SolidFragment(raw);
  expect(patched).toContain('uniform float uCryosurfSolidWeight1;');
  expect(patched).toContain('totalDiffuse=cryosurfReflected1');
  const material=new THREE.MeshStandardMaterial({color:'#e0e6eb',roughness:.98});
  bindCryosurf1SolidMaterial(material,.9);
  const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:raw,uniforms:{} as Record<string,THREE.IUniform>};
  material.onBeforeCompile(shader as never,null as never);
  expect(shader.fragmentShader).toContain('uCryosurfSolidWeight1');
  expect(shader.uniforms['uCryosurfSolidWeight1']!.value).toBeCloseTo(.9,6);
  material.dispose();
 });
 it('en mundos rocosos helados las rocas del parche local conservan identidad criogénica bajo estrella fría',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.set(1,0,0);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(1,0,0));
  const surface=new THREE.Mesh(new THREE.SphereGeometry(1,48,32),new THREE.MeshStandardMaterial({map:new THREE.DataTexture(new Uint8Array([228,232,236,255]),1,1)}));
  root.add(surface,site);root.updateMatrixWorld(true);
  const icyEnv:Colsurf3Environment={...env,surfaceStyle:'icy',iceCoverage01:.92,baseColorHex:'#e6edf3',temperatureKelvin:11.11,localGeographyClassCOLSURF6:'ICE'};
  const patch=attachColvis3NativeTerrainT7i(surface,site,9150,false,.00018,1,icyEnv,undefined,true)!;
  try{
   expect(patch).not.toBeNull();
   const native=site.children.find(c=>c.name.includes('COLSURF.6G suelo local')) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(native).toBeDefined();
   let rockMesh:THREE.InstancedMesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>|undefined;
   site.traverse(o=>{if(!rockMesh&&o instanceof THREE.InstancedMesh&&o.name.includes('COLSURF.6I'))rockMesh=o as THREE.InstancedMesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;});
   expect(rockMesh).toBeDefined();
   const mat=rockMesh!.material as THREE.MeshStandardMaterial;
   expect(mat.color.b).toBeGreaterThanOrEqual(mat.color.r);
   const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader.replace('#include <opaque_fragment>',`vec3 genesisNightTint=vec3(1.0);vec3 genesisStellarTint=vec3(1.0);float genesisNightVisibility=1.0;
outgoingLight *= genesisNightVisibility * genesisNightTint * genesisStellarTint;
#include <opaque_fragment>`),uniforms:{} as Record<string,THREE.IUniform>};
   mat.onBeforeCompile(shader as never,null as never);
   expect(shader.fragmentShader).toContain('uCryosurfSolidWeight1');
   expect(shader.uniforms['uCryosurfSolidWeight1']!.value).toBeGreaterThan(.75);
   const colour=new THREE.Color();rockMesh!.getColorAt(0,colour);
   expect(colour.b).toBeGreaterThanOrEqual(colour.r*.98);
  }finally{patch?.dispose();surface.geometry.dispose();(surface.material as THREE.Material).dispose();}
 },15_000);

 it('comparte la máscara entre el globo local y el parche real, y la libera sin tocar el material orbital',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.y=1;
  const w=65,h=32,map=new THREE.DataTexture(new Uint8Array(w*h*4).fill(220),w,h,THREE.RGBAFormat);
  map.userData['genesisAqua1ClassAtlas']={width:w,height:h,mask:new Uint8Array(w*h).fill(2)};map.flipY=true;map.needsUpdate=true;
  const original=new THREE.MeshStandardMaterial({map,roughness:.35});const geometry=new THREE.SphereGeometry(1,64,48);
  const globe=new THREE.Mesh(geometry,original);root.add(globe,site);root.updateMatrixWorld(true);
  const key=original.customProgramCacheKey();
  const context=attachColvis3NativeTerrainT7i(globe,site,13111,false,.0002,1,env,undefined,true)!;
  try{
   expect(context).not.toBeNull();
   const ground=site.children.find(c=>c.name.includes('COLSURF.6G suelo local')) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
   expect(ground).toBeDefined();
   const compile=(m:THREE.MeshStandardMaterial)=>{
    const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
    m.onBeforeCompile(shader as never,null as never);
    expect(shader.fragmentShader).toContain('totalDiffuse=cryosurfReflected1');return shader.uniforms['uCryosurfMask1']!.value as THREE.DataTexture;
   };
   const mask=compile(globe.material);expect(compile(ground.material)).toBe(mask);expect(mask.flipY).toBe(true);
   expect(original.customProgramCacheKey()).toBe(key);expect(original.roughness).toBe(.35);
   let freed=0;mask.addEventListener('dispose',()=>freed++);
   context.dispose();expect(globe.material).toBe(original);expect(freed).toBe(1);
  }finally{context?.dispose();original.dispose();map.dispose();geometry.dispose();}
 },15_000);
});
