import {describe,it,expect} from 'vitest';
import {aqua1ReflectionExposure} from './colsurf-aqua1-water';

describe('COLSURF.AQUA.1-HF1R3 reflejo hídrico topográfico',()=>{
 it('apaga el reflejo directo si el horizonte topográfico tapa completamente la estrella',()=>{
  const profile={elevations:new Float64Array([0.2]),minimum:0.2,maximum:0.2,elevationAt:()=>0.2};
  const source={x:0,y:Math.sin(0.05),z:Math.cos(0.05),weight01:1,directTransmissionHF14:1,diffuseTransmissionHF16:1,angularRadiusRadians:0.02};
  const exposure=aqua1ReflectionExposure(profile,[source]);
  expect(exposure.direct).toBe(0);
  expect(exposure.diffuse).toBe(0);
 });

 it('conserva una transición parcial cuando solo emerge una fracción del disco',()=>{
  const profile={elevations:new Float64Array([0.05]),minimum:0.05,maximum:0.05,elevationAt:()=>0.05};
  const source={x:0,y:Math.sin(0.055),z:Math.cos(0.055),weight01:1,directTransmissionHF14:1,diffuseTransmissionHF16:1,angularRadiusRadians:0.02};
  const exposure=aqua1ReflectionExposure(profile,[source]);
  expect(exposure.direct).toBeGreaterThan(0);
  expect(exposure.direct).toBeLessThan(1);
  expect(exposure.diffuse).toBeGreaterThan(0);
  expect(exposure.diffuse).toBeLessThan(1);
 });

 it('admite fuentes sin radio angular conocido sin errores de tipo ni NaN',()=>{
  const profile={elevations:new Float64Array(64).fill(.2),minimum:.2,maximum:.2,elevationAt:()=>.2};
  const star={x:0,y:Math.sin(.05),z:Math.cos(.05),weight01:1};
  for(const angularRadiusRadians of [undefined,NaN,0,-1,Infinity]){
   const source={...star,angularRadiusRadians};
   expect(aqua1ReflectionExposure(profile,[source]).direct).toBe(0);
  }
 });

 it('tolera un radio angular null recibido de datos no tipados',()=>{
  const profile={elevations:new Float64Array(64).fill(.2),minimum:.2,maximum:.2,elevationAt:()=>.2};
  const source={x:0,y:Math.sin(.05),z:Math.cos(.05),weight01:1,angularRadiusRadians:null};
  // @ts-expect-error: entrada externa invalida deliberada; el contrato tipado no admite null.
  const exposure=aqua1ReflectionExposure(profile,[source]);
  expect(exposure.direct).toBe(0);
  expect(exposure.diffuse).toBe(0);
 });

 it('normaliza varias estrellas por su peso y conserva el legado sin perfil del observador',()=>{
  const sources=[
   {x:0,y:1,z:0,weight01:3,directTransmissionHF14:.5,horizonTransmissionHF16:.5,horizonDiffuseHF16:.4},
   {x:0,y:1,z:0,weight01:1,directTransmissionHF14:1,horizonTransmissionHF16:1,horizonDiffuseHF16:.8},
  ];
  const exposure=aqua1ReflectionExposure(null,sources);
  expect(exposure.direct).toBeCloseTo(.625);
  expect(exposure.diffuse).toBeCloseTo(.5);
 });
});
