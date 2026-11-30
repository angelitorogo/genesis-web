import {describe,it,expect} from 'vitest';
import {
 colsurf3GeologyKind,colsurf3Craters,colsurf3Sample,
 colsurf3TerrainRingRadii,colsurf3Noise,type Colsurf3Environment,
} from './colsurf3-colonial-geology';

const planet:Colsurf3Environment={moon:false,surfaceStyle:'rocky',iceCoverage01:0,
 baseColorHex:'#b17646',pressurePascal:81000,temperatureKelvin:291,function:'EXTRACTION'};
const moon:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',iceCoverage01:.01,
 baseColorHex:'#aab4bc',pressurePascal:0,temperatureKelvin:110,function:'HABITATION'};

describe('GENESIS COLSURF.3 · geología colonial determinista y coherente',()=>{
 it('Aetor b conserva tipo rocoso y Chakos A-10 IV cráteres lunares',()=>{
  expect(colsurf3GeologyKind(planet)).toBe('ROCK');
  expect(colsurf3GeologyKind(moon)).toBe('REGOLITH');
  expect(colsurf3Craters(123,'REGOLITH').length)
    .toBeGreaterThan(colsurf3Craters(123,'ROCK').length);
 });
 it('hielo y volcanismo solo cuando los parámetros los permiten',()=>{
  expect(colsurf3GeologyKind({...moon,surfaceStyle:'ICY',iceCoverage01:.75})).toBe('ICE');
  expect(colsurf3GeologyKind({...planet,surfaceStyle:'volcanic'})).toBe('VOLCANIC');
  expect(colsurf3GeologyKind({...planet,surfaceStyle:'rocky',iceCoverage01:.10})).toBe('ROCK');
 });
 it('la misma semilla, colonia y coordenadas reproducen exactamente el relieve',()=>{
  const craters=colsurf3Craters(98212,'REGOLITH');
  expect(craters).toEqual(colsurf3Craters(98212,'REGOLITH'));
  expect(colsurf3Sample(18.2,-7.9,98212,'REGOLITH',craters,120))
    .toEqual(colsurf3Sample(18.2,-7.9,98212,'REGOLITH',craters,120));
  expect(colsurf3Noise(1.5,-2.4,51)).not.toBe(colsurf3Noise(1.5,-2.4,52));
 });
 it('el núcleo de apoyo y el borde no generan paredes',()=>{
  const craters=colsurf3Craters(15,'REGOLITH');
  expect(colsurf3Sample(0,0,15,'REGOLITH',craters,120).elevation).toBeCloseTo(.004,8);
  expect(colsurf3Sample(120,0,15,'REGOLITH',craters,120).elevation).toBeCloseTo(.004,8);
  const a=colsurf3Sample(5,1,15,'REGOLITH',craters,120);
  expect(a.elevation).toBeGreaterThanOrEqual(.004);
 });
 it('los radios LOD son compartidos y continuos, sin límites rectangulares',()=>{
  const r=colsurf3TerrainRingRadii(120);
  expect(r[0]).toBe(0);
  expect(r.at(-1)).toBe(120);
  expect(r.length).toBeLessThan(100);
  for(let i=1;i<r.length;i++)expect(r[i]!).toBeGreaterThan(r[i-1]!);
  expect(colsurf3TerrainRingRadii(0)).toEqual([]);
 });
 it('no se introducen cráteres sobre el apoyo de la colonia',()=>{
  for(const crater of colsurf3Craters(87,'REGOLITH')){
    expect(Math.hypot(crater.x,crater.z)-crater.radius).toBeGreaterThanOrEqual(3.6);
    expect(crater.depth).toBeGreaterThan(0);
  }
 });
});
