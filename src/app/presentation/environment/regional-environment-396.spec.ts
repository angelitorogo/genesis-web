import {describe,it,expect} from 'vitest';
import {annualExposure396,exposure396,lapseRate396,tide396,sampleEnvironment396,compatibleHabitat396,type EnvironmentFacts396,type RegionalGeography396} from './regional-environment-396';
import {surfaceCoordinate39} from '../surface-scene/surface-coordinates-39';

const earth:EnvironmentFacts396={temperatureK:288,referenceInsolationEarth:1,tiltDegrees:23.44,pressurePa:101325,gravity:9.80665,radiusEarth:1,redistribution01:.65,eccentricity:.0167,spinHours:24,seasonalK:10,diurnalK:8,heatCapacity:1005,waterVapor01:.025,persistentWater:true,liquidCoverage01:.7,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const land:RegionalGeography396={elevationMeters:1000,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:.9,coast01:.8,inlandWater01:0,river01:.5};
const at=(latitude:number,longitude=0)=>surfaceCoordinate39(latitude,longitude)!;
describe('GENESIS 39.6 · regional reconstruction',()=>{
 it('normalizes annual exposure by area, including extreme obliquity',()=>{
  for(const tilt of [0,23.44,45,90,120,180]){
   let mean=0;for(let i=0;i<720;i++)mean+=annualExposure396(Math.asin((i+.5)/360-1)*180/Math.PI,tilt)!/720;
   expect(mean).toBeCloseTo(1,2);
  }
  expect(annualExposure396(90,90)!).toBeGreaterThan(annualExposure396(0,90)!);
  expect(annualExposure396(90,23.44)!).toBeLessThan(annualExposure396(0,23.44)!);
 });
 it('does not equate planetary and stellar synchronization',()=>{
  const locked:EnvironmentFacts396={...earth,rotation:'STAR_LOCKED',fixedStarDirection:[-1,0,0]};
  expect(exposure396(locked,at(0))).toBe(4);expect(exposure396(locked,at(0,180))).toBe(0);
  expect(exposure396({...earth,rotation:'PLANET_LOCKED'},at(0,180))).toEqual(exposure396(earth,at(0)));
  expect(exposure396({...earth,rotation:'LOCK_UNRESOLVED'},at(0))).toBeNull();
 });
 it('uses physical atmosphere for lapse and preserves the global reference',()=>{
  expect(lapseRate396(earth)).toBeGreaterThan(0);
  expect(lapseRate396({...earth,pressurePa:0,pressureBasis:'VACUUM'})).toBe(0);
  expect(lapseRate396({...earth,pressurePa:null,pressureBasis:'UNKNOWN'})).toBeNull();
  const low=sampleEnvironment396(earth,at(0),{...land,elevationMeters:0},0)!;
  const high=sampleEnvironment396(earth,at(0),land,0)!;
  expect(high.temperatureK!).toBeLessThan(low.temperatureK!);expect(high.globalReferenceK).toBe(288);
 });
 it('separates mineral regions and compatible biology, and preserves water',()=>{
  const sterile=sampleEnvironment396(earth,at(0),land,0)!;expect(sterile.biome).toBeNull();expect(sterile.niches).toEqual([]);
  const living:EnvironmentFacts396={...earth,surfaceLife:true,biology:[{habitat:'SURFACE_CANOPY',group:'PLANTS_TREES',nutrition:'PHOTOSYNTHETIC'}]};
  const forest=sampleEnvironment396(living,at(0),land,0)!;
  expect(forest.biomes.length).toBeGreaterThan(0);expect(forest.biomes.reduce((sum,w)=>sum+w.weight,0)).toBeCloseTo(1,10);
  expect(forest.weights.reduce((sum,w)=>sum+w.weight,0)).toBeCloseTo(1,10);
  const water=sampleEnvironment396(living,at(0),{...land,liquid01:1},0)!;expect(water.region).toBe('Océano o mar');expect(water.biome).toBeNull();
  expect(compatibleHabitat396('AQUIFER',forest,living)).toBeNull();
  expect(sampleEnvironment396(living,at(0,180),land,0)).toEqual(sampleEnvironment396(living,at(0,-180),land,0));
 });
 it('deduplicates tide sources; no actual sea level is inferred',()=>{
  const source={id:'moon',massEarth:.0123,distanceKm:384400,fixedDirection:[-1,0,0] as const};
  const f={...earth,tides:[source,source]};const t=tide396(f,at(0));
  expect(t.scale!).toBeGreaterThan(.3);expect(t.scale!).toBeLessThan(.5);
  expect(t).toEqual(tide396({...f,tides:[source]},at(0)));
  expect(tide396(f,at(90)).potential!).toBeCloseTo(-t.potential!/2,10);
  expect(tide396(earth,at(0))).toEqual({scale:null,potential:null});
 });
 it('exposes unknown input and does not invent a local anomaly',()=>{
  const unknown:EnvironmentFacts396={...earth,pressurePa:null,pressureBasis:'UNKNOWN',tiltDegrees:null,redistribution01:null,waterVapor01:null,biology:null};
  const s=sampleEnvironment396(unknown,at(12,33),land,null)!;
  expect(s.temperatureK).toBe(288);expect(s.localTemperatureResolved).toBe(false);expect(s.humidity01).toBeNull();expect(s.irradiationEarth).toBeNull();
  expect(sampleEnvironment396(unknown,{latitude:91,longitude:0},land,null)).toBeNull();
 });
});
