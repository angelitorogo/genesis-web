import {describe,it,expect} from 'vitest';
import {skyDynamicSources403,skyHostSources403,skyDirectBudget403,skyFlux403,type SkyStellarSample403,type SkySource403} from './sky-stellar-403';
const direction={x:0,y:0,z:1},hostDirection={x:1,y:0,z:0};
const sample=(id:string):SkyStellarSample403=>({id,direction,distanceAu:1,angularRadius:.01,hostDirection,hostDistanceAu:1.1,hostAngularRadius:.009,fluxEarth:1,luminositySolar:1});
const base:readonly SkySource403[]=[{...hostDirection,sourceStarId:'A',weight01:.7,angularRadiusRadians:.04},{...hostDirection,sourceStarId:'B',weight01:.2,angularRadiusRadians:.03},{...hostDirection,sourceStarId:'C',weight01:.1,angularRadiusRadians:.02}];
describe('GENESIS 40.3 · contrato estelar de SkyModel',()=>{
  it('conserva identidades, ganancias y escalas ópticas; separa anfitrión y observador',()=>{
    const dynamic=skyDynamicSources403(base,base.map(s=>sample(s.sourceStarId!)),3);
    expect(dynamic.map(s=>s.weight01)).toEqual([.7,.2,.1]);
    expect(dynamic.map(s=>s.angularRadiusRadians)).toEqual([.04,.03,.02]);
    expect(dynamic[0]!.z).toBe(1);expect(skyHostSources403(dynamic)[0]!.x).toBe(1);
    expect(skyHostSources403(dynamic)[0]!.angularRadiusRadians).toBe(.009);
    expect(base[0]!.z).toBe(0);
  });
  it('preserva el cielo simple y no inventa campos incompletos',()=>{
    expect(skyDynamicSources403(base,[],3)).toBe(base);
    expect(skyDynamicSources403(base,[sample('A'),sample('A'),sample('C')],3)).toBe(base);
    const simple=skyDynamicSources403(base.slice(0,1),[sample('A')],1)[0]!;
    expect(simple.x).toBe(1);expect(simple.dynamicDirection403).toBe(false);
    expect(simple.geometry403?.direction).toEqual(direction);
    expect(skyDynamicSources403([], [sample('A')],1)).toEqual([]);
  });
  it('no renormaliza la luz tras ocultaciones y distingue cero de desconocido',()=>{
    expect(skyDirectBudget403([{weight:.7,horizon:1,conditional:0},{weight:.2,horizon:1,conditional:1},{weight:.1,horizon:1,conditional:.5}]).fraction).toBeCloseTo(.25,12);
    expect(skyDirectBudget403([]).fraction).toBeNull();
    expect(skyFlux403(null,1)).toBeNull();expect(skyFlux403(0,1)).toBe(0);expect(skyFlux403(4,2)).toBe(1);
  });
});
