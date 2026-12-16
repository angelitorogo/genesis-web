import {describe,it,expect} from 'vitest';
import {riverSection395,riverDepth395,refineRiverTriangles395} from './surface-river-section-39-5-r4';
import {surfaceWaterTopology39} from './surface-water-topology-39';
import {buildRiverNetwork395,riverAlbedo395,restoreRiverGroundAlbedo395,type RiverClimate395} from './surface-rivers-39-5';
const climate:RiverClimate395={surfaceLiquidWaterCoverageFraction01:.25,hasPersistentSurfaceLiquidWater:true,meanSurfaceTemperatureKelvin:285,retainedSurfacePressurePascal:100000,waterVaporFraction01:.12};
function fixture(){const span=64,width=span+1,height=32,mask=new Uint8Array(width*height).fill(5),elevation=new Float32Array(span*height);
 for(let y=0;y<height;y++)for(let x=0;x<span;x++){
  if(y<4||y>=28)mask[y*width+x]=1;
  elevation[y*span+x]=.32+.58*Math.min(y,height-1-y)/(height/2)+.04*Math.cos(x/span*Math.PI*2);
 }
 for(let y=0;y<height;y++)mask[y*width+span]=mask[y*width]!;
 return {width,height,surfaceClassMask:mask,elevation};
}
describe('GENESIS 39.5-R4 · real riverbed and coastal convergence',()=>{
 it('uses the same longitudinal water height above different terrain bumps and excavates a real cross section',()=>{
  const a=riverSection395(10,4,0,1.2,1,false),b=riverSection395(7,4,.5,1.2,1,false);
  expect(a.water).toBe(4);expect(b.water).toBe(4);expect(a.ground).toBeCloseTo(2.8,10);expect(b.ground).toBeCloseTo(3.1,10);
  expect(a.wet&&b.wet).toBe(true);expect(riverSection395(12,4,1.2,1.2,1,false).wet).toBe(false);
  expect(riverSection395(12,4,2.2,1.2,1,false).ground).toBe(12);
  expect(riverSection395(2,4,0,1.2,1,false).ground).toBe(2); // never raise the channel floor
  expect(riverSection395(-3,0,0,1,1,true).ground).toBe(-3); // preserve existing marine bed
 });
 it('produces positive-depth water triangles which join a sea at the same datum, never a texture-only channel',()=>{
  const pos:number[]=[],depths:number[]=[],idx:number[]=[];
  for(let z=0;z<=3;z++)for(let x=0;x<=8;x++){
   const q=Math.abs(x-4)/2,sea=z===3,level=sea?0:3-z;
   const raw=sea?-2:8+Math.sin(x*2+z),s=riverSection395(raw,level,q,1,1,sea);
   const water=sea?0:s.water,ground=sea?raw:s.ground;
   pos.push(x,water,z);depths.push(water-ground);
   if(z===0&&x===4)expect(ground).toBe(2);
   if(z===3)expect(water).toBe(0);
  }
  for(let z=0;z<3;z++)for(let x=0;x<8;x++){const i=z*9+x;idx.push(i,i+9,i+1,i+1,i+9,i+10);}
  const clipped=surfaceWaterTopology39(pos,depths,idx);
  expect(clipped.indices.length).toBeGreaterThan(0);
  for(const i of clipped.indices)expect(clipped.depths[i]!).toBeGreaterThanOrEqual(0);
 });
 it('R9 regression: keeps a continuous wetted centreline across relief above the longitudinal datum',()=>{
  const pos:number[]=[],depths:number[]=[],idx:number[]=[];
  const rows=25,cols=9,depth=.25;
  for(let z=0;z<rows;z++)for(let x=0;x<cols;x++){
   const q=Math.abs(x-4)/2,sea=z===rows-1,level=sea?0:1-z/(rows-1);
   // Large native bumps relative to channel depth: R8's incision cap
   // left dry interruptions in the channel under this exact condition.
   const raw=sea?-1:level+.4+1.6*(.5+.5*Math.sin(z*.73+x*.2));
   const section=riverSection395(raw,level,q,depth,1,sea);
   const water=sea?0:section.water;
   if(x===4&&!sea){expect(section.wet).toBe(true);expect(water).toBe(level);expect(section.ground).toBeCloseTo(level-depth,10);}
   if(q>=2.2&&!sea)expect(section.ground).toBe(raw);
   pos.push(x,water,z);depths.push(water-section.ground);
  }
  for(let z=0;z<rows-1;z++)for(let x=0;x<cols-1;x++){const i=z*cols+x;idx.push(i,i+cols,i+1,i+1,i+cols,i+cols+1);}
  const mesh=surfaceWaterTopology39(pos,depths,idx);
  const adjacency=new Map<number,Set<number>>();
  for(let k=0;k<mesh.indices.length;k+=3){const tri=mesh.indices.slice(k,k+3);for(const a of tri){const list=adjacency.get(a)??new Set<number>();for(const b of tri)if(a!==b)list.add(b);adjacency.set(a,list);}}
  const seen=new Set<number>([4]),stack=[4];
  while(stack.length){for(const b of adjacency.get(stack.pop()!)??[]){if(!seen.has(b)){seen.add(b);stack.push(b);}}}
  for(let z=0;z<rows;z++)expect(seen.has(z*cols+4)).toBe(true);
 });
 it('refines shared edges conformingly, retains the original contact triangles and conserves projected area',()=>{
  const points=[[0,0],[1,0],[1,1],[0,1]],original=[0,1,2,0,2,3];
  const r=refineRiverTriangles395(original,()=>true,(a,b)=>{const u=points[a]!,v=points[b]!;points.push([(u[0]!+v[0]!)/2,(u[1]!+v[1]!)/2]);return points.length-1;},100,2);
  expect(r.added).toBe(21);expect(r.indices.length/3).toBe(32);expect(r.children.size).toBe(2);
  let area=0;const edges=new Map<string,number>();
  for(let i=0;i<r.indices.length;i+=3){const [a,b,c]=r.indices.slice(i,i+3),p=points[a!]!,q=points[b!]!,t=points[c!]!;
   const cross=(q[0]!-p[0]!)*(t[1]!-p[1]!)-(q[1]!-p[1]!)*(t[0]!-p[0]!);expect(cross).toBeGreaterThan(0);area+=cross/2;
   for(const [u,v] of [[a!,b!],[b!,c!],[c!,a!]]){const key=`${Math.min(u!,v!)}:${Math.max(u!,v!)}`;edges.set(key,(edges.get(key)??0)+1);}
  }
  expect(area).toBeCloseTo(1,10);
  for(const [key,count] of edges){expect(count).toBeLessThanOrEqual(2);if(count===1){const [a,b]=key.split(':').map(Number),p=points[a!]!,q=points[b!]!;expect((p[0]===q[0]&&(p[0]===0||p[0]===1))||(p[1]===q[1]&&(p[1]===0||p[1]===1))).toBe(true);}}
 });
 it('retains a substantial connected network on both coastal slopes without forcing a dense comb',()=>{
  const a=fixture(),n=buildRiverNetwork395(a,climate);
  expect(n).not.toBeNull();if(!n)throw new Error("Eligible basin lost its drainage");
  expect(n.reaches.length).toBeGreaterThan(150);
  const bySource=new Map(n.reaches.map(r=>[r.from,r]));let mouths=0;
  for(const r of n.reaches){expect(n.filled[r.from]!).toBeGreaterThan(n.filled[r.to]!);if(n.downstream[r.to]!<0)mouths++;else expect(bySource.get(r.to)).toBeDefined();}
  expect(mouths).toBeGreaterThan(1);expect(mouths).toBeLessThan(64);
  expect(n.reaches.some(r=>Math.floor(r.to/n.span)<4)).toBe(true);
  expect(n.reaches.some(r=>Math.floor(r.to/n.span)>=28)).toBe(true);
  for(const r of n.reaches){const next=bySource.get(r.to);
   if(next){expect(next.halfWidth).toBeGreaterThanOrEqual(r.halfWidth);expect(next.hierarchy).toBeLessThanOrEqual(r.hierarchy);
    if(next.hierarchy<r.hierarchy)expect(next.halfWidth+1e-7).toBeGreaterThanOrEqual(r.halfWidth*1.22);}
   else{expect(r.hierarchy).toBe(1);expect(r.halfWidth).toBeGreaterThanOrEqual(.13-1e-7);}
  }
  const children=new Map<number,number>();for(const r of n.reaches)children.set(r.to,(children.get(r.to)??0)+1);
  expect([...children.values()].some(count=>count>1)).toBe(true);
 });

 it('keeps tributaries clearly narrower than the final trunk and avoids lane-like packs of nearby sources',()=>{
  const n=buildRiverNetwork395(fixture(),climate)!;
  const mouths=n.reaches.filter(r=>n.downstream[r.to]!<0).sort((a,b)=>b.halfWidth-a.halfWidth);
  expect(mouths.length).toBeGreaterThan(0);
  const tributary=n.reaches.filter(r=>n.downstream[r.to]!>=0).sort((a,b)=>a.halfWidth-b.halfWidth)[0]!;
  expect(mouths[0]!.halfWidth).toBeGreaterThan(tributary.halfWidth*1.8);
  const byTo=new Map<number,number>();
  for(const r of n.reaches)byTo.set(r.to,(byTo.get(r.to)??0)+1);
  const sources=n.reaches.filter(r=>!byTo.has(r.from));
  let crowded=0;
  for(let i=0;i<sources.length;i++)for(let j=i+1;j<sources.length;j++){
   if(sources[i]!.basin!==sources[j]!.basin)continue;
   const dx=Math.abs((sources[i]!.from% n.span)-(sources[j]!.from% n.span));
   const dy=Math.abs(Math.floor(sources[i]!.from/n.span)-Math.floor(sources[j]!.from/n.span));
   if(Math.hypot(Math.min(dx,n.span-dx),dy)<4)crowded++;
  }
  expect(crowded).toBeLessThan(sources.length);
 });

 it('scales local incision with the river width rather than giving every tributary the same trench',()=>{
  const small=riverDepth395(.025,.02,.004),large=riverDepth395(.16,.02,.004);
  expect(small).toBeGreaterThan(0);expect(large).toBeGreaterThan(small*4);
  const a=riverSection395(10,9.999,0,small,1,false),b=riverSection395(10,9.999,0,large,1,false);
  expect(a.wet&&b.wet).toBe(true);expect(a.ground).toBeGreaterThan(b.ground);
 });
 it('removes the orbital pigment byte-for-byte, including the seam and alpha, without touching the displayed atlas',()=>{
  const a=fixture(),n=buildRiverNetwork395(a,climate)!,base=Uint8Array.from({length:a.width*a.height*4},(_,i)=>(i*31+57)%256),before=base.slice(),restore:number[]=[];
  const painted=riverAlbedo395(base,a.width,a.height,n,undefined,restore),copy=painted.slice();
  expect(restore.length).toBeGreaterThan(0);expect(painted).not.toEqual(base);
  expect(restoreRiverGroundAlbedo395(painted,Uint32Array.from(restore))).toEqual(before);
  expect(painted).toEqual(copy);expect(base).toEqual(before);
 });
});
