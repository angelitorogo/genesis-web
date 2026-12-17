import {describe,it,expect} from 'vitest';
import {snowCoverHF4,snowAtmosphereEligibleHF4,visibleSnowHF4} from './environment-snow-hf4-396';
import {sampleEnvironment396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';
import {buildSnowFieldHF4,snowAtUVHF4,snowRasterHF4} from './environment-snow-raster-hf4-396';
import {mapPixels396,environmentRows396,indexLabel396} from './environment-map-396';
import {createEnvironmentWorld396} from './environment-world-396';
import {surfaceGeologyProfile39,sampleSurfaceGeology39} from '../infrastructure/surface-global-geology-39';
const facts:EnvironmentFacts396={temperatureK:280,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.0167,spinHours:24,seasonalK:10,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const ground:RegionalGeography396={elevationMeters:1000,waterKind:'LAND',slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:0,coast01:.8,inlandWater01:0,river01:.5};
const snow=(f=facts,g=ground,t=250,irr=.6,geo=0)=>snowCoverHF4(f,g,t,t+5,.65,irr,geo,true);
const c={latitude:0,longitude:0};
describe('GENESIS 39.6-HF4 · cobertura nival adaptativa',()=>{
 it('retains the original terrain and differentiates cold moist high mountains from warm lowlands',()=>{
  const valley=sampleEnvironment396(facts,c,{...ground,elevationMeters:0},0)!;
  const peak=sampleEnvironment396(facts,c,{...ground,elevationMeters:6500},0)!;
  expect(peak.temperatureK!).toBeLessThan(valley.temperatureK!);
  expect(peak.snow01!).toBeGreaterThan(valley.snow01!);
  expect(peak.elevationMeters).toBe(6500);expect(valley.elevationMeters).toBe(0);
  expect(peak.biome).toBeNull();
  expect(environmentRows396(peak).find(r=>r.label==='Cobertura nival potencial')?.value).toBe(indexLabel396(peak.snow01!));
  expect(mapPixels396({width:1,height:1,samples:[peak]},'snow').maxLabel).toBe('100 %');
 });
 it('does not impose a fixed height threshold or blanket all cold surfaces',()=>{
  const cold=snow().snow01!;expect(cold).toBeGreaterThan(.5);
  expect(snow(facts,ground,285).snow01).toBe(0);
  expect(snow(facts,{...ground,desert01:1}).snow01!).toBeLessThan(cold*.2);
  expect(snow(facts,{...ground,slope01:.95}).snow01!).toBeLessThan(cold*.2);
  expect(snow(facts,ground,250,2).snow01!).toBeLessThan(cold);
  expect(snow(facts,ground,250,.6,.8).snow01).toBe(0);
 });
 it('keeps existing ice and all surface waters separate; no inferred snowfall in a vacuum',()=>{
  for(const waterKind of ['OCEAN','LAKE','RIVER','UNRESOLVED'] as const)expect(visibleSnowHF4(snow(facts,{...ground,waterKind}))).toBe(0);
  expect(snow(facts,{...ground,ice01:1})).toEqual({snow01:0,frost01:0,existingIce01:1});
  const vacuum={...facts,pressureBasis:'VACUUM' as const,pressurePa:0};
  expect(snowAtmosphereEligibleHF4(vacuum)).toBe(false);expect(snow(vacuum).snow01).toBe(0);expect(snow(vacuum).frost01).toBeNull();
  expect(snow({...facts,waterVapor01:0}).snow01).toBe(0);
  expect(snow({...facts,pressureBasis:'UNKNOWN',pressurePa:null}).snow01).toBeNull();
  const frost=snow({...facts,pressurePa:50,waterVapor01:.5},ground,190);expect(frost.snow01).toBe(0);expect(frost.frost01!).toBeGreaterThan(0);
 });
 it('samples the actual regional model into a continuous spherical field without altering geology',async()=>{
  const profile=surfaceGeologyProfile39({identity:'HF4-snow',variant:123,radiusEarth:1,gravityMps2:9.8,activity01:.2,volcanism01:0,ice01:0,liquid01:.5,pressurePa:101325,temperatureK:250,style:'rocky',moon:false})!;
  const atlas={width:9,height:5,surfaceClassMask:Uint8Array.from({length:45},(_,i)=>i%9<4||i%9===8?1:3)};
  const world=createEnvironmentWorld396({...facts,temperatureK:250},profile,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas},flipY:false});
  const before=sampleSurfaceGeology39(profile,1,0,0);
  const field=await buildSnowFieldHF4(world,()=>false,()=>Promise.resolve(),16,8);expect(field).not.toBeNull();
  for(let y=0;y<8;y++)for(let x=0;x<16;x++){
   const s=world.sample(-90+(y+.5)*180/8,(x+.5)*360/16)!;
   expect(snowAtUVHF4(field!,(x+.5)/16,(y+.5)/8)).toBeCloseTo(visibleSnowHF4({snow01:s.snow01??null,frost01:s.frost01??null}),6);
  }
  expect(snowAtUVHF4(field!,0,.4)).toBeCloseTo(snowAtUVHF4(field!,1,.4),10);
  expect(snowAtUVHF4(field!,0,1)).toBe(snowAtUVHF4(field!,.4,1));
  expect(sampleSurfaceGeology39(profile,1,0,0)).toEqual(before);
  let calls=0;expect(await buildSnowFieldHF4({sample:(lat,lon)=>{calls++;return world.sample(lat,lon);}},()=>calls>=5,()=>Promise.resolve(),8,4)).toBeNull();expect(calls).toBe(5);
 });
 it('keeps water, ice, lava and painted rivers out of the visual mask',()=>{
  const field={width:4,height:2,values:new Float32Array(8).fill(1)};
  const mask=Uint8Array.from([1,2,6,3,1,3,3,3,3,3]);const original=mask.slice();
  const source={userData:{genesisAqua1ClassAtlas:{width:5,height:2,mask},genesisRiverGroundRestore395:Uint32Array.from([8,0])},image:{width:5,height:2},flipY:false};
  expect([...snowRasterHF4(field,source,4,2)]).toEqual([0,0,0,255,255,255,255,0]);
  expect(snowRasterHF4(field,{...source,flipY:true},4,2)[4]).toBe(0);expect(mask).toEqual(original);
 });
});
