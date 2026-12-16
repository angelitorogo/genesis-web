import {describe,it,expect} from 'vitest';
import {buildUrbanReliefHF4R2,urbanReliefHeightHF4R2} from './surface-urban-relief-hf4r2-39';
import {surfaceLightDirection39,surfaceLightDetail39,surfaceLightCatalog39} from './surface-settlement-catalog-39';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[
 {id:'a',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8},
 {id:'b',kind:'LOCAL',latitudeRadians:0,longitudeRadians:.08,sourcePixelX:2,sourcePixelY:1,brightness:200,seedUint32:9}],links:[{from:0,to:1}]};
describe('HF4R2 · original urban geography controls relief',()=>{
 it('clears original anchors, actual road corridor and native lunar settlements, not the antipode',()=>{
  const keep=buildUrbanReliefHF4R2(plan,null,[{direction:[0,1,0],inner:.002,outer:.007}]);
  for(const c of plan.clusters)expect(keep(...surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians))).toBe(0);
  for(let n=0;n<=100;n++)expect(keep(...surfaceLightDirection39(0,.08*n/100))).toBe(0);
  expect(keep(0,1,0)).toBe(0);expect(keep(-1,0,0)).toBe(1);
  expect(keep(...surfaceLightDirection39(.02,.04))).toBe(1);
 });
 it('has a continuous fade in the outskirts and is independent of scale, observer and longitude wrapping',()=>{
  const keep=buildUrbanReliefHF4R2(null,null,[{direction:surfaceLightDirection39(0,Math.PI),inner:.005,outer:.01}]);
  expect(keep(...surfaceLightDirection39(0,-Math.PI))).toBe(0);
  const values=Array.from({length:101},(_,i)=>keep(...surfaceLightDirection39(i*.00015,Math.PI)));
  expect(values[0]).toBe(0);expect(values[100]).toBe(1);
  for(let i=1;i<values.length;i++)expect(values[i]!).toBeGreaterThanOrEqual(values[i-1]!);
  expect(keep(-17,0,0)).toBe(0);
 });
 it('does not flatten unbuilt atlas cells or alter the raster',()=>{
  const atlas:Vida38DayUrbanRaster386a={width:1024,height:512,rgba:new Uint8Array(1024*512*4)};
  atlas.rgba[(256*atlas.width+100)*4]=240;
  const bytes=atlas.rgba.slice(),anchors=surfaceLightCatalog39(plan.bodyStorageKey,atlas);
  const keep=buildUrbanReliefHF4R2({...plan,clusters:[],links:[],lightAnchors39:anchors},atlas);
  expect(anchors.length).toBe(1);
  for(const a of surfaceLightDetail39(anchors[0]!,atlas.width,atlas.height,7))expect(keep(...surfaceLightDirection39(a.latitude,a.longitude))).toBe(1);
  expect(atlas.rgba).toEqual(bytes);
 });
 it('preserves water, untouched mountain relief and signed lunar heights outside the mask',()=>{
  expect(urbanReliefHeightHF4R2(42,0,-1)).toBeCloseTo(29.4,10);
  expect(urbanReliefHeightHF4R2(42,0,.1)).toBe(42);
  expect(urbanReliefHeightHF4R2(-12,1)).toBe(-12);
  expect(urbanReliefHeightHF4R2(42,.5)).toBeCloseTo(35.7,10);
 });
});
