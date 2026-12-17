import {describe,it,expect} from 'vitest';
import {ENVIRONMENT_MAP_WIDTH_396,ENVIRONMENT_MAP_HEIGHT_396,environmentRows396,indexLabel396,temperatureLabel396,mapGrid396,mapGridAsync396,mapPixels396} from './environment-map-396';
import {sampleEnvironment396,type EnvironmentFacts396,type RegionalGeography396,type RegionalSample396} from './regional-environment-396';

const facts:EnvironmentFacts396={temperatureK:280,referenceInsolationEarth:.8,tiltDegrees:20,pressurePa:90000,gravity:8,radiusEarth:.9,redistribution01:.6,eccentricity:0,spinHours:22,seasonalK:6,diurnalK:10,heatCapacity:1000,waterVapor01:.03,persistentWater:true,liquidCoverage01:.5,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:null,subsurfacePotential:null,pressureBasis:'MODELED'};
const geography:RegionalGeography396={elevationMeters:1000,slope01:.1,crater01:0,volcanic01:0,liquid01:0,ice01:0,desert01:0,vegetation01:0,coast01:.8,inlandWater01:0,river01:.5};
const sample:RegionalSample396={...sampleEnvironment396(facts,{latitude:0,longitude:0},geography,0)!,temperatureK:253.15,minimumK:243.15,maximumK:273.15,localTemperatureResolved:true,humidity01:.675,aridity01:.325,continentality01:.25,coast01:.5,river01:.1,waterInfluence01:.8,geothermal01:0};
const grid={width:1,height:1,samples:[sample]};
const row=(label:string)=>environmentRows396(sample).find(r=>r.label===label)?.value;

describe('GENESIS 39.6-HF1 · units and high-resolution maps',()=>{
 it('converts absolute temperatures to Celsius and leaves temperature differences unchanged',()=>{
  expect(temperatureLabel396(273.15)).toBe('0 °C');
  expect(temperatureLabel396(253.15)).toBe('-20 °C');
  expect(temperatureLabel396(300)).toBe('26,9 °C');
  expect(row('Temperatura media regional estimada')).toBe('-20 °C');
  expect(row('Rango térmico aproximado')).toBe('-30 °C — 0 °C');
  const thermal=mapPixels396(grid,'temperature');
  expect(thermal.min).toBeCloseTo(-20,10);expect(thermal.minLabel).toBe('-20 °C');
  expect(mapPixels396(grid,'variability').maxLabel).toBe('30 °C');
  expect(sample.temperatureK).toBe(253.15);
 });
 it('shows all normalized environmental indices as percentages and physical quantities in their own units',()=>{
  expect(indexLabel396(.675)).toBe('67,5 %');
  expect(row('Humedad potencial (no relativa)')).toBe('67,5 %');
  expect(row('Aridez')).toBe('32,5 %');expect(row('Continentalidad (índice)')).toBe('25 %');
  expect(row('Influencia costera (índice)')).toBe('50 %');expect(row('Influencia hídrica')).toBe('80 %');
  expect(row('Influencia fluvial')).toBe('10 %');expect(row('Influencia geotérmica potencial')).toBe('0 %');
  expect(row('Elevación geográfica (reconstrucción)')).toBe('1000 m');
  const moisture=mapPixels396(grid,'humidity');expect(moisture.minLabel).toBe('0 %');expect(moisture.maxLabel).toBe('100 %');
  expect(mapPixels396(grid,'aridity').max).toBe(100);
  expect(sample.humidity01).toBe(.675);
 });
 it('does not convert missing values into apparent zero temperatures or indices',()=>{
  expect(temperatureLabel396(null)).toBe('No resuelto');expect(indexLabel396(null)).toBe('No resuelto');
  expect(indexLabel396(Number.NaN)).toBe('No resuelto');
  const missing={...grid,samples:[{...sample,localTemperatureResolved:false,humidity01:null}]};
  expect(mapPixels396(missing,'temperature').available).toBe(false);expect(mapPixels396(missing,'humidity').available).toBe(false);
 });
 it('samples 32768 distinct geographic cell centers at the default resolution',()=>{
  const positions=new Set<string>();
  const world={sample:(lat:number,lon:number)=>{positions.add(`${lat}/${lon}`);return sample;}};
  const result=mapGrid396(world);
  expect([ENVIRONMENT_MAP_WIDTH_396,ENVIRONMENT_MAP_HEIGHT_396]).toEqual([256,128]);
  expect(positions.size).toBe(32768);expect(result.samples.length).toBe(32768);
  expect(mapPixels396(result,'temperature').rgba.length).toBe(32768*4);
 });
 it('builds the same grid in asynchronous batches and discards cancelled work',async()=>{
  const world={sample:(latitude:number,longitude:number)=>({...sample,latitude,longitude})};
  expect(await mapGridAsync396(world,()=>false,12,6)).toEqual(mapGrid396(world,12,6));
  let calls=0;
  const interrupt={sample:()=>{calls++;return sample;}};
  expect(await mapGridAsync396(interrupt,()=>calls>=9,12,6)).toBeNull();expect(calls).toBe(9);
 });
});
