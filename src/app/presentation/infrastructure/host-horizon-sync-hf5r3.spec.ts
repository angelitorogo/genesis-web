import {describe,it,expect} from 'vitest';
import {hostHorizonSyncHF5R3} from './host-horizon-sync-hf5r3';
import {hostLocalReflectionHF5R2} from './host-reflection-continuity-hf5r2';
import {hf11r5Reflection} from './colsurf-n2-hf11r5-optics';
import {hf11r4LinearHex} from './colsurf-n2-hf11r4-optics';
import {hostTerrainGainsHF5} from './host-night-fill-hf5';
const z={x:0,y:0,z:1},color=hf11r4LinearHex('#ae4738');
const star={direction:z,gain:1,colorHex:'#ffffff'};
const disk=(e:number,r=.02)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=(h:number)=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
describe('GENESIS 40.1-HF5R3 · horizonte compartido del planetshine',()=>{
  it('elimina la reflexión en el contacto de la proyección sólida, sin inventar potencia por magnificación',()=>{
    const hidden=hostHorizonSyncHF5R3(disk(-.012),.01,[],profile(0),false);
    expect(hidden.physical01).toBeGreaterThan(0);expect(hidden.projected01).toBe(0);expect(hidden.effective01).toBe(0);
    const enlarged=hostHorizonSyncHF5R3(disk(-.03),.2,[],profile(0),false);
    expect(enlarged.projected01).toBeGreaterThan(0);expect(enlarged.physical01).toBe(0);expect(enlarged.effective01).toBe(0);
  });
  it('conserva los valores completos y no multiplica dos veces la cobertura parcial',()=>{
    const full=hostHorizonSyncHF5R3(disk(.4),.2,[],profile(0),false);
    expect(full).toEqual({physical01:1,projected01:1,effective01:1});
    expect(hostLocalReflectionHF5R2(.02,.4,z,.25,color,[star],full.effective01)).toEqual(hf11r5Reflection(.02,.4,z,.25,color,[star]));
    const part=hostHorizonSyncHF5R3(disk(0),.2,[],profile(0),false);
    expect(part.effective01).toBeCloseTo(.5,3);
  });
  it('utiliza el perfil del ojo actual, incluyendo depresiones, crestas y el plano de los visores antiguos',()=>{
    const d=disk(-.03),valley=profile(-.04);
    expect(hostHorizonSyncHF5R3(d,.02,[],valley,false).effective01).toBeGreaterThan(0);
    expect(hostHorizonSyncHF5R3(d,.02,[],valley,true).effective01).toBe(0);
    expect(hostHorizonSyncHF5R3(d,.02,[],profile(.01),false).effective01).toBe(0);
  });
  it('es reversible y progresivo sin memoria temporal, con eclipses intactos',()=>{
    const samples=Array.from({length:101},(_,i)=>-.021+i*.00042);
    const evalAt=(e:number)=>hostLocalReflectionHF5R2(.02,e,z,.25,color,[star],hostHorizonSyncHF5R3(disk(e),.01,[],profile(0),false).effective01);
    const forward=samples.map(evalAt);let last=0;
    for(const r of forward){expect(r.visual01).toBeGreaterThanOrEqual(last-1e-10);expect(r.visual01).toBeLessThanOrEqual(.16);last=r.visual01;}
    expect([...samples].reverse().map(evalAt).reverse()).toEqual(forward);
    expect(hostTerrainGainsHF5(forward[0]!,1)).toEqual({directional:0,hemisphere:0});
    const d=disk(0),blocker={...d,id:'foreground',distance:1,angularRadius:.03};
    expect(hostHorizonSyncHF5R3(d,.2,[blocker],profile(0),false).effective01).toBe(0);
    expect(hostLocalReflectionHF5R2(.02,0,z,.25,color,[{...star,gain:0}],.5).visual01).toBe(0);
  });
});
