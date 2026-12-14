import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {surfaceUrbanTerrainHF4,selectSurfaceUrbanSiteHF4} from './surface-settlement-siting-hf4-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';
const dry=(h:(x:number,z:number)=>number)=>(x:number,z:number)=>({ground:h(x,z),water:null});
describe('39.4-HF4 · terrain-aware urban siting',()=>{
 it('accepts flat or gently inclined land and removes the local radial tangent',()=>{
  expect(surfaceUrbanTerrainHF4(dry(()=>3),0,0,1)?.grade).toBe(0);
  expect(surfaceUrbanTerrainHF4(dry((x,z)=>.10*x+.07*z),0,0,1)?.grade).toBeCloseTo(Math.hypot(.10,.07),8);
  expect(surfaceUrbanTerrainHF4(dry((x,z)=>.62*x-.31*z),0,0,1,.62,-.31)?.grade).toBeLessThan(1e-8);
 });
 it('rejects mountains, ridges, valleys, water and missing support',()=>{
  for(const height of [(x:number)=>.5*x,(x:number)=>.8*Math.abs(x),(x:number)=>-.8*Math.abs(x),(x:number,z:number)=>.3*Math.exp(-10*(x*x+z*z))]){
   expect(surfaceUrbanTerrainHF4(dry(height),0,0,1)).toBeNull();
  }
  expect(surfaceUrbanTerrainHF4((x,z)=>({ground:0,water:x>.4&&z>.4?.01:null}),0,0,1)).toBeNull();
  expect(surfaceUrbanTerrainHF4((x,z)=>x>.4&&z>.4?null:{ground:0,water:null},0,0,1)).toBeNull();
 });
 it('keeps the confirmed geographic anchor and never relocates a district',()=>{
  const flat=dry(()=>0);
  const fit=(x:number,z:number,h:number)=>surfaceUrbanTerrainHF4(flat,x,z,h);
  expect(selectSurfaceUrbanSiteHF4(2,3,1,.5,.25,fit)).toMatchObject({x:2,z:3});
  const steep=dry(x=>x<1.4?.5*(1.4-x):0);
  expect(selectSurfaceUrbanSiteHF4(0,0,1,.5,0,(x:number,z:number,h:number)=>surfaceUrbanTerrainHF4(steep,x,z,h))).toBeNull();
  expect(selectSurfaceUrbanSiteHF4(0,0,1,.5,0,()=>null)).toBeNull();
 });
 it('supports all metropolitan core buildings on dry terrain, irrespective of grade',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),original=new THREE.Group();
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere,original);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[{id:'one',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8}],links:[]};
  const gentle=dry((x,z)=>.08*x+.04*z);
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,original,[],[],gentle);
  expect(binding.count).toBe(240);
  const layer=site.children[0]!,blocks=layer.children.find(o=>o instanceof THREE.InstancedMesh&&o.name.startsWith('HF6f-R1 metropolis ')) as THREE.InstancedMesh;
  const matrix=new THREE.Matrix4();
  for(let i=0;i<blocks.count;i++){
   blocks.getMatrixAt(i,matrix);const p=new THREE.Vector3().setFromMatrixPosition(matrix);
   expect(Math.hypot(p.x,p.z)).toBeLessThan(.0053);
   for(const a of [-.5,0,.5])for(const b of [-.5,0,.5]){
    const v=new THREE.Vector3(a,-.5,b).applyMatrix4(matrix);
    expect(v.y+1e-8).toBeGreaterThanOrEqual(gentle(v.x,v.z).ground);
   }
  }
  const originalXZ=Array.from({length:blocks.count},(_,i)=>{blocks.getMatrixAt(i,matrix);return [matrix.elements[12],matrix.elements[14]];});
  expect(original.visible).toBe(false);binding.dispose();expect(original.visible).toBe(true);expect(site.children).toHaveLength(0);
  const steep=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,original,[],[],dry(x=>.6*x));
  expect(steep.count).toBe(240);
  const steepBlocks=site.children[0]!.children.find(o=>o instanceof THREE.InstancedMesh&&o.name===blocks.name) as THREE.InstancedMesh;
  const steepXZ=Array.from({length:steepBlocks.count},(_,i)=>{steepBlocks.getMatrixAt(i,matrix);return [matrix.elements[12],matrix.elements[14]];});
  expect(steepXZ).toEqual(originalXZ);steep.dispose();
  const wet=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,original,[],[],()=>({ground:0,water:.001}));
  expect(wet.count).toBe(0);wet.dispose();sphere.geometry.dispose();sphere.material.dispose();
 });
 it('retains the original road endpoints on dry terrain even when the previous grade gate would reject them',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[
   {id:'a',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8},
   {id:'b',kind:'SECONDARY',latitudeRadians:0,longitudeRadians:.008,sourcePixelX:2,sourcePixelY:1,brightness:200,seedUint32:9}],links:[{from:0,to:1}]};
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,null,[],[],dry((_x,z)=>.6*z));
  try{
   expect(binding.count).toBeGreaterThanOrEqual(330);
   expect(binding.count).toBeLessThanOrEqual(352);
   const layer=site.children[0]!;
   // R7 adds a regular Mesh with InstancedBufferGeometry for the glow batch
   // before the road meshes. Select the pavement by its semantic name, not
   // by the ordering or class of unrelated render objects.
   const road=layer.getObjectByName('HF5 inter-settlement roads');
   expect(road).toBeInstanceOf(THREE.Mesh);
   if(!(road instanceof THREE.Mesh)||road instanceof THREE.InstancedMesh)throw new Error('Missing inter-settlement road mesh');
   const pos=road.geometry.getAttribute('position');
   expect(pos.count).toBeGreaterThan(0);
   expect(layer.userData['hf3RoadCoverage'].mainRoutes).toBe(1);
   expect(layer.userData['hf3RoadCoverage'].requestedMainAngle).toBeCloseTo(.008,9);
   expect(layer.userData['hf3RoadCoverage'].coverage).toBeCloseTo(1,9);
   let min=Infinity,max=-Infinity;for(let i=0;i<pos.count;i++){min=Math.min(min,pos.getZ(i));max=Math.max(max,pos.getZ(i));}
   expect(min).toBeCloseTo(0,6);expect(max).toBeCloseTo(Math.sin(.008),6);
  }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 });
 it('keeps minor LOCAL settlements at their original HF6e size and never gives them metropolitan buildings',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[{id:'local',kind:'LOCAL',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:150,seedUint32:8}],links:[]};
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,null,[],[],dry(()=>0));
  try{expect(binding.count).toBe(5);expect(site.children[0]!.children.some(o=>o.name.startsWith('HF6f-R1 metropolis '))).toBe(false);}
  finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 });
 it('retains a supported native reconstruction without touching confirmed colonies',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),native=new THREE.Group(),colony=new THREE.Group();
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  const part=new THREE.Mesh(new THREE.BoxGeometry(.0002,.0003,.0002),new THREE.MeshStandardMaterial());
  part.position.y=.00015;native.add(part);native.position.set(1,0,0);native.rotation.z=-Math.PI/2;
  root.add(site,sphere,native,colony);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const position=native.position.clone(),orientation=native.quaternion.clone();
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,null,null,null,[native],[colony],dry(x=>.7*x));
  expect(native.visible).toBe(true);expect(part.visible).toBe(true);expect(colony.visible).toBe(true);
  binding.dispose();expect(native.visible).toBe(true);expect(native.position.equals(position)).toBe(true);expect(native.quaternion.equals(orientation)).toBe(true);
  sphere.geometry.dispose();sphere.material.dispose();part.geometry.dispose();part.material.dispose();
 });
});
