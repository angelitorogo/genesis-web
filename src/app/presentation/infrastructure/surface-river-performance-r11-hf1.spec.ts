import {describe,it,expect} from 'vitest';
import {bridgeRowsHF1,indexRoadVerticesHF1,roadNightKeyHF1,RIVER_REFINEMENT_BUDGET_HF1,RIVER_REFINEMENT_PASSES_HF1} from './surface-river-performance-r11-hf1';
import {refineRiverTriangles395} from './surface-river-section-39-5-r4';

describe('GENESIS 39.5-R11-HF1 · rendimiento superficial',()=>{
 it('keeps the R10 refinement budget and never repeats an undirected rejected edge per pass',()=>{
  expect(RIVER_REFINEMENT_BUDGET_HF1).toBe(16000);expect(RIVER_REFINEMENT_PASSES_HF1).toBe(3);
  let probes=0;
  const result=refineRiverTriangles395([0,1,2,2,1,3],()=>{probes++;return false;},()=>{throw new Error('unexpected split');},16000,3);
  expect(probes).toBe(5);expect(result.indices).toEqual([0,1,2,2,1,3]);expect(result.added).toBe(0);
 });
 it('allocates the limited refinement budget to critical edges first',()=>{
  const selected:number[][]=[];
  const result=refineRiverTriangles395([0,1,2,2,1,3],()=>true,(a,b)=>{selected.push([a,b]);return 4;},1,1,(a,b)=>a===3||b===3);
  expect(result.added).toBe(1);expect(selected[0]).toContain(3);
 });
 it('preserves narrow crossings and their adjacent dry approaches while skipping distant streets',()=>{
  const steps=48*40;
  let full=0,optimized=0;
  for(let centre=1;centre<steps;centre+=13){
   const at=(i:number)=>{const d=Math.abs(i-centre);return {i,wet:d<1,valley:d<=3,clearance:d-3};};
   const original=Array.from({length:steps+1},(_,i)=>at(i));
   const sampled=bridgeRowsHF1(steps,at,(a,b)=>b-a);
   const kept=sampled.rows.filter((r):r is NonNullable<typeof r>=>r!==null);
   const expected=original.filter(r=>r.valley).map(r=>r.i);
   expect(kept.filter(r=>r.valley).map(r=>r.i)).toEqual(expected);
   const first=expected[0]!,last=expected[expected.length-1]!;
   if(first>0)expect(kept.some(r=>r.i===first-1)).toBe(true);
   if(last<steps)expect(kept.some(r=>r.i===last+1)).toBe(true);
   full+=steps+1;optimized+=sampled.probes;
  }
  expect(optimized).toBeLessThan(full*.2);
 });
 it('does not infer dry terrain from missing clearance or inaccessible contacts',()=>{
  const original=Array.from({length:97},(_,i)=>i===17?null:{i,wet:i===55,valley:i===55});
  const result=bridgeRowsHF1(96,i=>original[i]!, (a,b)=>b-a);
  expect(result.rows).toEqual(original);expect(result.probes).toBe(97);
 });
 it('indexes identical GPU vertices without mixing emissive and nonemissive bridge faces',()=>{
  const positions=[0,0,0,1,0,0,0,1,0,0,1,0,1,0,0,1,1,0,0,0,0,1,0,0,0,1,0];
  const emission=[1,1,1,1,1,1,0,0,0],indexed=indexRoadVerticesHF1(positions,emission);
  expect(indexed.positions.length/3).toBe(7);
  expect(indexed.indices.flatMap(i=>indexed.positions.slice(i*3,i*3+3))).toEqual(positions);
  expect(indexed.indices.map(i=>indexed.enabled[i])).toEqual(emission);
 });
 it('invalidates road exposure on stellar movement, eclipse or reference matrix change',()=>{
  const m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],star={x:1,y:0,z:0,weight01:1,transmission01:1};
  const before=roadNightKeyHF1(m,[star]);expect(roadNightKeyHF1([...m],[{...star}])).toBe(before);
  expect(roadNightKeyHF1(m,[{...star,directTransmissionHF14:.2}])).not.toBe(before);
  expect(roadNightKeyHF1(m,[{...star,x:.9}])).not.toBe(before);
  expect(roadNightKeyHF1(m,[{...star,physicallyResolved:false}])).not.toBe(before);
  expect(roadNightKeyHF1(m.map((x,i)=>i===0?0:x),[star])).not.toBe(before);
 });
});
