import {describe,it,expect} from 'vitest';
import {terrainPlan398,useCoarse398} from './surface-chunks-398';
import {surfaceTerrainLayout39,surfaceTerrainIndices39} from './surface-terrain-detail-39';
import {SurfaceResourceCache398} from './surface-resource-cache-398';
describe('39.8 sectores y recursos',()=>{
 it('conserva todos los triángulos y los límites de las bandas simplificadas',()=>{
  const layout=surfaceTerrainLayout39(Array.from({length:90},(_,i)=>(i+1)*2),52,64),positions=new Float32Array(layout.vertexCount*3);
  for(const r of layout.rings)for(let j=0;j<r.sectors;j++){const a=j*Math.PI*2/r.sectors,i=(r.offset+j)*3;positions[i]=r.radius*Math.cos(a);positions[i+2]=r.radius*Math.sin(a);positions[i+1]=positions[i]!*.05;}
  const indices=Uint32Array.from(surfaceTerrainIndices39(layout)),input={positions,indices,layout,coarseAllowed:true,attributes:[]};
  const plan=terrainPlan398(input);const triples=(a:Uint32Array)=>{const t:string[]=[];for(let i=0;i<a.length;i+=3)t.push(`${a[i]},${a[i+1]},${a[i+2]}`);return t;};
  expect(plan.bands.flatMap(b=>b.fine.flatMap(c=>triples(c.indices))).sort()).toEqual(triples(indices).sort());
  expect(plan.bands.some(b=>b.coarse!==null)).toBe(true);
  const boundary=(arrays:Uint32Array[])=>{const edges=new Map<string,number>();for(const a of arrays)for(let i=0;i<a.length;i+=3)for(let j=0;j<3;j++){const x=a[i+j]!,y=a[i+(j+1)%3]!,k=x<y?`${x}:${y}`:`${y}:${x}`;edges.set(k,(edges.get(k)??0)+1);}return [...edges].filter(([,n])=>n===1).map(([k])=>k).sort();};
  for(const b of plan.bands)if(b.coarse){expect(boundary(b.fine.map(c=>c.indices))).toEqual(boundary([b.coarse.indices]));expect(b.error).toBeLessThan(.001);}
  expect(terrainPlan398({...input,coarseAllowed:false}).bands.every(b=>!b.coarse)).toBe(true);
 },15000);
 it('aplica histéresis y conserva referencias activas al expulsar datos',()=>{
  expect(useCoarse398(false,.4,101,1)).toBe(false);expect(useCoarse398(true,.4,80,1)).toBe(true);
  const cache=new SurfaceResourceCache398(16,2),a=new Uint8Array(8);cache.put('a',a,8);cache.put('b',new Uint8Array(8),8);expect(cache.get('a')).toBe(a);cache.put('c',new Uint8Array(8),8);expect(cache.get('b')).toBeUndefined();expect(cache.stats().retainedBytes).toBe(16);expect(a.byteLength).toBe(8);expect(cache.put('large',new Uint8Array(17),17)).toBe(false);
 });
});
