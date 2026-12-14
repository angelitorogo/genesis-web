import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {surfaceLightCatalog39,surfaceLightDetail39,surfaceLightDirection39,surfaceArtificialNight39} from './surface-settlement-catalog-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {buildVida38DayUrbanPlan386a,type Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';
import {buildSystemScenePlanetNightLightsV1} from '../system/system-scene-planet-night-lights-visciv1';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';
const key='0:1:2:3:PLANET:-';
const atlas=()=>buildSystemScenePlanetNightLightsV1({width:256,height:128,landMask:new Uint8Array(129*64).fill(1),maskWidth:129,maskHeight:64,seedUint32:837,tier:'VERY_ADVANCED'});
const plan:Vida38InfrastructurePlan386={revision:'VIDA.38.6/physical-infrastructure/v1',id:'native',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:key,seedUint32:2,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,form:'MODULAR_CITY',scale:'LARGE',tier:'VERY_ADVANCED',lineage:'HUMANOID',habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null};
describe('39.4-HF1 · settlement and rendered ground parity',()=>{
 it('shares all significant canonical pixels, without modifying the atlas',()=>{
  const a=atlas(),bytes=a.rgba.slice(),p=buildVida38DayUrbanPlan386a([plan],a)!;
  const catalog=surfaceLightCatalog39(key,a);expect(catalog.length).toBeGreaterThan(0);
  expect(p.lightAnchors39).toEqual(catalog);expect(a.rgba).toEqual(bytes);
  const pixels=new Set(catalog.map(c=>`${c.x}/${c.y}`));
  for(const c of p.clusters)expect(pixels.has(`${c.sourcePixelX}/${c.sourcePixelY}`)).toBe(true);
  expect(buildVida38DayUrbanPlan386a([{...plan,tier:'PRIMITIVE'}],a)).toBeNull();
 });
 it('keeps global positions independent of the selected parcel and handles the seam',()=>{
  const a=atlas(),c=surfaceLightCatalog39(key,a)[0]!;
  expect(surfaceLightDetail39(c,a.width,a.height)).toEqual(surfaceLightDetail39(c,a.width,a.height));
  const x=surfaceLightDirection39(.2,-Math.PI),y=surfaceLightDirection39(.2,Math.PI);
  expect(Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])).toBeLessThan(1e-12);
 });
 it('natural light and eclipses only alter artificial intensity',()=>{
  const up=[0,1,0];expect(surfaceArtificialNight39(up,[{x:0,y:1,z:0}])).toBe(0);
  expect(surfaceArtificialNight39(up,[{x:0,y:-1,z:0}])).toBe(1);
  expect(surfaceArtificialNight39(up,[{x:0,y:1,z:0,directTransmissionHF14:0}])).toBe(1);
  expect(surfaceArtificialNight39(up,[{x:0,y:-1,z:0},{x:0,y:1,z:0}])).toBe(0);
 });
 it('materializes a fixed cluster on the actual terrain and restores the orbital group',()=>{
  const scene=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group();
  const sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  scene.add(sphere,site,old);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;scene.updateMatrixWorld(true);
  const p:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:key,clusters:[{id:'one',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8}],links:[]};
  const contact=(x:number,z:number)=>({ground:.0002*x+.0001*z,water:null});
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,p,null,old,[],[],contact);
  expect(binding.count).toBeGreaterThan(0);expect(old.visible).toBe(false);
  const layer=site.children[0]!;
  // R8 adds ordinary pavement meshes before the instanced building buckets.
  // Select all actual metropolitan buildings, not the first scene child.
  const buildings=layer.children.filter((o):o is THREE.InstancedMesh=>o instanceof THREE.InstancedMesh&&o.name.startsWith('HF6f-R1 metropolis '));
  expect(buildings.length).toBeGreaterThan(0);
  expect(buildings.reduce((n,b)=>n+b.count,0)).toBe(binding.count);
  for(const blocks of buildings)for(let i=0;i<blocks.count;i++){const m=new THREE.Matrix4();blocks.getMatrixAt(i,m);for(const x of [-.5,.5])for(const z of [-.5,.5]){const v=new THREE.Vector3(x,-.5,z).applyMatrix4(m);expect(v.y+1e-8).toBeGreaterThanOrEqual(contact(v.x,v.z).ground);}}
  binding.update([{x:1,y:0,z:0,weight01:1}],new THREE.PerspectiveCamera());
  binding.dispose();expect(old.visible).toBe(true);expect(site.children).toHaveLength(0);
  const wet=attachSurfaceSettlements39(site,sphere,1,.0001,p,null,old,[],[],()=>({ground:0,water:.001}));
  expect(wet.count).toBe(0);wet.dispose();sphere.geometry.dispose();sphere.material.dispose();
 });
});
