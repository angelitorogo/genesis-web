import {describe,it,expect} from 'vitest';
import {hostVisibleFractionHF5R2,hostLocalReflectionHF5R2} from './host-reflection-continuity-hf5r2';
import {hf11r5Reflection} from './colsurf-n2-hf11r5-optics';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hostTerrainGainsHF5} from './host-night-fill-hf5';
const z={x:0,y:0,z:1},red=hf11r4LinearHex('#ae4738');
const disc=(e:number,r=.02)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const horizon=(h:number)=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
const light={direction:z,gain:1,colorHex:'#ffffff'};
const evaluate=(e:number,h=0,lights=[light])=>hostLocalReflectionHF5R2(.02,e,z,.25,red,lights,hostVisibleFractionHF5R2(disc(e),[],horizon(h)));
describe('GENESIS 40.1-HF5R2 · continuidad de planetshine',()=>{
  it('conserva exactamente la ganancia con disco completo y la limita en contacto',()=>{
    expect(evaluate(.4)).toEqual(hf11r5Reflection(.02,.4,z,.25,red,[light]));
    let last=0;
    for(let i=0;i<=200;i++){
      const r=evaluate(-.02+.04*i/200);
      expect(r.visual01).toBeGreaterThanOrEqual(last-1e-10);expect(r.visual01).toBeLessThanOrEqual(.16);last=r.visual01;
    }
    expect(evaluate(-.02).visual01).toBe(0);expect(evaluate(-.019).visual01).toBeGreaterThan(0);
  });
  it('utiliza el relieve real incluso bajo el plano tangente y no duplica la atenuación',()=>{
    expect(evaluate(-.03).visual01).toBe(0);
    const partial=evaluate(-.03,-.03);
    expect(partial.horizon01).toBeCloseTo(.5,2);expect(partial.physical01).toBeGreaterThan(0);
    expect(hostTerrainGainsHF5(partial,1).hemisphere).toBeGreaterThan(0);
    expect(evaluate(-.03,.01).visual01).toBe(0);
    expect(evaluate(0,.01).visual01).toBeLessThan(evaluate(0).visual01);
  });
  it('no genera luz con eclipse, fase nueva, albedo nulo o disco oculto',()=>{
    expect(evaluate(0,0,[{...light,gain:0}]).visual01).toBe(0);
    expect(evaluate(0,0,[{...light,direction:{x:0,y:0,z:-1}}]).visual01).toBe(0);
    expect(hostLocalReflectionHF5R2(.02,0,z,0,red,[light],.5).visual01).toBe(0);
    const host=disc(0),foreground={...host,id:'moon',distance:1,angularRadius:.03};
    expect(hostVisibleFractionHF5R2(host,[foreground],horizon(0))).toBe(0);
    expect(hostVisibleFractionHF5R2(host,[{...foreground,distance:30}],horizon(0))).toBeCloseTo(.5,2);
  });
  it('mantiene cromática, límites y oscuridad sin fuentes',()=>{
    const r=evaluate(-.01);expect(r.color.r).toBeGreaterThan(r.color.g);
    expect(hostTerrainGainsHF5(r,0)).toEqual({directional:0,hemisphere:0});
    expect(hostTerrainGainsHF5(r,1).hemisphere).toBeLessThanOrEqual(.0616);
    expect(hostVisibleFractionHF5R2(disc(-.1),[])).toBe(0);
  });
});
