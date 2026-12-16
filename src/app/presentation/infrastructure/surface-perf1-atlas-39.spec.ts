import {describe,it,expect} from 'vitest';
import {aqua1AtlasSampler} from './colsurf-aqua1-field';
import {shoreFieldPERF1,installShorePERF1,hasShorePERF1,albedoPERF1,runAtlasJobPERF1,type PerfAtlas39} from './surface-perf1-atlas-39';
import {restoreRiverGroundAlbedo395} from './surface-rivers-39-5';
import {surfaceTerrainIndices39,surfaceTerrainIndicesPERF1,surfaceTerrainLayout39} from './surface-terrain-detail-39';
import {refineRiverTriangles395} from './surface-river-section-39-5-r4';
import {surfaceNativeRayIndexHF4f} from './surface-native-ray-index-hf4f-39';
function oldCell(a:PerfAtlas39,x:number,y:number):number{
 const span=a.width-1,stride=a.mask.length===a.width*a.height?a.width:span;
 const wet=(xx:number,yy:number)=>a.mask[Math.max(0,Math.min(a.height-1,yy))*stride+((xx%span)+span)%span]===1;
 const water=wet(x,y);let distance=5;
 for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
  const d=Math.hypot(dx,dy);if(d>=distance||d===0||wet(x+dx,y+dy)===water)continue;distance=d;
 }
 return (water?1:-1)*Math.max(.5,distance-.5);
}
describe('GENESIS 39.5-PERF.1 · exact atlas and geometry reuse',()=>{
 it('matches the former coastal algorithm at every texel, including poles and seam, cold and prewarmed',()=>{
  for(const stride of [64,65]){
   const a={width:65,height:32,mask:Uint8Array.from({length:stride*32},(_,i)=>(Math.sin(i%stride*.15)+Math.cos(Math.floor(i/stride)*.32)>.25?1:2))};
   const cold=aqua1AtlasSampler(a)!;const coords=Array.from({length:512},(_,i)=>[i*.017-2,Math.sin(i*.29)*.7+.5] as const);
   const expected=coords.map(([u,v])=>cold(u,v));const field=shoreFieldPERF1(a);
   for(let y=0;y<a.height;y++)for(let x=0;x<a.width-1;x++)expect(field[y*(a.width-1)+x]).toBe(oldCell(a,x,y));
   installShorePERF1(a,field);expect(hasShorePERF1(a)).toBe(true);
   const warm=aqua1AtlasSampler(a)!;expect(coords.map(([u,v])=>warm(u,v))).toEqual(expected);
  }
 });
 it('reuses restored RGB without detaching or changing the source arrays',()=>{
  const display=Uint8Array.from({length:64},(_,i)=>i),before=display.slice(),restore=new Uint32Array([0,0xffccbbaa,4,0xff102030,999,0]);
  const expected=restoreRiverGroundAlbedo395(display,restore),result=runAtlasJobPERF1({display,restore});
  expect(result.albedo).toEqual(expected);expect(albedoPERF1(display,restore)).toEqual(expected);
  expect(albedoPERF1(display,restore)).toBe(albedoPERF1(display,restore));expect(display).toEqual(before);
  expect(albedoPERF1(display,new Uint32Array([0,0]))).not.toEqual(expected);
 });
 it('shares exactly the same base indices for different heights and radii',()=>{
  const a=surfaceTerrainLayout39([1,2,3],2,168),b=surfaceTerrainLayout39([2,4,6],2,168);
  expect(surfaceTerrainIndicesPERF1(a)).toEqual(surfaceTerrainIndices39(a));
  expect(surfaceTerrainIndicesPERF1(b)).toBe(surfaceTerrainIndicesPERF1(a));
  expect(Object.isFrozen(surfaceTerrainIndicesPERF1(a))).toBe(true);
 });
 it('skips provably dry edges without changing refinement order or children',()=>{
  const base=surfaceTerrainIndices39(surfaceTerrainLayout39([1,2,3,4],4,32));
  const run=(fast:boolean)=>{let next=129,probes=0;const eligible=(a:number,b:number)=>a%7===0||b%7===0;
   const result=refineRiverTriangles395(base,(a,b)=>{probes++;return eligible(a,b);},()=>next++,100,3,(a,b)=>a%13===0||b%13===0,fast?eligible:undefined);return {result,probes};};
  const slow=run(false),fast=run(true);expect(fast.result).toEqual(slow.result);expect(fast.probes).toBeLessThan(slow.probes);
 });
 it('keeps all triangles intersecting a rectangular projected ray interval in original order',()=>{
  const p:number[]=[];for(let z=0;z<32;z++)for(let x=0;x<32;x++)p.push(x,0,z,x+1,0,z,x,0,z+1);
  const grid=surfaceNativeRayIndexHF4f(p,null)!;
  for(let i=0;i<60;i++){
   const x0=i*.47,z0=i*.39,x1=x0+1.6,z1=z0+.6,candidates=grid.queryBoundsPERF1(x0,x1,z0,z1)!;
   expect(candidates).not.toBeNull();const ids=new Set(candidates);for(let z=0;z<32;z++)for(let x=0;x<32;x++)if(x+1>=x0&&x<=x1&&z+1>=z0&&z<=z1)expect(ids.has((z*32+x)*3)).toBe(true);
   expect(Array.from(candidates)).toEqual(Array.from(candidates).sort((a,b)=>a-b));
  }
 });
});

