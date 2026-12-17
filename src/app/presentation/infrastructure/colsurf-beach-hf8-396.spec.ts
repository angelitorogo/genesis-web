import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {beachEligibilityHF8,beachWeightHF8,bindBeachHF8} from './colsurf-beach-hf8-396';
import {bindSnowGroundHF5} from '../environment/environment-snow-material-hf4-396';
const land={slope:.12,ice:0,volcanic:0,sediment:.55,rock:.3,built:0,river:false};
describe('GENESIS 39.6-HF8 · albedo litoral en el material definitivo',()=>{
 it('covers the dry coastal texel, fades inland and never recolours water',()=>{
  const eligible=beachEligibilityHF8(land);
  expect(beachWeightHF8(-.5,eligible)).toBeGreaterThan(.94);
  expect(beachWeightHF8(-1.5,eligible)).toBeGreaterThan(.4);
  expect(beachWeightHF8(-2.2,eligible)).toBe(0);
  expect(beachWeightHF8(.001,eligible)).toBe(0);
  expect(beachWeightHF8(NaN,eligible)).toBe(0);
  for(const g of [{...land,slope:1},{...land,ice:1},{...land,volcanic:1},{...land,built:1},{...land,river:true}])expect(beachEligibilityHF8(g)).toBe(0);
 });
 it('keeps the existing material hooks and applies absolute albedo before lighting and snow',()=>{
  const mat=new THREE.MeshStandardMaterial();
  mat.onBeforeCompile=shader=>{shader.fragmentShader='varying float vAquaBedDepth;\n'+shader.fragmentShader;};
  bindBeachHF8(mat);bindBeachHF8(mat);bindSnowGroundHF5(mat);
  const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}} as Parameters<typeof mat.onBeforeCompile>[0];
  mat.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.vertexShader.match(/attribute vec2 beachHF8;/g)?.length).toBe(1);
  expect(shader.fragmentShader).toContain('vBeachHF8.x<=0.0 && vAquaBedDepth<=0.0');
  expect(shader.fragmentShader).toContain('diffuseColor.rgb=mix(diffuseColor.rgb,beachSandHF8*beachDetailHF8,beachMaskHF8)');
  expect(shader.fragmentShader.indexOf('beachSandHF8*beachDetailHF8')).toBeLessThan(shader.fragmentShader.indexOf('float genesisSnowBlendHF6='));
  expect(shader.fragmentShader).toContain('#include <lights_fragment_begin>');
  expect(mat.customProgramCacheKey()).toContain('GENESIS.39.6.HF8.beach');
  mat.dispose();
 });
});
