import {describe,it,expect} from 'vitest';
import {buildRiverNetwork395,riverAlbedo395,riverClimateEligible395,riverDirectionChannel395,type RiverClimate395} from './surface-rivers-39-5';
import {orbitalRoadRiverWater395,orbitalWetRoadIntervalsHF4hR2} from './orbital-road-water-hf4h-r2';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
import {buildSystemScenePlanetSurfaceTextureV1} from '../system/system-scene-planet-surface-texture';
import {buildSystemScenePlanetSurfacePresentationV1} from '../system/system-scene-planet-surface-presentation';
import {buildSystemScenePlanetTextureV1} from '../system/system-scene-planet-texture';
const climate:RiverClimate395={surfaceLiquidWaterCoverageFraction01:.25,hasPersistentSurfaceLiquidWater:true,meanSurfaceTemperatureKelvin:285,retainedSurfacePressurePascal:100000,waterVaporFraction01:.12};
const fixture=()=>{
 const span=64,width=span+1,height=32,mask=new Uint8Array(width*height).fill(5),elevation=new Float32Array(span*height);
 for(let y=0;y<height;y++)for(let x=0;x<span;x++){
  if(y<4||y>28)mask[y*width+x]=1;
  elevation[y*span+x]=Math.min(y-3,29-y)/12*.58+.32+.04*Math.cos(x/span*Math.PI*2);
 }
 for(let y=0;y<height;y++)mask[y*width+span]=mask[y*width]!;
 return {width,height,surfaceClassMask:mask,elevation};
};
const direction=(u:number,v:number):UrbanDirectionHF5=>{const a=u*2*Math.PI,b=(v-.5)*Math.PI;return [-Math.cos(b)*Math.cos(a),Math.sin(b),Math.cos(b)*Math.sin(a)];};
describe('GENESIS 39.5 — canonical drainage and river crossings',()=>{
 it('drains to existing seas/lakes, with no loops, stable basin IDs and downstream runoff',()=>{
  const a=fixture(),before=a.surfaceClassMask.slice(),r=buildRiverNetwork395(a,climate)!;
  expect(r.reaches.length).toBeGreaterThan(0);expect(buildRiverNetwork395(a,climate)!.reaches).toEqual(r.reaches);
  const bySource=new Map(r.reaches.map(s=>[s.from,s]));
  let mouths=0;
  for(const s of r.reaches){
   expect(r.filled[s.from]).toBeGreaterThan(r.filled[s.to]!);
   expect(r.runoff[s.to]).toBeGreaterThanOrEqual(s.runoff);
   expect(r.channel((s.from%r.span)/r.span,(Math.floor(s.from/r.span)+.5)/r.height)).toBeGreaterThan(0);
   let end=s.from,steps=0;while(r.downstream[end]!>=0&&steps<r.downstream.length){end=r.downstream[end]!;steps++;}
   expect(steps).toBeLessThan(r.downstream.length);expect(a.surfaceClassMask[Math.floor(end/r.span)*a.width+end%r.span]).toBe(1);
   if(a.surfaceClassMask[Math.floor(s.to/r.span)*a.width+s.to%r.span]===1)mouths++;
   else expect(bySource.get(s.to)?.basin).toBe(s.basin);
  }
  expect(mouths).toBeGreaterThan(0);expect(a.surfaceClassMask).toEqual(before);
 },15000);
 it('does not infer active liquid rivers on dry, frozen, airless or explicitly transient worlds',()=>{
  const a=fixture();
  for(const variant of [{surfaceLiquidWaterCoverageFraction01:0},{surfaceLiquidWaterCoverageFraction01:1},{meanSurfaceTemperatureKelvin:180},{retainedSurfacePressurePascal:0},{hasPersistentSurfaceLiquidWater:false}]){
   const c={...climate,...variant};expect(riverClimateEligible395(c)).toBe(false);expect(buildRiverNetwork395(a,c)).toBeNull();
  }
  expect(buildRiverNetwork395({...a,surfaceClassMask:new Uint8Array(a.width*a.height).fill(3)},climate)).toBeNull();
 });
 it('colors only the display atlas, protects existing liquid texels and preserves the seam',()=>{
  const a=fixture(),r=buildRiverNetwork395(a,climate)!,rgba=new Uint8Array(a.width*a.height*4).fill(120),before=rgba.slice();
  const result=riverAlbedo395(rgba,a.width,a.height,r,(u,v)=>a.surfaceClassMask[Math.floor(v*a.height)*a.width+Math.round(u*(a.width-1))]===1);
  expect(result).not.toEqual(before);expect(rgba).toEqual(before);
  for(let y=0;y<a.height;y++){
   const i=y*a.width*4;expect(result.slice(i,i+4)).toEqual(result.slice(i+(a.width-1)*4,i+a.width*4));
   if(y<4)expect(result.slice(i,i+a.width*4)).toEqual(before.slice(i,i+a.width*4));
  }
  expect(r.channel(-.0001,.55)).toBeCloseTo(r.channel(.9999,.55),7);
 });
 it('detects an actual river on a road arc, without modifying its endpoints or old basin sampler',()=>{
  const a=fixture(),r=buildRiverNetwork395(a,climate)!;
  const reach=r.reaches.find(s=>Math.floor(s.from/r.span)>8&&Math.floor(s.from/r.span)<23&&Math.floor(s.to/r.span)!==Math.floor(s.from/r.span))!;
  const u=(reach.from%r.span)/r.span,v=(Math.floor(reach.from/r.span)+.5)/r.height;
  const p=direction(u-.5/r.span,v),q=direction(u+.5/r.span,v);
  const old={maxStepRadians:.008,shore:()=>-1},water=orbitalRoadRiverWater395(old,r,false)!;
  expect(water.maxStepRadians).toBe(old.maxStepRadians);
  expect(riverDirectionChannel395(r,...direction(u,v),false)).toBeGreaterThan(0);
  expect(riverDirectionChannel395(r,...direction(u,1-v),true)).toBeGreaterThan(0);
  const spans=orbitalWetRoadIntervalsHF4hR2(p,q,water);
  expect(spans.length).toBeGreaterThan(0);expect(spans.some(([lo,hi])=>lo<=.5&&hi>=.5)).toBe(true);
  expect(orbitalRoadRiverWater395(old,null,false)).toBe(old);
 });
 it('derives drainage from the production semantic elevation without mutating geography',()=>{
  const id={systemIdentity:'39.5-test',planetId:'p1'};
  const baseTexture=buildSystemScenePlanetTextureV1({...id,surfaceStyle:'rocky',baseColorHex:'#8F7964'});
  const surface=buildSystemScenePlanetSurfacePresentationV1({...climate,waterInventoryIndex01:.68,surfaceIceCoverageFraction01:.06,retainedAtmosphericWaterVaporMoleFraction01:.015,climateStabilityIndex01:.75,geologicalActivityIndex01:.62,volcanismIndex01:.25,surfaceWaterRegime:'OCEANS',volcanismRegime:'MODERATE'});
  const source=buildSystemScenePlanetSurfaceTextureV1({...id,baseTexture,surface}),mask=source.surfaceClassMask!.slice();
  const r=buildRiverNetwork395({width:source.width,height:source.height,surfaceClassMask:source.surfaceClassMask!,elevation:source.drainageElevation395!},surface);
  expect(r?.reaches.length).toBeGreaterThan(0);expect(source.surfaceClassMask).toEqual(mask);
  expect(source.measuredLiquidCoverageFraction01).toBeCloseTo(.25,3);
 },15000);
});
