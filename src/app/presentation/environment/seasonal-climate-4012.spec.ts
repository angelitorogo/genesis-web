import {seasonalLocalSnow4012,seasonalSnowOptical4012} from './seasonal-local-snow-4012-hf1';
import {snowSurfaceOpacityHF6} from './environment-snow-morphology-hf6-396';
import {describe,it,expect} from 'vitest';
import {seasonState4012,seasonalDelta4012,bodySeason4012,seasonAmplitude4012,seasonalExtrema4012,vegetationActivity4012,waterIce4012} from './seasonal-climate-4012';
import {sampleEnvironment396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';
import {seasonalSample4012} from './seasonal-presentation-4012';
import {buildSeasonalRaster4012} from './seasonal-raster-4012';
import type {EnvironmentWorld396} from './environment-world-396';
import type {SystemSceneSnapshot} from '../system/system-scene-snapshot';
const f:EnvironmentFacts396={temperatureK:270,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:0,spinHours:24,seasonalK:24,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.7,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const g:RegionalGeography396={waterKind:'LAND',elevationMeters:1000,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:.9,coast01:.8,inlandWater01:0,river01:0};
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:0,periodDays:360,rotationDegrees:21,inclinationDegrees:13,epochMeanAnomalyDegrees:17};
const c={latitude:45,longitude:10};
const sample=(delta=0)=>sampleEnvironment396(f,c,g,1000,delta)!;
describe('GENESIS 40.12 — estacionalidad reversible',()=>{
 it('es determinista y periódica, con hemisferios opuestos en órbita circular',()=>{
  const a=seasonState4012(f,motion,42)!;expect(a).not.toBeNull();
  expect(seasonalDelta4012(a,60)).toBeCloseTo(-seasonalDelta4012(a,-60)!,12);
  expect(seasonalDelta4012(seasonState4012(f,motion,402),60)).toBeCloseTo(seasonalDelta4012(a,60)!,10);
  seasonState4012(f,motion,-9999);expect(seasonState4012(f,motion,42)).toEqual(a);
  expect(seasonalDelta4012(seasonState4012({...f,tiltDegrees:0},motion,42),90)).toBe(0);
  expect(seasonalDelta4012(seasonState4012({...f,tiltDegrees:0},{...motion,eccentricity:.5},42),90)).toBeCloseTo(seasonalDelta4012(seasonState4012({...f,tiltDegrees:0},{...motion,eccentricity:.5},42),-90)!,12);
 });
 it('rechaza amplitudes y órbitas no resueltas; usa el identificador real del planeta',()=>{
  expect(seasonAmplitude4012({...f,seasonalK:null})).toBeNull();expect(seasonState4012({...f,rotation:'PLANET_LOCKED'},motion,0)).toBeNull();expect(seasonState4012(f,{...motion,periodDays:0},0)).toBeNull();
  const star={id:'A',kind:'star',sourceLuminositySolar:1,motionContributions:[]};
  const planet={id:'p',kind:'planet',orbitId:'o',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1}]};
  const scene={stars:[star],planets:[planet],motions:[motion],orbits:[{id:'o',kind:'planetary',motionId:'orbit'}]} as unknown as SystemSceneSnapshot;
  expect(bodySeason4012(f,scene,'p',0)).not.toBeNull();
  const extremes=seasonalExtrema4012(f,scene,'p',0,60)!;expect(extremes.cold.delta).toBeLessThan(-20);expect(extremes.warm.delta).toBeGreaterThan(20);expect(seasonalExtrema4012(f,scene,'p',0,0)).toBeNull();expect(seasonalExtrema4012(f,scene,'otro',0,60)).toBeNull();expect(bodySeason4012(f,scene,'otro',0)).toBeNull();expect(bodySeason4012(f,{...scene,stars:[...scene.stars,{...scene.stars[0]!,id:'B'}]},'p',0)).toBeNull();
 });
 it('conserva referencia y geografía al cambiar la temperatura; no genera nueva vida',()=>{
  const original=sample(),cold=sample(-15),warm=sample(15);expect(cold.temperatureK).toBeCloseTo(original.temperatureK!-15);expect(warm.temperatureK).toBeCloseTo(original.temperatureK!+15);
  expect(cold.globalReferenceK).toBe(original.globalReferenceK);expect(cold.elevationMeters).toBe(original.elevationMeters);expect(sample()).toEqual(original);
  expect(vegetationActivity4012(f,original,-30)).toBeNull();
  const living:EnvironmentFacts396={...f,surfaceLife:true,biology:[{habitat:'SURFACE_CANOPY',group:'PLANTS_TREES',nutrition:'PHOTOSYNTHETIC'}]};
  const plant=sampleEnvironment396(living,c,g,1000)!;expect(vegetationActivity4012(living,plant,-30)).toBeCloseTo(.45);expect(vegetationActivity4012(living,plant,10)).toBe(1);
 });
 it('solo añade una piel de hielo temporal sobre agua resuelta y protege hielo preexistente',()=>{
  const lake={...sample(),temperatureK:275,waterKind:'LAKE' as const,localTemperatureResolved:true,existingIce01:0};
  expect(waterIce4012(f,lake,-20)).toBe(1);expect(waterIce4012(f,lake,20)).toBe(0);
  expect(waterIce4012(f,{...lake,waterKind:'RIVER'},-20)).toBeNull();expect(waterIce4012(f,{...lake,existingIce01:1},-20)).toBeNull();expect(waterIce4012({...f,persistentWater:false},lake,-20)).toBeNull();expect(waterIce4012({...f,pressureBasis:'UNKNOWN'},lake,-20)).toBeNull();
 });
 it('conserva la referencia y hace visibles los cambios nivales locales resueltos',()=>{
  const trace={snow01:.11278844,frost01:0,existingIce01:0};
  expect(seasonalSnowOptical4012(trace)).toBeCloseTo(trace.snow01);
  expect(seasonalSnowOptical4012(trace)).toBeGreaterThan(snowSurfaceOpacityHF6(trace));
  const world={facts:f,sampleSeasonal4012:(latitude:number,longitude:number,offsets:readonly number[])=>offsets.map(d=>sampleEnvironment396(f,{latitude,longitude},g,1000,d))} as unknown as EnvironmentWorld396;
  const field=seasonalLocalSnow4012(world)!;expect(field).not.toBeNull();
  const a=field(.33,.75),b=field(.33,.75);expect(a).toEqual(b);expect(a[0]).toBeGreaterThan(0);
  expect(a[1]).toBeGreaterThanOrEqual(0);expect(a[0]).toBeLessThanOrEqual(1);
  expect(seasonalLocalSnow4012({...world,facts:{...f,seasonalK:null}})).toBeNull();
 });
 it('genera una máscara descartable, reutilizable y cancelable, sin modificar la cartografía',async()=>{
  const source={userData:{genesisAqua1ClassAtlas:{width:8,height:4,mask:new Uint8Array(32).fill(5)}}};
  const world={facts:f,sampleSeasonal4012:(latitude:number,longitude:number,offsets:readonly number[])=>offsets.map(d=>sampleEnvironment396(f,{latitude,longitude},g,1000,d))} as unknown as EnvironmentWorld396;
  const before=source.userData.genesisAqua1ClassAtlas.mask.slice();
  const pixels=await buildSeasonalRaster4012(world,source,24,true,()=>false,async()=>{},8,4,16,8);
  expect(pixels?.length).toBe(16*8*4);expect(pixels?.some((v,i)=>i%4===2&&v>0)).toBe(true);expect(source.userData.genesisAqua1ClassAtlas.mask).toEqual(before);
  expect(await buildSeasonalRaster4012(world,source,24,true,()=>true)).toBeNull();
  const s=seasonState4012(f,motion,42)!;expect(seasonalSample4012(world,45,10,s)).toEqual(seasonalSample4012(world,45,10,s));
 },15000);
});
