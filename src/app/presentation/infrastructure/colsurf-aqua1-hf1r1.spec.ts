import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {aqua1Water,type Aqua1Geography} from './colsurf-aqua1-water';

describe('COLSURF.AQUA.1-HF1R1 · coste lineal de construcción',()=>{
 it('conserva exactamente la huella y el índice nativo sin lanzar rayos',()=>{
  const terrain=new THREE.PlaneGeometry(2,2,128,128);
  terrain.rotateX(-Math.PI/2);
  const p=terrain.getAttribute('position');
  for(let i=0;i<p.count;i++)p.setY(i,p.getX(i)<0?.04:-.08);
  const geo:Aqua1Geography={centreWet:true,shore:x=>x,level:()=>0,
    colorAt:()=>null,region:'OPEN_WATER'};
  const site=new THREE.Group();
  const ray=vi.spyOn(THREE.Raycaster.prototype,'intersectObject');
  let water:ReturnType<typeof aqua1Water>|null=null;
  try{
   water=aqua1Water(terrain,geo,.01,site,'#226699',true);
   expect(ray).not.toHaveBeenCalled();
   const wp=water.mesh.geometry.getAttribute('position');
   const depth=water.mesh.geometry.getAttribute('aquaDepth');
   expect(wp.count).toBe(p.count);
   expect(water.mesh.geometry.getIndex()?.array).toEqual(terrain.getIndex()?.array);
   for(let i=0;i<p.count;i+=53){
    expect(wp.getX(i)).toBe(p.getX(i));expect(wp.getZ(i)).toBe(p.getZ(i));
    expect(wp.getY(i)).toBe(0);
    expect(depth.getX(i)).toBeCloseTo(-p.getY(i)/.01,5);
   }
   const before=wp.array.slice();
   water.update(42,new THREE.Color('#445577'));water.update(-42,null);
   expect(wp.array).toEqual(before);
  }finally{water?.dispose();ray.mockRestore();terrain.dispose();}
  expect(site.children).toHaveLength(0);
 },15000);
});
