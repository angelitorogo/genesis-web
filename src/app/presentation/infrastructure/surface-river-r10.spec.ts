import {describe,it,expect} from 'vitest';
import {riverDepth395,riverSection395,riverMouthR10,retainedReliefR10} from './surface-river-section-39-5-r4';
describe('GENESIS 39.5-R10',()=>{
 it('reduces nominal incision 70 percent, including shallow tributaries',()=>{
  for(const w of [.025,.055,.16]){const old=Math.max(.004*.012,Math.min(.004*.36,w*.02*.085));
   expect(riverDepth395(w,.02,.004)).toBeCloseTo(old*.30,12);}
  expect(retainedReliefR10(0)).toBeCloseTo(.70);expect(retainedReliefR10(.5)).toBeCloseTo(.85);expect(retainedReliefR10(1)).toBe(1);
 });
 it('keeps a shallow wet centre and a dry bank without changing the water datum',()=>{
  const d=riverDepth395(.055,.02,.004),a=riverSection395(1.001,1,0,d,1,false);
  expect(a.water).toBe(1);expect(a.ground).toBeLessThan(1);expect(a.wet).toBe(true);
  expect(riverSection395(1.001,1,2.2,d,1,false).ground).toBe(1.001);
 });
 it('widens only actual terminal reaches and joins the receiving datum',()=>{
  expect(riverMouthR10(false,0,0,1)).toEqual({widthGain:1,gradeKeep:1});
  expect(riverMouthR10(true,-1,-1,1)).toEqual({widthGain:1,gradeKeep:1});
  const m=riverMouthR10(true,0,0,1);expect(m.widthGain).toBeCloseTo(1.18);expect(m.gradeKeep).toBe(0);
 });
});
