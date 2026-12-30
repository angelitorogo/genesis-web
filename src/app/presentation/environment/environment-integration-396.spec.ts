import {describe,it,expect} from 'vitest';
import {createEnvironmentWorld396,regionalTone396} from './environment-world-396';
import {mapGrid396,mapPixels396,environmentRows396} from './environment-map-396';
import type {EnvironmentFacts396} from './regional-environment-396';
import {surfaceGeologyProfile39,sampleSurfaceGeology39,createSurfaceMineralSampler39} from '../infrastructure/surface-global-geology-39';
import {surfaceDirection39} from '../surface-scene/surface-coordinates-39';
const facts:EnvironmentFacts396={temperatureK:280,referenceInsolationEarth:.8,tiltDegrees:20,pressurePa:90000,gravity:8,radiusEarth:.9,redistribution01:.6,eccentricity:0,spinHours:22,seasonalK:6,diurnalK:10,heatCapacity:1000,waterVapor01:.03,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:null,subsurfacePotential:null,pressureBasis:'MODELED'};
const atlas={width:9,height:5,surfaceClassMask:Uint8Array.from({length:45},(_,i)=>i%9<4||i%9===8?1:3)};
const profile=surfaceGeologyProfile39({identity:'fixture-39.6',variant:123,radiusEarth:.9,gravityMps2:8,activity01:.2,volcanism01:0,ice01:0,liquid01:.5,pressurePa:90000,temperatureK:280,style:'rocky',moon:false})!;
describe('GENESIS 39.6 · actual atlas/terrain/map consumer contract',()=>{
 it('queries exactly the same reconstructed point and never changes the heightfield',()=>{
  const world=createEnvironmentWorld396(facts,profile,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas}}),grid=mapGrid396(world,12,6);
  const minerals=createSurfaceMineralSampler39(atlas)!;
  for(const point of grid.samples){if(!point)throw Error('Missing grid sample');const d=surfaceDirection39(point),before=sampleSurfaceGeology39(profile,...d,minerals(...d));
   expect(point).toEqual(world.sample(point.latitude,point.longitude));
   expect(sampleSurfaceGeology39(profile,...d,minerals(...d))).toEqual(before);
   if(point.waterKind==='OCEAN')expect(point.elevationMeters).toBe(0);
   else if(point.elevationMeters!==null)expect(point.elevationMeters).toBeLessThanOrEqual(before!.elevationMeters);
   expect(environmentRows396(point).length).toBeGreaterThan(10);
  }
  const original=world.sample(11,10),[reference,cold,warm]=world.sampleSeasonal4012(11,10,[0,-6,6]);
  expect(reference).toEqual(original);expect(world.sample(11,10)).toEqual(original);
  expect(cold?.elevationMeters).toBe(original?.elevationMeters);expect(warm?.waterKind).toBe(original?.waterKind);
  expect(cold?.globalReferenceK).toBe(original?.globalReferenceK);
  const tone=regionalTone396(world);expect(tone).not.toBeNull();
  const d=surfaceDirection39({latitude:11,longitude:10}),before=sampleSurfaceGeology39(profile,...d,minerals(...d));
  expect(tone!(...d)).toBeGreaterThan(.96);expect(tone!(...d)).toBeLessThan(1.04);
  expect(sampleSurfaceGeology39(profile,...d,minerals(...d))).toEqual(before);
  expect(mapPixels396(grid,'biomes').legend.reduce((sum,v)=>sum+(v.coverage??0),0)).toBeCloseTo(1,10);
  expect(mapPixels396(grid,'temperature').available).toBe(true);expect(mapPixels396(grid,'tides').available).toBe(false);expect(mapPixels396(grid,'niches',false).available).toBe(false);
 });
});
