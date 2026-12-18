import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {surfaceGeologyProfile39} from './surface-global-geology-39';
import {buildVolsurfOrbitalAtlasHF3} from './surface-volcanism-orbital-volsurf1-hf3';
import {bindVolsurfOrbitalHF3} from './surface-volcanism-orbital-material-hf3';
import {patchSystemSceneDayNightFragmentShaderV1} from '../system/system-scene-atmosphere-material';
const profile=surfaceGeologyProfile39({identity:'volsurf-hf3-fixture',variant:122,radiusEarth:1,activity01:.9,volcanism01:.95,ice01:0,liquid01:0,temperatureK:400,pressurePa:100,style:'volcanic',moon:false})!;
const width=33,height=16;
const mask=Uint8Array.from({length:width*height},(_,i)=>Math.floor(i/width)>=height/2?6:3);
const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:{width,height,surfaceClassMask:mask}}};
describe('GENESIS VOLSURF.1-HF3 — radiancia térmica orbital',()=>{
 it('conserva la provincia mostrada, el meridiano y la oscuridad del terreno inactivo',()=>{
  const a=buildVolsurfOrbitalAtlasHF3(profile,source,64)!;
  expect(a).not.toBeNull();
  let hot=0;
  for(let y=0;y<a.height;y++)for(let x=0;x<a.width;x++){
   const i=(y*a.width+x)*4;
   if(y<a.height/2-2)expect(a.rgba[i]).toBe(0);
   if(y>a.height/2+2&&a.rgba[i]!>0)hot++;
   if(x===a.width-1)expect(a.rgba.subarray(i,i+4)).toEqual(a.rgba.subarray(y*a.width*4,y*a.width*4+4));
  }
  expect(hot).toBeGreaterThan(100);
  expect(buildVolsurfOrbitalAtlasHF3(profile,source,64)?.rgba).toEqual(a.rgba);
  expect(buildVolsurfOrbitalAtlasHF3({...profile,volcanism01:.58},source,64)).toBeNull();
  for(const kind of [1,2,3,4,5])expect(buildVolsurfOrbitalAtlasHF3(profile,{...source,userData:{genesisSolidSurfaceSourceVISSURF1:{width,height,surfaceClassMask:new Uint8Array(width*height).fill(kind)}}},64)).toBeNull();
 });
 it('añade la radiancia después de la máscara real de noche y de las luces urbanas, sin duplicar emisión',()=>{
  const material=new THREE.MeshStandardMaterial(),texture=new THREE.DataTexture();
  try{
   material.onBeforeCompile=shader=>{shader.fragmentShader=patchSystemSceneDayNightFragmentShaderV1(shader.fragmentShader,true);};
   bindVolsurfOrbitalHF3(material,texture,3.2);bindVolsurfOrbitalHF3(material,texture,3.2);
   const shader={uniforms:{} as Record<string,THREE.IUniform>,fragmentShader:'#include <common>\nvoid main(){\n#include <opaque_fragment>\n}'};
   material.onBeforeCompile(shader as never,null as never);
   const f=shader.fragmentShader;
   expect(f.indexOf('outgoingLight+=volsurfOrbitalHeatHF3')).toBeGreaterThan(f.indexOf('outgoingLight *= genesisNightVisibility'));
   expect(f.indexOf('outgoingLight+=volsurfOrbitalHeatHF3')).toBeGreaterThan(f.indexOf('outgoingLight += genesisUrbanEmission'));
   expect(f.split('outgoingLight+=volsurfOrbitalHeatHF3').length).toBe(2);
   expect(shader.uniforms['uGenesisVolsurfThermalHF3']?.value).toBe(texture);
   expect(material.emissiveMap).toBeNull();
   expect(material.customProgramCacheKey()).toContain('GENESIS.VOLSURF.1-HF3-ORBITAL');
  }finally{material.dispose();texture.dispose();}
 });
});
