import {describe,it,expect} from 'vitest';
import {hostLitFractionsHF5R4,hostLitReflectionHF5R4} from './host-lit-horizon-hf5r4';
import {hostHorizonSyncHF5R3} from './host-horizon-sync-hf5r3';
import {hostLocalReflectionHF5R2} from './host-reflection-continuity-hf5r2';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hostTerrainGainsHF5} from './host-night-fill-hf5';
const down={direction:{x:0,y:-1,z:0},gain:1,colorHex:'#ffffff'};
const up={...down,direction:{x:0,y:1,z:0}};
const frontal={...down,direction:{x:0,y:0,z:1}};
const palette=hf11r4LinearHex('#ae4738');
const disk=(e:number,r=.02)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=(h:number)=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
const evaluate=(e:number,lights=[down],optical=.5,horizon=0)=>{
  const d=disk(e),p=profile(horizon),visible=hostHorizonSyncHF5R3(d,optical,[],p,false).effective01;
  const base=hostLocalReflectionHF5R2(d.angularRadius,e,{x:0,y:-Math.sin(e),z:Math.cos(e)},.25,palette,lights,visible);
  return {base,...hostLitReflectionHF5R4(base,d,optical,lights,.25,palette,p,false,[])};
};
describe('GENESIS 40.1-HF5R4 · intersección de fase y horizonte',()=>{
  it('no ilumina cuando el semidisco expuesto está oscuro y toda la fase iluminada queda debajo',()=>{
    const result=evaluate(0);
    expect(result.base.phase01).toBeGreaterThan(0);
    expect(result.base.horizon01).toBeCloseTo(.5,3);
    expect(result.base.visual01).toBeGreaterThan(0);
    expect(result.reflection.visual01).toBe(0);
    expect(result.reflection.physical01).toBe(0);
    expect(hostTerrainGainsHF5(result.reflection,1)).toEqual({directional:0,hemisphere:0});
  });
  it('distingue la parte iluminada superior, inferior y la fase frontal con la misma silueta',()=>{
    for(const radius of [.001,.02,.2,.6]){
      const f=hostLitFractionsHF5R4(disk(0,radius),[down,up,frontal],profile(0));
      expect(f[0]).toBe(0);expect(f[1]).toBeGreaterThan(.98);expect(f[2]).toBeCloseTo(.5,2);
    }
  });
  it('no aumenta la intensidad anterior y mantiene el disco completamente expuesto',()=>{
    for(const lights of [[down],[up],[frontal],[down,up,frontal]]){
      for(let i=0;i<=80;i++){
        const e=-.03+.00075*i,r=evaluate(e,lights);
        expect(r.reflection.visual01).toBeLessThanOrEqual(r.base.visual01);
        expect(r.reflection.visual01).toBeGreaterThanOrEqual(0);
        if(r.base.horizon01===1)expect(r.reflection).toEqual(r.base);
      }
    }
  });
  it('aplica la visibilidad de la fase por estrella, conserva colores y no crea luz óptica',()=>{
    const red={...down,colorHex:'#ff0000'},blue={...up,colorHex:'#0000ff'};
    const result=evaluate(0,[red,blue]);
    expect(result.lightFactors[0]).toBe(0);expect(result.lightFactors[1]).toBeGreaterThan(.99);
    expect(result.reflection.color.r).toBe(0);expect(result.reflection.color.b).toBeGreaterThan(0);
    expect(evaluate(-.03,[frontal]).reflection.visual01).toBe(0);
    expect(evaluate(0,[{...frontal,gain:0}]).reflection.visual01).toBe(0);
  });
  it('respeta la misma silueta, las depresiones y el avance y retroceso sin memoria',()=>{
    const d=disk(0,.2);
    expect(hostLitFractionsHF5R4(d,[down],profile(-.1))[0]).toBeGreaterThan(0);
    expect(hostLitFractionsHF5R4(d,[down],profile(-.1),true)[0]).toBe(0);
    expect(hostLitFractionsHF5R4(d,[up],profile(.21))[0]).toBe(0);
    const es=Array.from({length:61},(_,i)=>-.03+i*.001);
    const forward=es.map(e=>evaluate(e).reflection.visual01);
    expect([...es].reverse().map(e=>evaluate(e).reflection.visual01).reverse()).toEqual(forward);
    expect(forward[30]).toBe(0);expect(forward.at(-1)).toBeGreaterThan(0);
    const blocker={...d,id:'foreground',distance:1,angularRadius:.25};
    expect(hostLitFractionsHF5R4(d,[up],profile(0),false,[blocker])[0]).toBe(0);
  });
});
