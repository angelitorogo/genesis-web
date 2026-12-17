import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {bindSnowMaterialHF4,snowMaskForMaterialHF4} from './environment-snow-material-hf4-396';

describe('GENESIS 39.6-HF4 · material nival',()=>{
 it('shares the independent mask between globe and terrain and preserves existing shader hooks and material settings',()=>{
  const original=new THREE.DataTexture(new Uint8Array([100,130,160,255]),1,1);
  const mask=new THREE.DataTexture(new Uint8Array([0]),1,1,THREE.RedFormat);
  const globe=new THREE.MeshStandardMaterial({map:original,roughness:.72,emissive:'#123456'});
  const local=new THREE.MeshStandardMaterial({map:original,roughness:.72});
  let calls=0;globe.onBeforeCompile=shader=>{calls++;shader.uniforms['previousHF4']={value:7};};
  globe.customProgramCacheKey=()=> 'previous';
  bindSnowMaterialHF4(globe,mask);bindSnowMaterialHF4(local,mask,true);bindSnowMaterialHF4(globe,mask);
  const shader=()=>({vertexShader:'#include <begin_vertex>',fragmentShader:'#include <map_fragment>\n#include <color_fragment>\n#include <normal_fragment_begin>',uniforms:{}} as Parameters<typeof globe.onBeforeCompile>[0]);
  const a=shader(),b=shader();const renderer={} as THREE.WebGLRenderer;
  globe.onBeforeCompile(a,renderer);local.onBeforeCompile(b,renderer);
  expect(calls).toBe(1);expect(a.uniforms['previousHF4']?.value).toBe(7);
  expect(a.uniforms['genesisSnowMaskHF4']?.value).toBe(mask);expect(b.uniforms['genesisSnowMaskHF4']?.value).toBe(mask);
  expect(snowMaskForMaterialHF4(globe)).toBe(mask);expect(snowMaskForMaterialHF4(local)).toBe(mask);
  expect(a.fragmentShader).toContain('#include <normal_fragment_begin>');expect(b.vertexShader).toContain('snowGroundHF4');
  expect(globe.customProgramCacheKey()).toContain('previous');expect(globe.customProgramCacheKey()).not.toBe(local.customProgramCacheKey());
  expect(globe.map).toBe(original);expect(globe.roughness).toBe(.72);expect(globe.emissive.getHexString()).toBe('123456');
  expect(Object.keys(globe.userData)).toEqual([]);
  globe.dispose();local.dispose();mask.dispose();original.dispose();
 });
});
