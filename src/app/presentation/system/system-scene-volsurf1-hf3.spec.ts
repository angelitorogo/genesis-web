import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSystemScenePlanetAppearanceV1} from './system-scene';
import type {SystemSceneBodySnapshot} from './system-scene-snapshot';
import {buildSystemScenePlanetSurfacePresentationV1} from './system-scene-planet-surface-presentation';
const surface=(volcanismIndex01:number)=>buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:0,surfaceLiquidWaterCoverageFraction01:0,surfaceIceCoverageFraction01:0,waterVaporFraction01:0,retainedAtmosphericWaterVaporMoleFraction01:0,meanSurfaceTemperatureKelvin:400,climateStabilityIndex01:.4,retainedSurfacePressurePascal:100,geologicalActivityIndex01:.9,volcanismIndex01,surfaceWaterRegime:'NONE',volcanismRegime:volcanismIndex01>.58?'HIGH':'LOW'});
const body:SystemSceneBodySnapshot={id:'volsurf-hf3',kind:'planet',label:'1',title:'Volcánico',colorHex:'#c76339',radiusScene:.11,physicalRadiusEarthCOLVIS1:1,position:{x:0,y:0,z:0},orbitId:'orbit-1',motionContributions:[],surfaceStyle:'volcanic',lightIntensity:0,sourceLuminositySolar:null,spin:{source:'UNAVAILABLE',rotationPeriodHours:null,axialTiltDegrees:null,isRetrograde:null,isSynchronized:false,epochPhaseDegrees:0},surfaceEnvironment:surface(.95),giantAtmosphere:null,specialPresentation:null};
describe('GENESIS VOLSURF.1-HF3 — apariencia planetaria compartida',()=>{
 it('conecta la textura térmica en el constructor real y no enciende volcanismo antiguo',()=>{
  const hot=createSystemScenePlanetAppearanceV1(body,'volsurf-hf3-real',null);
  const cold=createSystemScenePlanetAppearanceV1({...body,surfaceEnvironment:surface(.4)},'volsurf-hf3-real',null);
  let hotDisposed=false;
  try{
   const shader={uniforms:{} as Record<string,THREE.IUniform>,vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader};
   hot.material.onBeforeCompile(shader as never,null as never);
   const thermal=shader.uniforms['uGenesisVolsurfThermalHF3']?.value as THREE.DataTexture;
   expect(thermal).toBeInstanceOf(THREE.DataTexture);
   expect(thermal.image.width).toBe(256);expect(thermal.image.height).toBe(128);
   expect(thermal.flipY).toBe(hot.material.map?.flipY);expect(thermal.colorSpace).toBe(THREE.NoColorSpace);
   const data=thermal.image.data as Uint8Array;
   expect(data.some((v,i)=>i%4===0&&v>20)).toBe(true);
   expect(hot.material.emissiveMap).toBeNull();
   expect(cold.material.customProgramCacheKey()).not.toContain('VOLSURF.1-HF3-ORBITAL');
   let released=false;thermal.addEventListener('dispose',()=>{released=true;});
   hot.resources.forEach(r=>r.dispose());hotDisposed=true;expect(released).toBe(true);
  }finally{for(const a of [hot,cold]){if(a!==hot||!hotDisposed)a.resources.forEach(r=>r.dispose());a.material.dispose();}}
 },15_000);
});
