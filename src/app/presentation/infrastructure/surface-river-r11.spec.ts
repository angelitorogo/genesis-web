import {describe,it,expect} from 'vitest';
import {buildRiverNetwork395,riverSourceGainR11,riverSourceStepsR11,type RiverClimate395} from './surface-rivers-39-5';
import {riverDepth395,riverHeadDepthR11,riverMouthSectionR11,riverSection395,riverBridgeDeckR11} from './surface-river-section-39-5-r4';
import {surfaceWaterTopology39} from './surface-water-topology-39';
const climate:RiverClimate395={surfaceLiquidWaterCoverageFraction01:.25,hasPersistentSurfaceLiquidWater:true,meanSurfaceTemperatureKelvin:285,retainedSurfacePressurePascal:100000,waterVaporFraction01:.12};
function fixture(){const span=64,width=65,height=32,mask=new Uint8Array(width*height).fill(5),elevation=new Float32Array(span*height);
 for(let y=0;y<height;y++)for(let x=0;x<span;x++){if(y<4||y>=28)mask[y*width+x]=1;elevation[y*span+x]=.32+.58*Math.min(y,height-1-y)/(height/2)+.04*Math.cos(x/span*Math.PI*2);}
 for(let y=0;y<height;y++)mask[y*width+span]=mask[y*width]!;return {width,height,surfaceClassMask:mask,elevation};}
describe('GENESIS 39.5-R11',()=>{
 it('tapers actual sampled headwaters without discarding reaches or changing the drainage graph',()=>{
  const n=buildRiverNetwork395(fixture(),climate)!;expect(n).not.toBeNull();
  const steps=riverSourceStepsR11(n.reaches),byFrom=new Map(n.reaches.map(r=>[r.from,r]));
  const sources=n.reaches.filter(r=>!steps.has(r.from));expect(sources.length).toBeGreaterThan(0);
  for(const r of sources){const s=n.sample(r.ax/n.span,(r.ay+.5)/n.height)!;expect(s).not.toBeNull();expect(s.halfWidth).toBeLessThan(r.halfWidth*.25);}
  for(const r of n.reaches){if(n.downstream[r.to]!>=0)expect(byFrom.has(r.to)).toBe(true);else expect(r.hierarchy).toBe(1);}
  expect(riverSourceGainR11(0,0)).toBeCloseTo(.14);expect(riverSourceGainR11(0,1)).toBeLessThan(.5);expect(riverSourceGainR11(3,0)).toBe(1);
  const full=riverDepth395(.055,.02,.004),head=riverHeadDepthR11(.055*.14,.02,.004);expect(head).toBeLessThan(full*.25);
 });
 it('clips source water against its actual bed and preserves a dry bank datum',()=>{
  const depth=riverHeadDepthR11(.01,.02,.004),wet=riverSection395(1.002,1,0,depth,1,false,true),bank=riverSection395(1.002,1,1.3,depth,1,false,true);
  expect(wet.ground).toBeLessThan(wet.water);expect(bank.water).toBeLessThanOrEqual(bank.ground);expect(bank.wet).toBe(false);expect(bank.water).toBeCloseTo(1,8);
 });
 it('joins the terminal water through the last dry coastal rows on the shared clipped mesh',()=>{
  const positions:number[]=[],depths:number[]=[],indices:number[]=[];
  for(let z=0;z<6;z++)for(let x=0;x<5;x++){
   const shore=(z-4)*.3,q=Math.abs(x-2)/1.5,depth=.03,sea=0,raw=shore>=0?-.1:.05;
   const s=riverMouthSectionR11(raw,sea,0,q,depth,1,shore,true),water=shore>=0?sea:s.water;
   positions.push(x,water,z);depths.push(water-s.ground);
   if(x===2)expect(water-s.ground).toBeGreaterThan(0);
  }
  for(let z=0;z<5;z++)for(let x=0;x<4;x++){const i=z*5+x;indices.push(i,i+5,i+1,i+1,i+5,i+6);}
  const m=surfaceWaterTopology39(positions,depths,indices),adj=new Map<number,Set<number>>();
  for(let i=0;i<m.indices.length;i+=3){const tri=m.indices.slice(i,i+3);for(const a of tri){const set=adj.get(a)??new Set<number>();for(const b of tri)set.add(b);adj.set(a,set);}}
  const stack=[2],seen=new Set(stack);while(stack.length){for(const b of adj.get(stack.pop()!)??[]){if(!seen.has(b)){seen.add(b);stack.push(b);}}}
  expect(seen.has(27)).toBe(true);
 });
 it('keeps the deck between the dry approaches, not at the bottom of the valley',()=>{
  for(let i=0;i<=100;i++){const t=i/100,y=riverBridgeDeckR11(8,10,t,3,2);expect(y).toBeCloseTo(8+2*t,10);expect(y).toBeGreaterThan(3);}
  expect(riverBridgeDeckR11(1,2,.5,3,0)).toBe(3);
 });
});
