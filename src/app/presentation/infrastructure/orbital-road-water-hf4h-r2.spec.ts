import {describe,it,expect} from 'vitest';
import {orbitalRoadWaterHF4hR2,orbitalWetRoadIntervalsHF4hR2} from './orbital-road-water-hf4h-r2';
import {urbanArcHF5,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';

describe('HF4h-R2: clip only wet intervals on the canonical arc',()=>{
 const a:UrbanDirectionHF5=[1,0,0],b:UrbanDirectionHF5=[0,0,1];
 it('never draws bridges on dry land and preserves all-water crossings',()=>{
  expect(orbitalRoadWaterHF4hR2({width:8,height:4,mask:new Uint8Array(32).fill(5)},false)).toBeNull();
  const water=orbitalRoadWaterHF4hR2({width:8,height:4,mask:new Uint8Array(32).fill(1)},false)!;
  expect(orbitalWetRoadIntervalsHF4hR2(a,b,water)).toEqual([[0,1]]);
  expect(orbitalWetRoadIntervalsHF4hR2(a,a,water)).toEqual([]);
 });
 it('clips disjoint crossings accurately without adding roads or moving endpoints',()=>{
  const water={maxStepRadians:.006,shore:(d:UrbanDirectionHF5)=>{
   const t=Math.atan2(d[2],d[0])/(Math.PI/2);
   return Math.max(Math.min(t-.15,.32-t),Math.min(t-.62,.81-t));
  }};
  const spans=orbitalWetRoadIntervalsHF4hR2(a,b,water);
  expect(spans).toHaveLength(2);
  for(const [i,[lo,hi]] of spans.entries()){
   expect(lo).toBeCloseTo([.15,.62][i]!,4);expect(hi).toBeCloseTo([.32,.81][i]!,4);
   expect(water.shore(urbanArcHF5(a,b,(lo+hi)/2))).toBeGreaterThan(0);
  }
 });
 it('uses the AQUA.1 UV orientation, including flipY and seam',()=>{
  const width=17,height=8,mask=new Uint8Array(width*height).fill(5);
  for(let y=0;y<height/2;y++)for(let x=0;x<width;x++)mask[y*width+x]=1;
  const south=orbitalRoadWaterHF4hR2({width,height,mask},false)!;
  const north=orbitalRoadWaterHF4hR2({width,height,mask},true)!;
  expect(south.shore([0,-1,0])).toBeGreaterThan(0);expect(south.shore([0,1,0])).toBeLessThan(0);
  expect(north.shore([0,1,0])).toBeGreaterThan(0);expect(north.shore([0,-1,0])).toBeLessThan(0);
  expect(south.shore([-1,-1,1e-8])).toBeCloseTo(south.shore([-1,-1,-1e-8]),6);
 });
});
