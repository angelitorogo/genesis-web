import {describe,it,expect} from 'vitest';
import {colsurfLunarvis1HF3NearestDistance, colsurfLunarvis1HF3RemoteStarOptics} from './colsurf-lunarvis1-hf3-remote-stars';
const star=(distanceAu:number,angularRadius:number)=>({weight01:1,physicallyResolved:true,dynamicDirection403:true,geometry403:{distanceAu,angularRadius}});
describe('GENESIS 40.7-LUNARVIS.1-HF3R1',()=>{
  it('conserva el sol local y las binarias próximas',()=>{
    const near=star(1,.004),close=star(2,.002);
    const d=colsurfLunarvis1HF3NearestDistance([near,close]);
    for(const s of [near,close])expect(colsurfLunarvis1HF3RemoteStarOptics(s,d,12,.004)).toEqual({angularRadius:.004,floorPx:12,haloFloorFactor:1});
  });
  it('reduce la huella de una compañera remota mediante distancia topocéntrica',()=>{
    const remote=star(30,.0002),before=JSON.stringify(remote);
    const result=colsurfLunarvis1HF3RemoteStarOptics(remote,1,12,.004);
    expect(result.angularRadius).toBeCloseTo(.0002,12);
    expect(result.floorPx).toBeCloseTo(5.04,12);
    expect(result.haloFloorFactor).toBeCloseTo(.42,12);
    expect(JSON.stringify(remote)).toBe(before);
  });
  it('preserva fuentes sin efemérides completas y objetos compactos',()=>{
    const remote=star(30,.0002);
    for(const s of [{...remote,dynamicDirection403:false},{...remote,geometry403:undefined},{...remote,sourceCompactKind:'PULSAR'}])
      expect(colsurfLunarvis1HF3RemoteStarOptics(s,1,12,.004)).toEqual({angularRadius:.004,floorPx:12,haloFloorFactor:1});
  });
});
