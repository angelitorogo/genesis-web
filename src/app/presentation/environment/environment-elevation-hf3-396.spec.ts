import {describe,it,expect} from 'vitest';
import {elevationAtlasHF3,geographicElevationHF3,type LocalWaterContact396} from './environment-elevation-hf3-396';
import {createEnvironmentWorld396} from './environment-world-396';
import {environmentRows396,mapGrid396,mapPixels396} from './environment-map-396';
import {sampleSurfaceGeology39,surfaceGeologyProfile39,createSurfaceMineralSampler39} from '../infrastructure/surface-global-geology-39';
import {surfaceDirection39} from '../surface-scene/surface-coordinates-39';
import type {EnvironmentFacts396} from './regional-environment-396';
const sea={kind:'COAST',waterAreaFraction01:.3} as const,lake={kind:'COAST',waterAreaFraction01:.001} as const;
const contact=(kind:LocalWaterContact396['kind'],shore:number):LocalWaterContact396=>({kind,shore,hydrology:sea,referenceY:123});
const facts:EnvironmentFacts396={temperatureK:280,referenceInsolationEarth:.8,tiltDegrees:20,pressurePa:90000,gravity:8,radiusEarth:.9,redistribution01:.6,eccentricity:0,spinHours:22,seasonalK:6,diurnalK:10,heatCapacity:1000,waterVapor01:.03,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:null,subsurfacePotential:null,pressureBasis:'MODELED'};
const profile=surfaceGeologyProfile39({identity:'hf3',variant:123,radiusEarth:.9,gravityMps2:8,activity01:.2,volcanism01:0,ice01:0,liquid01:.5,pressurePa:90000,temperatureK:280,style:'rocky',moon:false})!;
const mask=Uint8Array.from({length:9*6},(_,i)=>i%9<4||i%9===8?1:3),atlas={width:9,height:6,mask};
describe('GENESIS 39.6-HF3 · geographic water datum',()=>{
 it('reconciles the existing coastal relief continuously without optical lift',()=>{
  const at=(s:number)=>geographicElevationHF3(1781,s,sea,true,false,false);
  expect(at(0).elevationMeters).toBe(0);expect(at(.001).elevationMeters).toBe(0);
  expect(at(-.001).elevationMeters).toBeCloseTo(1.6029);expect(at(-.5).elevationMeters).toBeCloseTo(801.45);expect(at(-2).elevationMeters).toBe(1781);
  expect(at(.5).waterKind).toBe('OCEAN');expect(at(-.5).waterKind).toBe('LAND');
 });
 it('does not fabricate lake height, river height, bathymetry or a missing ocean datum',()=>{
  expect(geographicElevationHF3(1781,.5,lake,true,false,false)).toEqual({elevationMeters:null,elevationReference:'UNKNOWN',waterKind:'LAKE'});
  expect(geographicElevationHF3(1781,-.01,lake,true,false,false).elevationMeters).toBeNull();
  expect(geographicElevationHF3(1781,-2,null,true,false,true).waterKind).toBe('RIVER');
  expect(geographicElevationHF3(1781,-2,null,true,false,true).elevationMeters).toBeNull();
  expect(geographicElevationHF3(1781,null,null,null,false,false).elevationMeters).toBeNull();
  expect(geographicElevationHF3(1781,null,null,null,true,false)).toEqual({elevationMeters:1781,elevationReference:'BODY',waterKind:'LAND'});
 });
 it('honors actual water contact and does not convert the scene units into geographical metres',()=>{
  expect(geographicElevationHF3(1781,-2,sea,true,false,false,contact('BASIN',.1)).elevationMeters).toBe(0);
  expect(geographicElevationHF3(1781,-2,sea,true,false,false,contact('RIVER',-.1)).waterKind).toBe('RIVER');
  expect(geographicElevationHF3(1781,.1,sea,true,false,false,contact('DRY',.1)).elevationMeters).toBeNull();
 });
 it('uses the detailed atlas and the actual texture flip convention',()=>{
  const asym={width:9,height:6,mask:Uint8Array.from({length:54},(_,i)=>i<18?1:3)};
  const a=elevationAtlasHF3(asym,atlas,true)!,b=elevationAtlasHF3(asym,atlas,false)!;
  expect(a.query(.25,.9).shore).toBe(b.query(.25,.1).shore);expect(a.query(.25,.9).shore).toBeGreaterThan(0);
  expect(a.query(.25,.1).shore).toBeLessThan(0);expect(a.hasOcean).toBe(true);
 });
 it('recognizes a small isolated inland basin in the real atlas without treating it as sea level',()=>{
  const w=33,h=32,mask=new Uint8Array(w*h).fill(3);mask[16*w+8]=1;
  const detail={width:w,height:h,mask};const hydro=elevationAtlasHF3(detail,null,false)!;
  expect(hydro.hasOcean).toBe(false);expect(hydro.hasWater).toBe(true);
  const q=hydro.query(8/32,16.5/32);expect(q.hydrology.kind).toBe('INLAND_WATER');
  expect(geographicElevationHF3(1781,q.shore,q.hydrology,hydro.hasOcean,false,false).elevationMeters).toBeNull();
  const dry=elevationAtlasHF3({...detail,mask:new Uint8Array(w*h).fill(3)},null,false)!;
  expect(dry.hasWater).toBe(false);expect(dry.hasOcean).toBe(false);
 });
 it('uses one model for the map and panel, with temperatures recalculated from the coastal elevation',()=>{
  const semantic={width:9,height:6,surfaceClassMask:mask};
  const world=createEnvironmentWorld396(facts,profile,{userData:{genesisSolidSurfaceSourceVISSURF1:semantic,genesisAqua1ClassAtlas:atlas},flipY:false});
  const samples=mapGrid396(world,32,16);const ocean=samples.samples.find(s=>s?.waterKind==='OCEAN')!;
  expect(ocean.elevationMeters).toBe(0);expect(world.sample(ocean.latitude,ocean.longitude)).toEqual(ocean);
  expect(mapPixels396(samples,'elevation').min).toBe(0);
  const coast=world.sample(0,157.5)!;expect(coast.elevationMeters).toBeCloseTo(0,5);
  const c=world.sample(0,157.5,contact('DRY',-.2))!;expect(c.elevationMeters).toBeGreaterThan(0);expect(c.temperatureK).toBeLessThan(coast.temperatureK!);
  const river=world.sample(0,157.5,contact('RIVER',-.2))!;expect(river.region).toBe('Río');expect(river.elevationMeters).toBeNull();
  expect(environmentRows396(ocean).find(r=>r.label==='Profundidad del agua')?.value).toContain('No resuelta');
  const d=surfaceDirection39(coast),mineral=createSurfaceMineralSampler39(semantic)!,before=sampleSurfaceGeology39(profile,...d,mineral(...d));
  world.sample(0,157.5,contact('BASIN',.2));expect(sampleSurfaceGeology39(profile,...d,mineral(...d))).toEqual(before);
 });
});
