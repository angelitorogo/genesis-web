import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {aqua1Water,type Aqua1Geography} from './colsurf-aqua1-water';

describe('GENESIS 39.3 water optics and unchanged HF3 geometry',()=>{
 it('adds only an optical attribute and retains the exact indexed coast',()=>{
  const terrain=new THREE.PlaneGeometry(2,2,8,8);terrain.rotateX(-Math.PI/2);
  const positions=terrain.getAttribute('position');
  for(let i=0;i<positions.count;i++)positions.setY(i,positions.getX(i)<0?.04:-.08);
  const base:Aqua1Geography={centreWet:true,shore:x=>x,level:()=>0,colorAt:()=>null,region:'OPEN_WATER'};
  const site=new THREE.Group(),original=aqua1Water(terrain,base,.01,site,'#226699',true);
  const modified=aqua1Water(terrain,{...base,hydrologyAt39:()=>({kind:'INLAND_WATER',waterAreaFraction01:.001})},.01,site,'#226699',true);
  try{
   const a=original.mesh.geometry,b=modified.mesh.geometry;
   expect(b.getIndex()!.array).toEqual(a.getIndex()!.array);
   expect(b.getAttribute('position').array).toEqual(a.getAttribute('position').array);
   expect(b.getAttribute('aquaDepth').array).toEqual(a.getAttribute('aquaDepth').array);
   const optical=b.getAttribute('aquaExposure39'),depth=b.getAttribute('aquaDepth');
   expect(optical.count).toBe(depth.count);
   const ix=b.getIndex()!;
   for(let i=0;i<ix.count;i++){
    const v=ix.getX(i);expect(depth.getX(v)).toBeGreaterThanOrEqual(0);expect(optical.getX(v)).toBeCloseTo(.42,6);
   }
   const unchanged=b.getAttribute('position').array.slice();
   modified.update(100,new THREE.Color('#aabbcc'));modified.update(-10,null);
   expect(b.getAttribute('position').array).toEqual(unchanged);
  }finally{original.dispose();modified.dispose();terrain.dispose();}
  expect(site.children).toHaveLength(0);
 },15000);
});
