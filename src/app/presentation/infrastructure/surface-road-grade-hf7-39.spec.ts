import {describe,it,expect} from 'vitest';
import {applyRoadGradeHF7,gradeRoadRunHF7,roadGradeFieldHF7} from './surface-road-grade-hf7-39';

describe('39.5-R11-HF7 · engineered terrain under roads',()=>{
 it('retains the endpoints and a continuous regional slope at irregular chainages',()=>{
  const points=[0,.3,1.4,2,5,7,9].map(x=>({x,z:0,y:2+x*.05}));
  const result=gradeRoadRunHF7(points);
  result.forEach((p,i)=>expect(p.y).toBeCloseTo(points[i]!.y,10));
 });
 it('removes short terrain waves before constructing the pavement',()=>{
  const points=Array.from({length:41},(_,i)=>({x:i,z:0,y:i*.02+(i%2?.1:-.1)}));
  const result=gradeRoadRunHF7(points);
  const interior=result.slice(8,-8);
  expect(Math.max(...interior.map(p=>Math.abs(p.y-p.x*.02)))).toBeLessThan(.005);
  expect(result[0]!.y).toBe(points[0]!.y);
  expect(result[40]!.y).toBe(points[40]!.y);
 });
 it('actually cuts a ridge and fills a dip on the same road section',()=>{
  const query=roadGradeFieldHF7([{points:[{x:0,z:0,y:2},{x:10,z:0,y:2.2}],halfWidth:.1,shoulder:.3}],1);
  const centre=query(5,0)!;
  expect(centre.weight).toBe(1);
  expect(applyRoadGradeHF7(2.16,centre.grade,centre.weight,.1)).toBeCloseTo(2.1,10);
  expect(applyRoadGradeHF7(2.04,centre.grade,centre.weight,.1)).toBeCloseTo(2.1,10);
  expect(query(5,.4)).toBeNull();
  expect(query(5,.2)!.weight).toBeCloseTo(.5,10);
 });
 it('resolves a corridor narrower than a terrain triangle, using local support width',()=>{
  const query=roadGradeFieldHF7([{points:[{x:0,z:0,y:2,support:.5},{x:10,z:0,y:2,support:.5}],halfWidth:.01,shoulder:.035}],1);
  expect(query(5,.5)!.weight).toBe(1);
  expect(query(5,1)).toBeNull();
 });
 it('limits excavation, preserves unselected ground, and does not create water below the dry datum',()=>{
  expect(applyRoadGradeHF7(10,0,1,.25)).toBe(9.75);
  expect(applyRoadGradeHF7(10,20,1,.25)).toBe(10.25);
  expect(applyRoadGradeHF7(10,0,0,.25)).toBe(10);
  expect(applyRoadGradeHF7(10,0,1,.25,9.9)).toBe(9.9);
 });
});
