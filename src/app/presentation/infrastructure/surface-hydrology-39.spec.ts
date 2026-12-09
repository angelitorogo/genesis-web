import {describe,expect,it} from 'vitest';
import {surfaceHydrologyAt39,surfaceHydrologySummary39,surfaceWaterExposure39} from './surface-hydrology-39';
const span=64,width=65,height=32;
const atlas=(kind:(x:number,y:number)=>number,compact=false)=>({width,height,mask:Uint8Array.from({length:(compact?span:width)*height},(_,i)=>kind(i%(compact?span:width)%span,Math.floor(i/(compact?span:width))))});
const at=(a:ReturnType<typeof atlas>,x:number,y:number)=>surfaceHydrologyAt39(a,x/span,(y+.5)/height);
describe('GENESIS 39.3 atlas hydrology',()=>{
 it('classifies the same wrapped lake on both sides of the duplicate meridian',()=>{
  const kind=(x:number,y:number)=>(x===0||x===63)&&y===16?1:3;
  const a=atlas(kind),b=atlas(kind,true);
  expect(at(a,0,16).kind).toBe('INLAND_WATER');expect(at(a,0,16)).toEqual(at(a,63,16));expect(at(a,0,16)).toEqual(at(b,0,16));
  expect(surfaceHydrologyAt39(a,1,(16.5)/height)).toEqual(at(a,0,16));
  expect(at(a,1,16).kind).toBe('COAST');expect(surfaceWaterExposure39(at(a,1,16))).toBe(.42);
 });
 it('keeps ice and land solid, distinguishing an ice coast',()=>{
  const a=atlas((x,y)=>x<20?1:y<5?2:3);
  expect(at(a,10,16).kind).toBe('OPEN_WATER');expect(at(a,20,2).kind).toBe('ICE_COAST');expect(at(a,40,2).kind).toBe('ICE');expect(at(a,40,16).kind).toBe('LAND');
  expect(surfaceWaterExposure39(at(a,10,16))).toBe(1);
 });
 it('uses spherical area, does not merge diagonal lakes and does not wrap latitude',()=>{
  const a=atlas((x,y)=>x===20&&(y===0||y===31)||x===30&&y===16||x===31&&y===17?1:3);
  expect(at(a,20,0).waterAreaFraction01!).toBeLessThan(at(a,30,16).waterAreaFraction01!);
  const expected=(Math.cos(Math.PI*16/height)-Math.cos(Math.PI*17/height))/(2*span);
  expect(at(a,30,16).waterAreaFraction01).toBeCloseTo(expected,14);
  expect(at(a,20,0).waterAreaFraction01).toBeCloseTo((1-Math.cos(Math.PI/height))/(2*span),14);
  expect(at(atlas(()=>1),0,0).waterAreaFraction01).toBeCloseTo(1,12);
 });
 it('does not convert inferred subsurface oceans into exposed liquid',()=>{
  const m=surfaceHydrologySummary39({liquidCoverage01:0,iceCoverage01:.9,subsurfaceRegime:'ICE_AND_SUBSURFACE_OCEAN',subsurfacePotential01:.9});
  expect(m.liquid).toBe(0);expect(m.surface).toBe('Sin agua líquida superficial');expect(m.internal).toContain('inferido');
  expect(surfaceHydrologySummary39({liquidCoverage01:.2,persistent:false}).surface).toContain('transitoria');
  expect(surfaceHydrologySummary39({liquidCoverage01:.2,persistent:true}).surface).toContain('persistente');
  expect(surfaceHydrologySummary39({subsurfacePotential01:.7}).internal).toContain('no confirmado');
  expect(surfaceHydrologySummary39({}).internal).toContain('No caracterizada');
  expect(surfaceHydrologySummary39({liquidCoverage01:NaN,iceCoverage01:2}).liquid).toBeNull();
  expect(surfaceHydrologyAt39({width,height,mask:new Uint8Array(1)},0,0).kind).toBe('UNKNOWN');
 });
});
