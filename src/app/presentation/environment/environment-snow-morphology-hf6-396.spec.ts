import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {snowSurfaceOpacityHF6,snowReliefOpacityHF6,type SnowClimateHF6,type SnowLocalReliefHF6} from './environment-snow-morphology-hf6-396';
import {snowMorphologyAtUVHF6} from './environment-snow-local-hf5-396';
import {buildSnowFieldHF4,snowAtUVHF4} from './environment-snow-raster-hf4-396';
import {bindSnowMaterialHF4,bindSnowGroundHF5} from './environment-snow-material-hf4-396';
import {sampleEnvironment396,lapseRate396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';
const facts:EnvironmentFacts396={temperatureK:282,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.0167,spinHours:24,seasonalK:5,diurnalK:4,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const relief:SnowLocalReliefHF6={rawElevationMeters:4000,shore:-2,slope01:.1,ice01:0,desert01:0,volcanic01:0};
const climate:SnowClimateHF6={elevationMeters:1000,reference:'SEA',temperatureK:277,maximumK:284,humidity01:.65,irradiationEarth:.6};
const amount=(snow01:number,frost01=0)=>snowSurfaceOpacityHF6({snow01,frost01});
describe('GENESIS 39.6-HF6 · cobertura nival morfológica continua',()=>{
 it('has a monotone continuous optical transfer, with no spots in a uniform region',()=>{
  expect(amount(0)).toBe(0);expect(amount(.05)).toBe(0);expect(amount(.46)).toBeGreaterThan(.8);expect(amount(.7)).toBe(1);expect(amount(0,.3)).toBeCloseTo(.144);
  for(let i=1;i<=1000;i++){const a=amount(i/1000),b=amount((i-1)/1000);expect(a).toBeGreaterThanOrEqual(b);expect(a-b).toBeLessThan(.003);}
 });
 it('follows existing elevations and leaves steep and dry rock visible',()=>{
  const lapse=lapseRate396(facts),at=(h=relief,f=facts,c=climate)=>snowReliefOpacityHF6(f,c,h,lapse);
  const baseline=at();
  if(baseline===null)throw new Error("La cobertura de referencia debe estar resuelta");
  expect(at({...relief,rawElevationMeters:0})).toBe(0);
  expect(at()).toBeGreaterThan(.6);
  expect(at({...relief,slope01:.95})).toBeLessThan(baseline*.2);
  expect(at({...relief,desert01:1})).toBeLessThan(baseline*.2);
  expect(at({...relief,shore:0})).toBe(0);
  expect(at({...relief,ice01:1})).toBe(0);
  expect(at({...relief,volcanic01:1})).toBe(0);
  expect(at(relief,{...facts,pressureBasis:'VACUUM',pressurePa:0})).toBe(0);
  expect(at({...relief,shore:null})).toBeNull();
 });
 it('uses the same optical transfer on the orbital atlas and the bounded local grid',async()=>{
  const g:RegionalGeography396={waterKind:'LAND',elevationReference:'SEA',elevationMeters:4000,slope01:.1,ice01:0,desert01:0,volcanic01:0,liquid01:0,crater01:0,vegetation01:0,coast01:.8,inlandWater01:0,river01:0};
  const world={facts,sample:(latitude:number,longitude:number)=>sampleEnvironment396(facts,{latitude,longitude},g,0)};
  const u=.5/256,v=(64+.5)/128;const raw=world.sample(-90+v*180,u*360)!;const expected=snowSurfaceOpacityHF6({snow01:raw.snow01??null,frost01:raw.frost01??null});
  const local=snowMorphologyAtUVHF6(world);
  expect(local(u,v)).toBeCloseTo(expected,6);expect(local(u,v,relief)).toBeCloseTo(expected,6);expect(local(u,v,{...relief,rawElevationMeters:0},0)).toBeCloseTo(expected,6);
  const raster=await buildSnowFieldHF4(world,()=>false,()=>Promise.resolve(),16,8,snowSurfaceOpacityHF6);
  const s=world.sample(-90+.5*180/8,.5*360/16)!;
  expect(snowAtUVHF4(raster!,.5/16,.5/8)).toBeCloseTo(snowSurfaceOpacityHF6({snow01:s.snow01??null,frost01:s.frost01??null}),6);
 });
 it('replaces inherited optical blocks once and preserves the physical shader',()=>{
  const mat=new THREE.MeshStandardMaterial(),mask=new THREE.DataTexture(new Uint8Array([0]),1,1,THREE.RedFormat);
  bindSnowMaterialHF4(mat,mask);bindSnowGroundHF5(mat);
  const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{}} as Parameters<typeof mat.onBeforeCompile>[0];
  mat.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
  expect(shader.fragmentShader.match(/float genesisSnowBlendHF6=/g)?.length).toBe(1);
  expect(shader.fragmentShader).not.toContain('patternHF5');expect(shader.fragmentShader).not.toContain('2400.0');
  expect(shader.fragmentShader).toContain('clamp(vLocalSnowHF5,0.0,1.0)');
  expect(shader.fragmentShader).toContain('roughnessFactor=mix(roughnessFactor,0.88,genesisSnowBlendHF6)');
  expect(shader.fragmentShader).toContain('if(genesisSnowBlendHF6>0.0)');
  expect(shader.fragmentShader).toContain('#include <lights_fragment_begin>');
  mat.dispose();mask.dispose();
 });
});
