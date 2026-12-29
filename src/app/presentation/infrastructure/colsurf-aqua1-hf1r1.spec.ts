import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {aqua1Water,type Aqua1Geography} from './colsurf-aqua1-water';

describe('COLSURF.AQUA.1-HF1R1 · coste lineal de construcción',()=>{
 it('conserva las alturas nativas y recorta la zona seca sin lanzar rayos',()=>{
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
   expect(wp.count).toBeGreaterThan(p.count);
   const index=water.mesh.geometry.getIndex()!;
   expect(index.count).toBeLessThan(terrain.getIndex()!.count);
   for(let i=0;i<index.count;i++)expect(depth.getX(index.getX(i))).toBeGreaterThanOrEqual(0);
   for(let i=p.count;i<wp.count;i++){
    expect(depth.getX(i)).toBe(0);
    expect(wp.getX(i)).toBeCloseTo(-1/96,6); // linear zero crossing between grid columns
    expect(wp.getY(i)).toBe(0);
   }
   for(let i=0;i<p.count;i+=53){
    expect(wp.getX(i)).toBe(p.getX(i));expect(wp.getZ(i)).toBe(p.getZ(i));
    expect(wp.getY(i)).toBe(0);
    expect(depth.getX(i)).toBeCloseTo(-p.getY(i)/.01,5);
   }
   // The dry half is absent even to CPU raycasting, not merely discarded by GLSL.
   water.mesh.updateMatrixWorld(true);
   const probe=new THREE.Raycaster(new THREE.Vector3(-.5,1,.13),new THREE.Vector3(0,-1,0));
   expect(probe.intersectObject(water.mesh,false)).toHaveLength(0);
   probe.ray.origin.x=.5;
   expect(probe.intersectObject(water.mesh,false).length).toBeGreaterThan(0);
   const shader={vertexShader:THREE.ShaderLib.standard.vertexShader,fragmentShader:THREE.ShaderLib.standard.fragmentShader,uniforms:{} as Record<string,THREE.IUniform>};
   water.mesh.material.onBeforeCompile(shader as never,null as never);
   expect(shader.fragmentShader).toContain('aquaNaturalSpecular4011*(1.0-aquaDirectVisibility)');
   water.update(42,null,[],null,{direction:new THREE.Vector3(0,1,0),color:new THREE.Color(1,1,1),directional:.02,hemisphere:.01,dominantGain:.02,dominantColor:new THREE.Color(1,1,1)});
   expect((shader.uniforms['aquaNatural4011']!.value as THREE.Color).r).toBeCloseTo(.02);
   water.update(42,null);expect((shader.uniforms['aquaNatural4011']!.value as THREE.Color).r).toBe(0);
   const before=wp.array.slice();
   water.update(42,new THREE.Color('#445577'));water.update(-42,null);
   expect(wp.array).toEqual(before);
  }finally{water?.dispose();ray.mockRestore();terrain.dispose();}
  expect(site.children).toHaveLength(0);
 },15000);
});
