import {describe,expect,it} from 'vitest';
import {surfaceRimSealHF9} from './surface-rim-seal-hf9-396';
import {surfaceNativeCutRadius39} from './surface-water-topology-39';

// Native surface with an interior valley along x=0. The perimeter crosses
// two native facets between vertices, and the back hemisphere must not be used.
const native=[-2,0,-2,0,-.3,-2,2,.1,-2,-2,0,2,0,-.3,2,2,.1,2,
 -2,-3,-2,2,-3,-2,-2,-3,2,2,-3,2];
const nativeIndices=[0,1,3,1,4,3,1,2,4,2,5,4,6,7,8,7,9,8];
const high=Float32Array.from([-1,.4,-1,1,.4,-1,1,.4,1,-1,.4,1]);
const low=Float32Array.from([-1,-.5,-1,1,-.5,-1,1,-.5,1,-1,-.5,1]);
const clearance=.001;

describe('GENESIS 39.6-HF9 · optical closure of the actual detailed terrain rim',()=>{
 it('preserves the original unsplit edges, including closure at the azimuth seam',()=>{
  const before=Array.from(high),nativeBefore=native.slice(),ixBefore=nativeIndices.slice();
  const seal=surfaceRimSealHF9(high,native,nativeIndices,-2,clearance)!;
  expect(seal.unsupportedEdges).toBe(0);expect(seal.upperSegments).toBe(0);
  expect(Array.from(seal.positions.slice(0,high.length))).toEqual(before);
  expect(Array.from(high)).toEqual(before);expect(native).toEqual(nativeBefore);expect(nativeIndices).toEqual(ixBefore);
  const n=high.length/3;
  for(let i=0;i<n;i++){
   const next=(i+1)%n;
   expect(Array.from(seal.indices.slice(i*6,i*6+6))).toEqual([i,next,i+n,next,next+n,i+n]);
   expect(seal.positions[(i+n)*3]).toBe(high[i*3]);
   expect(seal.positions[(i+n)*3+2]).toBe(high[i*3+2]);
   expect(seal.positions[(i+n)*3+1]).toBeLessThan(high[i*3+1]!);
  }
  // Endpoint heights are -0.15 and -0.1, but the native chord crosses
  // the -0.3 valley in between. An endpoint-only skirt would miss it.
  expect(seal.positions[(n+0)*3+1]).toBeLessThan(-.3);
  expect(seal.positions[(n+1)*3+1]).toBeLessThan(-.3);
  expect(Math.min(...seal.positions.filter((_,i)=>i%3===1))).toBeGreaterThan(-2);
 });
 it('also connects upwards when the native globe is above the detailed rim',()=>{
  const seal=surfaceRimSealHF9(low,native,nativeIndices,-2,clearance)!;
  expect(seal.upperSegments).toBeGreaterThan(0);expect(seal.unsupportedEdges).toBe(0);
  expect(seal.sources.length).toBe(seal.positions.length/3);
  const nativeHeight=(x:number)=>x<0?-.3-.15*x:-.3+.2*x;
  for(let i=low.length/3*2;i<seal.sources.length;i++){
   const s=seal.sources[i]!,x=low[s.a*3]!+(low[s.b*3]!-low[s.a*3]!)*s.t;
   const z=low[s.a*3+2]!+(low[s.b*3+2]!-low[s.a*3+2]!)*s.t;
   expect(seal.positions[i*3]).toBeCloseTo(x,6);expect(seal.positions[i*3+2]).toBeCloseTo(z,6);
   expect(seal.positions[i*3+1]!).toBeLessThanOrEqual(nativeHeight(x)+clearance*.11);
  }
  expect(Math.max(...seal.indices)).toBeLessThan(seal.positions.length/3);
 });
 it('keeps the existing native cut strictly inside all real polygon chords',()=>{
  for(const n of [168,336,672,1344]){
   const cut=surfaceNativeCutRadius39(1,n);
   for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,b=2*Math.PI*(j+1)/n;
    const x=(Math.cos(a)+Math.cos(b))*.5,z=(Math.sin(a)+Math.sin(b))*.5;
    expect(Math.hypot(x,z)).toBeGreaterThan(cut);
   }
  }
 });
 it('keeps unknown native support conservative without inventing an upper surface',()=>{
  const seal=surfaceRimSealHF9(high,[20,0,20,21,0,20,20,0,21],null,-2,clearance)!;
  expect(seal.unsupportedEdges).toBe(4);expect(seal.upperSegments).toBe(0);
  expect(seal.positions[high.length+1]).toBeLessThan(-2);
  expect(surfaceRimSealHF9([NaN,0,0],native,nativeIndices,-2,clearance)).toBeNull();
  expect(surfaceRimSealHF9(high,native,[0,1,1000],-2,clearance)).toBeNull();
 });
});
