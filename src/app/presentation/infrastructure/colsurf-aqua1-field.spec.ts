import {describe,it,expect} from 'vitest';
import {aqua1AtlasSampler,aqua1AtlasRegion,aqua1SeaLevel,aqua1BedHeight,aqua1Classify,aqua1Deck,aqua1DeckTiles,aqua1WetFootprint,aqua1Opacity,aqua1TimePhase} from './colsurf-aqua1-field';
describe('COLSURF.AQUA.1 geometría y sustentación',()=>{
 it('respeta la máscara, el meridiano y ambos formatos de atlas',()=>{
  const width=65,height=32;
  const mask=Uint8Array.from({length:64*height},(_,i)=>i%64<32?1:2);
  const full=Uint8Array.from({length:width*height},(_,i)=>i%width%64<32?1:2);
  const a=aqua1AtlasSampler({width,height,mask})!,b=aqua1AtlasSampler({width,height,mask:full})!;
  expect(a(.25,.5)).toBeGreaterThan(0);expect(a(.75,.5)).toBeLessThan(0);
  for(let i=0;i<256;i++){const u=i/256;expect(a(u,.5)).toBeCloseTo(b(u,.5));expect(a(u,.5)).toBeCloseTo(a(u+1,.5));}
  expect(aqua1AtlasSampler({width,height,mask:new Uint8Array(width*height).fill(2)})).toBeNull();
  expect(aqua1AtlasRegion({width,height,mask},.25,.5)).toBe('OPEN_WATER');
 });
 it('separa la batimetría y el nivel equipotencial sin montañas líquidas',()=>{
  const centre={x:0,y:-1,z:0},f=.001;
  for(let i=0;i<100;i++){const x=i*.002,level=aqua1SeaLevel(x,0,centre,1,0);
   expect(x*x+(level+1)**2).toBeCloseTo(1,10);
   expect(aqua1BedHeight(level,2,i,f)).toBeLessThan(level);
   expect(aqua1BedHeight(level,-2,i,f)).toBeGreaterThan(level);
   expect(aqua1BedHeight(level,0,i,f)).toBe(level);
  }
  expect(aqua1Classify(1,[-1,1])).toBe('MIXED');expect(aqua1Classify(4,[4,3])).toBe('DEEP');
 });
 it('soporta la huella completa sin desplazar sus coordenadas',()=>{
  const b={minX:-1,maxX:1,minZ:-.5,maxZ:.5,minY:0};
  const level=()=>0,bed=(x:number,z:number)=>-2+x*.1+z*.1;
  const d=aqua1Deck(b,1,level,bed,true)!;
  expect(d.top).toBeGreaterThan(0);expect(d.lift).toBe(d.top);
  for(const s of d.supports){expect(s.bottom).toBeLessThanOrEqual(bed(s.x,s.z));expect(s.top).toBeCloseTo(d.top-d.thickness);}
  expect(aqua1Deck(b,1,level,()=>-9,true)?.floating).toBe(true);
  expect(aqua1Deck(b,1,level,()=>null,true)).toBeNull();
  expect(aqua1WetFootprint(b,x=>x-.7)).toBe(true);expect(aqua1WetFootprint(b,()=>-1)).toBe(false);
  expect(aqua1DeckTiles([b],d,1,false)).toEqual([d.bounds]);
  const part={...b,minX:.5};const tiles=aqua1DeckTiles([part],d,1,true);
  expect(tiles.length).toBeGreaterThan(0);expect(tiles.every(t=>t.maxX>.475)).toBe(true);
 });
 it('absorción y tiempo reversible',()=>{
  expect(aqua1Opacity(0,1)).toBe(0);expect(aqua1Opacity(4,1)).toBeGreaterThan(.99);
  expect(aqua1Opacity(.1,.2)).toBeGreaterThan(aqua1Opacity(.1,1));
  expect(aqua1TimePhase(-1)).toBe(86399);expect(aqua1TimePhase(86401)).toBe(1);
 });
});
