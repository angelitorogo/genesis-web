import {describe,it,expect} from 'vitest';
import {surfaceWaterTopology39,surfaceNativeCutRadius39,surfaceVisibleNativeEdges39} from './surface-water-topology-39';

describe('GENESIS 39.2-HF3 — agua y corte del globo nativo',()=>{
 it('conserva el terreno y comparte exactamente la intersección de las dos caras de costa',()=>{
  const points=[0,0,0,0,0,1,1,0,0,1,0,1],depth=[-1,-1,1,1],triangles=[0,1,2,1,3,2];
  const result=surfaceWaterTopology39([...points],[...depth],triangles);
  expect(result.positions.slice(0,points.length)).toEqual(points);
  expect(result.depths.slice(0,depth.length)).toEqual(depth);
  expect(result.indices.every(i=>result.depths[i]!>=0)).toBe(true);
  expect(result.depths.length).toBe(7);
  const shared=result.depths.findIndex((v,i)=>i>=4&&v===0&&result.positions[i*3]===.5&&result.positions[i*3+2]===.5);
  expect(shared).toBeGreaterThanOrEqual(4);
  expect(result.indices.filter(i=>i===shared).length).toBeGreaterThanOrEqual(2);
  expect(surfaceWaterTopology39([...points],depth.map(()=>-1),triangles).indices).toEqual([]);
  expect(surfaceWaterTopology39([...points],depth.map(()=>1),triangles).indices).toEqual(triangles);
 });
 it('la máscara queda dentro del último anillo y no elimina el horizonte exterior',()=>{
  for(const n of [168,336,672])expect(surfaceNativeCutRadius39(1,n)).toBeLessThan(Math.cos(Math.PI/n));
  const r=surfaceVisibleNativeEdges39([-2,1,0,2,1,0,0,-1,0],[0,1,2],1,0);
  expect(r.indices.length).toBeGreaterThan(0);
  for(let i=0;i<r.indices.length;i+=3){
   const a=r.indices[i]!*3,b=r.indices[i+1]!*3;
   const x=(r.positions[a]!+r.positions[b]!)*.5,y=(r.positions[a+1]!+r.positions[b+1]!)*.5,z=(r.positions[a+2]!+r.positions[b+2]!)*.5;
   expect(y<=0||Math.hypot(x,z)>=1-1e-10).toBe(true);
  }
 });
});
