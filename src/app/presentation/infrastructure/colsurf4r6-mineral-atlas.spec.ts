import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {colsurf4r6MineralAtlas} from './colsurf4r6-mineral-atlas';
import {colsurf4r6NativeGroundY,attachColsurf3ColonyLandscape} from './colsurf3-colony-landscape';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const moon:Colsurf3Environment={moon:true,surfaceStyle:'ROCKY',iceCoverage01:0,
 baseColorHex:'#c1c5c9',pressurePascal:0,temperatureKelvin:92,function:'HABITATION'};

describe('GENESIS COLSURF.4R6 · microtextura mineral y apoyo físico',()=>{
 it('genera cuatro canales distintos y mucho detalle, sin aleatoriedad volátil',()=>{
  const a=colsurf4r6MineralAtlas(34567,true,256);
  const b=colsurf4r6MineralAtlas(34567,true,256);
  const c=colsurf4r6MineralAtlas(34568,true,256);
  expect(a).toEqual(b);
  expect(a).not.toEqual(c);
  expect(a).toHaveLength(256*256*4);
  for(let channel=0;channel<4;channel++){
   const values=Array.from({length:256*256},(_,i)=>a[i*4+channel]!);
   const average=values.reduce((sum,v)=>sum+v,0)/values.length;
   const variance=values.reduce((sum,v)=>sum+(v-average)**2,0)/values.length;
   expect(Math.sqrt(variance)).toBeGreaterThan(12);
  }
 });
 it('la roca se proyecta sobre la geometría anfitriona REAL, incluso con escalas anidadas',()=>{
  const root=new THREE.Group();root.scale.setScalar(.08);
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshStandardMaterial());
  sphere.scale.set(1,1.06,1);
  const site=new THREE.Group();site.position.y=1.015;
  root.add(sphere,site);root.updateMatrixWorld(true);
  const x=.004,z=.003;
  const actual=colsurf4r6NativeGroundY(sphere,site,x,z,1);
  expect(actual).not.toBeNull();
  expect(actual!).toBeCloseTo(1.06*Math.sqrt(1-x*x-z*z)-1.015,3);
  // El valor es muy distinto del apoyo idealizado en una esfera lisa.
  expect(Math.abs(actual!-(Math.sqrt(1-x*x-z*z)-1))).toBeGreaterThan(.03);
 });
 it('entierra el punto inferior real de cada roca en el anfitrión',()=>{
  const root=new THREE.Group();root.scale.setScalar(.08);
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshStandardMaterial());
  const site=new THREE.Group();site.position.y=1.0005;
  root.add(sphere,site);root.updateMatrixWorld(true);
  const l=attachColsurf3ColonyLandscape(site,.0002,1,78199,moon,sphere)!;
  expect(l.rocks.count).toBeGreaterThan(25);
  const attr=l.rocks.geometry.getAttribute('position') as THREE.BufferAttribute;
  const yMin=Math.min(...Array.from({length:attr.count},(_,i)=>attr.getY(i)));
  const m=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();
  for(let i=0;i<l.rocks.count;i++){
   l.rocks.getMatrixAt(i,m);m.decompose(p,q,scale);
   const surfaceY=colsurf4r6NativeGroundY(sphere,site,p.x,p.z,1)!;
   // Pequeña penetración positiva, nunca separación por encima de la superficie.
   expect(p.y+yMin*scale.y).toBeLessThanOrEqual(surfaceY+1e-7);
   expect(surfaceY-(p.y+yMin*scale.y)).toBeLessThan(scale.y*.4);
  }
  l.dispose();expect(site.children).toHaveLength(0);
 });
 it('si no hay geometría bajo una roca, nunca crea instancias flotantes',()=>{
  const root=new THREE.Group();
  const surface=new THREE.Mesh(new THREE.SphereGeometry(1,32,16),new THREE.MeshStandardMaterial());
  const site=new THREE.Group();site.position.y=3;
  root.add(surface,site);root.updateMatrixWorld(true);
  const l=attachColsurf3ColonyLandscape(site,.0002,1,113,moon,surface)!;
  expect(l.rocks.count).toBe(0);l.dispose();
 });
 it('el shader se vincula al nuevo atlas y lo libera tras cerrar la inspección',()=>{
  const root=new THREE.Group();
  const surface=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),new THREE.MeshStandardMaterial());
  const site=new THREE.Group();site.position.y=1;
  root.add(surface,site);root.updateMatrixWorld(true);
  const ctx=attachColvis3NativeTerrainT7i(surface,site,4652,true,.0002,1,moon)!;
  const shader={vertexShader:'#include <common>\n#include <begin_vertex>',
   fragmentShader:'#include <common>\n#include <map_fragment>\n#include <normal_fragment_maps>\n#include <roughnessmap_fragment>',
   uniforms:{} as Record<string,THREE.IUniform>};
  (surface.material as THREE.MeshStandardMaterial).onBeforeCompile(shader as never,null as never);
  expect(shader.fragmentShader).toContain('mineralGrainR6');
  expect(shader.fragmentShader).toContain('colsurf4HeightT7l+=');
  const mineral=shader.uniforms['uColsurf4MineralTextureR6']?.value as THREE.DataTexture;
  expect(mineral).toBeInstanceOf(THREE.DataTexture);
  expect(mineral.image.data?.length).toBe(256*256*4);
  let disposed=false;mineral.addEventListener('dispose',()=>{disposed=true;});
  ctx.dispose();expect(disposed).toBe(true);
  expect(site.children).toHaveLength(0);
 });
});
