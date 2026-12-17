import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {localSnowFieldHF5} from './environment-snow-local-hf5-396';
import {bindSnowMaterialHF4,bindSnowGroundHF5} from './environment-snow-material-hf4-396';
import {sampleEnvironment396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';
import {attachColvis3NativeTerrainT7i} from '../infrastructure/colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from '../infrastructure/colsurf3-colonial-geology';
import {visibleSnowHF4} from './environment-snow-hf4-396';
const facts:EnvironmentFacts396={temperatureK:250,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.0167,spinHours:24,seasonalK:10,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const ground:RegionalGeography396={waterKind:'LAND',elevationMeters:4500,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:0,coast01:.4,inlandWater01:0,river01:0};
const world={sample:(latitude:number,longitude:number)=>sampleEnvironment396(facts,{latitude,longitude},ground,0)};
const amount=(lat:number,lon:number)=>{const s=world.sample(lat,lon);return visibleSnowHF4({snow01:s?.snow01??null,frost01:s?.frost01??null});};

describe('GENESIS 39.6-HF5 · nieve visible en el terreno definitivo',()=>{
 it('samples the actual climate at the centre, does not await the orbital raster and does not invent snow',()=>{
  let calls=0;
  const field=localSnowFieldHF5({sample:(lat,lon)=>{calls++;return world.sample(lat,lon);}},1,(x,z)=>[-1,x,z],32);
  expect(calls).toBe(1089);expect(field(0,0)).toBeCloseTo(amount(0,0),6);expect(field(0,0)).toBeGreaterThan(.1);
  for(let i=0;i<100;i++){expect(field(i/100,0)).toBeGreaterThanOrEqual(0);expect(field(i/100,0)).toBeLessThanOrEqual(1);}
  expect(calls).toBe(1089);
  const warm=localSnowFieldHF5({sample:(lat,lon)=>sampleEnvironment396({...facts,temperatureK:360},{latitude:lat,longitude:lon},ground,0)},1,(x,z)=>[-1,x,z],4);
  expect(warm(0,0)).toBe(0);
 });
 it('overrides only the inherited snow colour hook, keeping the previous shaders and avoiding dependence on the empty mask',()=>{
  const mat=new THREE.MeshStandardMaterial(),mask=new THREE.DataTexture(new Uint8Array([0]),1,1,THREE.RedFormat);
  mat.onBeforeCompile=s=>{s.uniforms['previousHF5']={value:7};};bindSnowMaterialHF4(mat,mask);bindSnowGroundHF5(mat);
  const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}} as Parameters<typeof mat.onBeforeCompile>[0];
  mat.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.uniforms['previousHF5']?.value).toBe(7);
  expect(shader.vertexShader).toContain('vLocalSnowHF5 = snowGroundHF4');
  expect(shader.fragmentShader).toContain('clamp(vLocalSnowHF5,0.0,1.0)');
  expect(shader.fragmentShader).not.toContain('GENESIS_SNOW_COLOR_START');
  expect(shader.fragmentShader).toContain('#include <normal_fragment_begin>');
  expect(shader.fragmentShader).toContain('#include <roughnessmap_fragment>');
  expect(mat.customProgramCacheKey()).toContain('directGround');mat.dispose();mask.dispose();
 });
 it('connects the local climate to the actual replacement COLVIS material and preserves the vertex layout',()=>{
  const root=new THREE.Group(),site=new THREE.Group();site.position.y=1;
  const map=new THREE.DataTexture(new Uint8Array([120,100,80,255,120,100,80,255,120,100,80,255,120,100,80,255]),2,2);
  const original=new THREE.MeshStandardMaterial({map}),surface=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),original);
  const blank=new THREE.DataTexture(new Uint8Array([0]),1,1,THREE.RedFormat);bindSnowMaterialHF4(original,blank);
  root.add(site,surface);root.updateMatrixWorld(true);
  const env:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,baseColorHex:'#786450',pressurePascal:101325,temperatureKelvin:250,function:'RECONSTRUCTION',environmentSnowWorldHF5:world};
  const ctx=attachColvis3NativeTerrainT7i(surface,site,123,false,.00015,1,env,undefined,true)!;
  expect(ctx).not.toBeNull();
  const mesh=site.children.find(c=>c.name.includes('COLSURF.6G suelo local')) as THREE.Mesh<THREE.BufferGeometry,THREE.MeshStandardMaterial>;
  const attr=mesh.geometry.getAttribute('snowGroundHF4');expect(attr.count).toBe(mesh.geometry.getAttribute('position').count);expect(attr.getX(0)).toBeGreaterThan(.1);
  const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}} as Parameters<typeof mesh.material.onBeforeCompile>[0];
  mesh.material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.fragmentShader).toContain('clamp(vLocalSnowHF5,0.0,1.0)');expect(shader.fragmentShader).not.toContain('GENESIS_SNOW_COLOR_START');
  expect(shader.uniforms['uColvisTerrainExtentT7l']).toBeDefined();expect(mesh.material.map).toBe(map);
  ctx.dispose();expect(surface.material).toBe(original);surface.geometry.dispose();original.dispose();map.dispose();blank.dispose();
 },15000);
});
