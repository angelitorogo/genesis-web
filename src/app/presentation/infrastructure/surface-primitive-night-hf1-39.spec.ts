import {describe,it,expect} from 'vitest';
import {primitiveVillageNightGainHF1,PRIM_HF1_POINT_SIZE} from './surface-primitive-night-hf1-39';
describe('PRIM.1-HF1 village night optical LOD',()=>{
 it('is invisible in daylight at every distance',()=>{
  for(const d of [0,24,50,120,100000])for(const f of [true,false])expect(primitiveVillageNightGainHF1(0,d,f)).toBe(0);
 });
 it('fades from real fire geometry to a bounded distant signature',()=>{
  expect(primitiveVillageNightGainHF1(1,24,true)).toBe(0);
  expect(primitiveVillageNightGainHF1(1,72,true)).toBeCloseTo(.5);
  expect(primitiveVillageNightGainHF1(1,120,true)).toBe(1);
  expect(primitiveVillageNightGainHF1(.5,1000,true)).toBe(.5);
  expect(primitiveVillageNightGainHF1(1,1000,false)).toBeCloseTo(.55);
  expect(PRIM_HF1_POINT_SIZE).toBe(22);
 });
 it('rejects invalid input and bounds gain',()=>{
  expect(primitiveVillageNightGainHF1(NaN,100,true)).toBe(0);
  expect(primitiveVillageNightGainHF1(1,Infinity,true)).toBe(0);
  expect(primitiveVillageNightGainHF1(2,1000,true)).toBe(1);
 });
});
