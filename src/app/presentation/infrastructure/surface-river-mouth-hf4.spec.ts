import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {reconcileRiverMouthHF4,riverMouthSectionR11,riverMouthR10} from './surface-river-section-39-5-r4';
import {aqua1Water,type Aqua1Geography} from './colsurf-aqua1-water';
import {surfaceWaterTopology39} from './surface-water-topology-39';

describe('39.5-R11-HF4 · shared mouth instead of the original coastal strip',()=>{
 it('keeps strictly positive depth across both sides of the original shoreline, at the same datum',()=>{
  const pos:number[]=[],depths:number[]=[],indices:number[]=[];
  for(let z=0;z<9;z++)for(let x=0;x<5;x++){
   const shore=(z-4)*.25,q=Math.abs(x-2)/1.6,sea=0,raw=shore>=0?-shore*.1:-shore*.12;
   const initial=riverMouthSectionR11(raw,sea,.06,q,.03,1,shore,true);
   const m=reconcileRiverMouthHF4(initial,raw,sea,q,shore,.03,1,1,true);
   const water=m.mouthMask?m.water:shore>=0?sea:initial.water;
   pos.push(x,water,z);depths.push(water-m.ground);
   if(x===2&&Math.abs(shore)<=.75){expect(m.mouthMask).toBe(1);expect(water).toBe(sea);expect(water-m.ground).toBeGreaterThanOrEqual(.025-1e-12);}
   if(q>=1){expect(m.mouthMask).toBe(0);expect(m.ground).toBe(initial.ground);}
  }
  for(let z=0;z<8;z++)for(let x=0;x<4;x++){const i=z*5+x;indices.push(i,i+5,i+1,i+1,i+5,i+6);}
  const mesh=surfaceWaterTopology39(pos,depths,indices);
  const adj=new Map<number,Set<number>>();
  for(let i=0;i<mesh.indices.length;i+=3){const t=mesh.indices.slice(i,i+3);for(const a of t){const set=adj.get(a)??new Set<number>();for(const b of t)set.add(b);adj.set(a,set);}}
  const seen=new Set([7]),queue=[7];for(let i=0;i<queue.length;i++)for(const b of adj.get(queue[i]!)??[]){if(!seen.has(b)){seen.add(b);queue.push(b);}}
  expect(seen.has(37)).toBe(true);
 });
 it('does not alter tributaries, unrelated coast, the patch rim or R10 width constants',()=>{
  const section={ground:.2,water:.19,wet:false};
  for(const [q,shore,fade,terminal] of [[0,0,1,false],[1.01,0,1,true],[0,2.01,1,true],[0,0,0,true]] as const){
   expect(reconcileRiverMouthHF4(section,.2,0,q,shore,.03,1,fade,terminal)).toEqual({...section,mouthMask:0});
  }
  expect(riverMouthR10(true,0,0,1).widthGain).toBeCloseTo(1.18);
 });
 it('passes the mouth mask across the native coast without adding a mesh or falsifying physical depth',()=>{
  const terrain=new THREE.BufferGeometry();terrain.setAttribute('position',new THREE.Float32BufferAttribute([-1,-.025,-1,1,-.025,-1,-1,-.025,1,1,-.025,1],3));terrain.setIndex([0,2,1,1,2,3]);
  const geo:Aqua1Geography={shore:(_x,z)=>z,level:()=>0,centreWet:false,colorAt:()=>null,region:'LAND_MASS'};
  const site=new THREE.Group(),water=aqua1Water(terrain,geo,1,site,'#226699',true,undefined,[0,0,0,0],[1,1,1,1]);
  try{
   const g=water.mesh.geometry;expect(site.children).toHaveLength(1);expect(water.mesh.frustumCulled).toBe(false);
   expect(Array.from(g.getAttribute('aquaRiverR10').array)).toEqual([1,1,0,0]);
   expect(Array.from(g.getAttribute('aquaMouthHF4').array)).toEqual([1,1,1,1]);
   for(const depth of g.getAttribute('aquaDepth').array)expect(depth).toBeCloseTo(.025,6);
   const shader={uniforms:{},vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <opaque_fragment>'} as Parameters<THREE.MeshStandardMaterial['onBeforeCompile']>[0];
   water.mesh.material.onBeforeCompile(shader,{} as THREE.WebGLRenderer);
   expect(shader.fragmentShader).toContain('if(vAquaDepth<=0.0) discard');
   expect(shader.fragmentShader).toContain('.99*mouthHF4*smoothstep(0.0,.00015,physicalDepthHF4)');
   expect(shader.fragmentShader).toContain('(1.0-mouthHF4)');
  }finally{water.dispose();terrain.dispose();}
 });
});
