import {describe,it,expect} from 'vitest';
import {hostProjectedReflectionHF5R5} from './host-projected-reflection-hf5r5';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hf11r5Reflection} from './colsurf-n2-hf11r5-optics';
import {hostTerrainGainsHF5} from './host-night-fill-hf5';
const palette=hf11r4LinearHex('#ae4738');
const front={direction:{x:0,y:0,z:1},gain:1,colorHex:'#ffffff'};
const down={...front,direction:{x:0,y:-1,z:0}};
const p=(h:number)=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
const disk=(e:number,r=.02)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const evaluate=(e:number,lights=[front],h=0,visual=.5)=>hostProjectedReflectionHF5R5(disk(e),visual,lights,.25,palette,p(h),[],[]);
describe('GENESIS 40.1-HF5R5 · exposición de la fase proyectada',()=>{
  it('recupera el limbo iluminado ampliado sin cambiar la irradiancia científica',()=>{
    const d=disk(-.03),ref=hf11r5Reflection(d.angularRadius,-.03,{x:0,y:-d.direction.y,z:-d.direction.z},.25,palette,[front]);
    const visual=evaluate(-.03);
    expect(ref.physical01).toBe(0);expect(visual.visual01).toBeGreaterThan(0);
    expect(visual.visual01).toBeLessThanOrEqual(.16);
    expect(hostTerrainGainsHF5({...ref,visual01:visual.visual01,horizon01:visual.projected01},1,1,true).hemisphere).toBeGreaterThan(0);
    expect(hostTerrainGainsHF5({...ref,visual01:visual.visual01,horizon01:visual.projected01},1).hemisphere).toBe(0);
  });
  it('no ilumina cuando solo queda visible la mitad oscura ni tras el último contacto',()=>{
    expect(evaluate(0,[down]).visual01).toBe(0);
    expect(evaluate(0,[front]).visual01).toBeGreaterThan(0);
    expect(evaluate(-.5).visual01).toBe(0);expect(evaluate(-.51).visual01).toBe(0);
    expect(evaluate(-.499).visual01).toBeLessThan(.005);
    expect(evaluate(0,[front],.51).visual01).toBe(0);
  });
  it('conserva el disco completamente expuesto, eclipse total y ausencia de fuentes',()=>{
    const d=disk(.6),ref=hf11r5Reflection(.02,.6,{x:0,y:-d.direction.y,z:-d.direction.z},.25,palette,[front]);
    expect(evaluate(.6).visual01).toBeCloseTo(ref.visual01,12);
    expect(evaluate(0,[{...front,gain:0}]).visual01).toBe(0);
    const blocker={...d,id:'foreground',distance:1,angularRadius:.03};
    expect(hostProjectedReflectionHF5R5(d,.5,[front],.25,palette,p(0),[blocker],[]).visual01).toBe(0);
    expect(hostProjectedReflectionHF5R5(d,.5,[front],.25,palette,p(0),[],[{...blocker,angularRadius:.6}]).visual01).toBe(0);
  });
  it('no produce luz desde una esfera óptica completamente oscura aunque exista fase física residual',()=>{
    const d=disk(.6),s={...front,direction:d.direction};
    expect(hostProjectedReflectionHF5R5(d,.5,[s],.25,palette,p(0),[],[]).visual01).toBe(0);
  });
  it('es determinista, acotado y conserva la cromática de la fuente expuesta',()=>{
    const a=Array.from({length:101},(_,i)=>-.51+i*.0102),f=a.map(e=>evaluate(e));
    expect([...a].reverse().map(e=>evaluate(e)).reverse()).toEqual(f);
    expect(f.every(x=>Number.isFinite(x.visual01)&&x.visual01>=0&&x.visual01<=.16)).toBe(true);
    const m=evaluate(0,[{...down,colorHex:'#ff0000'},{...front,colorHex:'#0000ff'}]);
    expect(m.lightFactors[0]).toBe(0);expect(m.color.b).toBeGreaterThan(m.color.r);
  });
});
