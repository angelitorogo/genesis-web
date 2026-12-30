import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSeasonalMaterial4012,bindSeasonalGround4012,bindSeasonalWater4012} from './seasonal-material-4012';
import {bindSnowMaterialHF4,bindSnowGroundHF5} from './environment-snow-material-hf4-396';
import type {EnvironmentFacts396} from './regional-environment-396';
const facts:EnvironmentFacts396={temperatureK:270,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:0,spinHours:24,seasonalK:24,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.7,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
function shader(mat:THREE.MeshStandardMaterial){const s={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}} as Parameters<typeof mat.onBeforeCompile>[0];mat.onBeforeCompile(s,{} as THREE.WebGLRenderer);return s;}
describe('GENESIS 40.12 — materiales estacionales',()=>{
 it('conserva una sola capa nival y comparte uniformes sin recompilar al cambiar la época',()=>{
  const map=new THREE.DataTexture(new Uint8Array(4),1,1),mask=new THREE.DataTexture(new Uint8Array(1),1,1,THREE.RedFormat);
  const original=new THREE.MeshStandardMaterial({map});bindSnowMaterialHF4(original,mask);
  const binding=attachSeasonalMaterial4012(original,facts,()=>null)!;expect(binding).not.toBeNull();
  const key=original.customProgramCacheKey();const s=shader(original);
  expect(s.fragmentShader).toContain('genesisSnowBlendHF6=seasonSnow4012(');expect(s.fragmentShader.match(/float genesisSnowBlendHF6=/g)?.length).toBe(1);
  expect(s.fragmentShader).toContain('#include <lights_fragment_begin>');
  const local=original.clone();local.onBeforeCompile=original.onBeforeCompile;local.customProgramCacheKey=original.customProgramCacheKey;
  bindSnowGroundHF5(local);bindSeasonalGround4012(local,original);const ground=shader(local);
  expect(ground.fragmentShader).toContain('seasonSnow4012(clamp(vLocalSnowHF5,0.0,1.0),vMapUv,clamp(vSeasonEligibility4012,0.0,1.0))');
  expect(ground.fragmentShader.match(/float genesisSnowBlendHF6=/g)?.length).toBe(1);
  expect(ground.uniforms['uSeasonAtlas4012']).toBe(s.uniforms['uSeasonAtlas4012']);
  binding.update({day:3,axial:.6,orbital:-.2,amplitudeK:24,progress01:.1});binding.update(null);
  expect(original.customProgramCacheKey()).toBe(key);expect(s.uniforms['uSeasonReady4012'].value).toBe(0);
  binding.dispose();original.dispose();local.dispose();map.dispose();mask.dispose();
 });
 it('aplica los extremos locales sin esperar al atlas y recupera la referencia al desactivar',()=>{
  const map=new THREE.DataTexture(new Uint8Array(4),1,1),mask=new THREE.DataTexture(new Uint8Array(1),1,1,THREE.RedFormat);
  const original=new THREE.MeshStandardMaterial({map});bindSnowMaterialHF4(original,mask);
  const binding=attachSeasonalMaterial4012(original,facts,()=>null)!;
  const local=original.clone();local.onBeforeCompile=original.onBeforeCompile;local.customProgramCacheKey=original.customProgramCacheKey;
  bindSnowGroundHF5(local);bindSeasonalGround4012(local,original,true);const s=shader(local),key=local.customProgramCacheKey();
  expect(s.vertexShader).toContain('vSeasonSnowDelta4012=seasonSnowDelta4012');
  expect(s.fragmentShader).toContain('seasonLocalSnow4012(clamp(vLocalSnowHF5,0.0,1.0),vMapUv,clamp(vSeasonEligibility4012,0.0,1.0),vSeasonSnowDelta4012)');
  binding.update({day:3,axial:.6,orbital:-.2,amplitudeK:24,progress01:.1});
  expect(s.uniforms['uSeasonActive4012'].value).toBe(1);expect(s.uniforms['uSeasonReady4012'].value).toBe(0);
  expect(s.uniforms['uSeasonForcing4012'].value.toArray()).toEqual([-.2,.6]);
  binding.update(null);expect(s.uniforms['uSeasonActive4012'].value).toBe(0);expect(local.customProgramCacheKey()).toBe(key);
  binding.dispose();original.dispose();local.dispose();map.dispose();mask.dispose();
 });
 it('añade coordenadas físicas al material de agua sin alterar sus vértices ni índices',()=>{
  const map=new THREE.DataTexture(new Uint8Array(4),1,1),original=new THREE.MeshStandardMaterial({map});const binding=attachSeasonalMaterial4012(original,facts,()=>null)!;
  const geometry=new THREE.PlaneGeometry(1,1),material=new THREE.MeshStandardMaterial(),mesh=new THREE.Mesh(geometry,material),body=new THREE.Mesh(new THREE.SphereGeometry(3),original);
  mesh.position.x=-3;const pos=geometry.getAttribute('position').array.slice(),indices=geometry.index?.array.slice();bindSeasonalWater4012(mesh,body,original);
  expect(geometry.getAttribute('seasonWaterUV4012').count).toBe(geometry.getAttribute('position').count);expect(geometry.getAttribute('position').array).toEqual(pos);expect(geometry.index?.array).toEqual(indices);
  binding.dispose();geometry.dispose();body.geometry.dispose();material.dispose();original.dispose();map.dispose();
 });
});
