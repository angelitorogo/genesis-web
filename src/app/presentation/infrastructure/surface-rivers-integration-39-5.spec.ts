import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {buildRiverNetwork395,riverAlbedo395,type RiverClimate395} from './surface-rivers-39-5';
import {attachMetroPavementR8} from './surface-metropolis-pavement-hf6f-r8-39';
import {metroLayoutHF6f} from './surface-metropolis-hf6f-r1-39';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';
const climate:RiverClimate395={surfaceLiquidWaterCoverageFraction01:.2,hasPersistentSurfaceLiquidWater:true,meanSurfaceTemperatureKelvin:285,retainedSurfacePressurePascal:100000,waterVaporFraction01:.12};
const env:Colsurf3Environment={moon:false,surfaceStyle:'ROCKY',iceCoverage01:0,baseColorHex:'#947e6a',temperatureKelvin:285,pressurePascal:100000,function:'RECONSTRUCTION'};
describe('GENESIS 39.5 — local rendered bed and water contact',()=>{
 it('excavates the local bed, restores clean ground albedo and exposes the clipped water height to infrastructure',()=>{
  const span=32,width=span+1,height=16,mask=new Uint8Array(width*height).fill(5),elevation=new Float32Array(span*height);
  for(let y=0;y<height;y++)for(let x=0;x<span;x++){
   if(y<2||y>13)mask[y*width+x]=1;
   elevation[y*span+x]=.32+.09*Math.min(y,15-y)+.025*Math.cos(x/span*Math.PI*2);
  }
  for(let y=0;y<height;y++)mask[y*width+span]=mask[y*width]!;
  const network=buildRiverNetwork395({width,height,surfaceClassMask:mask,elevation},climate)!;
  const reach=network.reaches.find(r=>Math.floor(r.from/span)>4&&Math.floor(r.from/span)<11)!;
  const u=(reach.from%span)/span,v=(Math.floor(reach.from/span)+.5)/height,lon=u*2*Math.PI,lat=(v-.5)*Math.PI;
  const direction=new THREE.Vector3(-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon));
  const root=new THREE.Group(),site=new THREE.Group();site.position.copy(direction);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
  const clean=new Uint8Array(width*height*4).fill(160),restore:number[]=[];
  const painted=riverAlbedo395(clean,width,height,network,undefined,restore);
  const texture=new THREE.DataTexture(painted,width,height);texture.flipY=false;
  texture.userData['genesisAqua1ClassAtlas']={width,height,mask};
  const material=new THREE.MeshStandardMaterial({map:texture}),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),material);root.add(site,sphere);root.updateMatrixWorld(true);
  const before=attachColsurf6NativePatch(sphere,site,.0002,1,81,env,true)!;
  const previousGround=before.sampleSurfaceAt(0,0)!.height;before.dispose();
  texture.userData['genesisRiverNetwork395']=network;texture.userData['genesisRiverGroundRestore395']=Uint32Array.from(restore);
  const patch=attachColsurf6NativePatch(sphere,site,.0002,1,81,env,true)!;
  try{
   expect(patch).not.toBeNull();const waterMesh=patch.river395??patch.aqua?.water;expect(waterMesh).toBeDefined();
   expect(waterMesh!.mesh.geometry.getIndex()!.count).toBeGreaterThan(0);
   expect(patch.terrain.material.map).not.toBe(texture);
   expect((patch.terrain.material.map!.image as {data:Uint8Array}).data).toEqual(clean);
   const ground=patch.sampleSurfaceAt(0,0)!.height,water=patch.sampleWaterAt39!(0,0);
   expect(water).not.toBeNull();expect(water!).toBeGreaterThan(ground);expect(ground).toBeLessThan(previousGround);
   const pos=waterMesh!.mesh.geometry.getAttribute('position');expect(pos.count).toBeGreaterThan(0);
   expect(waterMesh!.mesh.frustumCulled).toBe(false);
   expect(waterMesh!.mesh.geometry.getAttribute('aquaRiverR10').count).toBe(pos.count);
   const metrics=patch.terrain.userData['riverPerformanceHF1'];expect(metrics.refinedVertices).toBeLessThanOrEqual(16000);expect(metrics.vertices).toBe(patch.terrain.geometry.getAttribute('position').count);
   expect(patch.sampleSurfaceAt(0,0)!.height).toBe(ground);expect(patch.sampleWaterAt39!(0,0)).toBe(water);
  }finally{patch?.dispose();expect(site.getObjectByName('GENESIS 39.5 superficie fluvial')).toBeUndefined();sphere.geometry.dispose();material.dispose();texture.dispose();}
 },15000);
 it('joins a river mouth to the existing basin in one clipped mesh and reports both water contacts',()=>{
  const span=64,width=span+1,height=32,mask=new Uint8Array(width*height).fill(5),elevation=new Float32Array(span*height);
  for(let y=0;y<height;y++)for(let x=0;x<span;x++){
   if(y<4||y>=28)mask[y*width+x]=1;
   elevation[y*span+x]=.32+.58*Math.min(y,height-1-y)/(height/2)+.04*Math.cos(x/span*Math.PI*2);
  }
  for(let y=0;y<height;y++)mask[y*width+span]=mask[y*width]!;
  const network=buildRiverNetwork395({width,height,surfaceClassMask:mask,elevation},climate)!;
  const reach=network.reaches.find(r=>network.downstream[r.to]!<0)!;
  const directionAt=(id:number)=>{const u=(id%span)/span,v=(Math.floor(id/span)+.5)/height,lon=u*2*Math.PI,lat=(v-.5)*Math.PI;
   return new THREE.Vector3(-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon));};
  const direction=directionAt(reach.from),root=new THREE.Group(),site=new THREE.Group();site.position.copy(direction);
  site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
  const texture=new THREE.DataTexture(new Uint8Array(width*height*4).fill(160),width,height);texture.flipY=false;
  texture.userData['genesisAqua1ClassAtlas']={width,height,mask};texture.userData['genesisRiverNetwork395']=network;
  const material=new THREE.MeshStandardMaterial({map:texture}),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),material);root.add(site,sphere);root.updateMatrixWorld(true);
  const patch=attachColsurf6NativePatch(sphere,site,.0002,1,81,env,true)!;
  try{
   expect(patch.aqua).toBeDefined();expect(patch.river395).toBeUndefined();
   expect(patch.aqua!.water.mesh.geometry.getIndex()!.count).toBeGreaterThan(0);
   expect(patch.sampleWaterComponents395!(0,0).river).not.toBeNull();
   const mouth=site.worldToLocal(directionAt(reach.to)),contact=patch.sampleWaterComponents395!(mouth.x,mouth.z);
   expect(contact.basin).not.toBeNull();expect(contact.river).toBeNull();
  }finally{patch?.dispose();sphere.geometry.dispose();material.dispose();texture.dispose();}
 },15000);
 it('restores metropolitan street bands above a river without filling the whole wet parcel',()=>{
  const group=new THREE.Group(),centre:UrbanDirectionHF5=[1,0,0],layout=metroLayoutHF6f(centre,8,'CORE','VERY_ADVANCED_HUMANOID');
  const point=(d:UrbanDirectionHF5)=>new THREE.Vector3(d[2],d[0]-1,d[1]);
  const contact=(x:number)=>Math.abs(x)<.00015?{ground:0,water:.0001,riverWater395:.0001,basinWater395:null}:{ground:0,water:null};
  const binding=attachMetroPavementR8(group,layout,layout.buildings,1,point,contact,d=>new THREE.Vector3(...d));
  try{
   expect(binding).not.toBeNull();expect(binding!.mesh.userData['riverDeckQuads395']).toBeGreaterThan(0);
   const pos=binding!.mesh.geometry.getAttribute('position'),index=binding!.mesh.geometry.getIndex()!;
   let wetVertices=0;
   for(let i=0;i<index.count;i++){const j=index.getX(i);if(Math.abs(pos.getX(j))<.0001499){wetVertices++;expect(pos.getY(j)).toBeGreaterThan(.0001);}}
   expect(wetVertices).toBeGreaterThan(0);
  }finally{binding?.dispose();}expect(group.children).toHaveLength(0);
 },15000);
 it('rejects land buildings across the continuous fluvial bank and retains bridge decks above water',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[
   {id:'a',kind:'CORE',latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8},
   {id:'b',kind:'SECONDARY',latitudeRadians:0,longitudeRadians:.008,sourcePixelX:2,sourcePixelY:1,brightness:200,seedUint32:9}],links:[{from:0,to:1}]};
  const contact=(_x:number,z:number,building?:boolean)=>{
   const signed=Math.abs(z-.003)-.0006,wet=signed<0;
   return {ground:wet?-.0003:0,water:wet?-.0001:null,riverWater395:wet?-.0001:null,basinWater395:null,...(building?{riverBankClearance395:signed-.00008}:{})};
  };
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,null,[],[],contact);
  try{
   expect(binding.count).toBeGreaterThan(0);
   const layer=site.children[0]!;
   expect(layer.getObjectByName('39.5 slender river building supports')).toBeUndefined();
   const buildings=layer.children.filter((o):o is THREE.InstancedMesh=>o instanceof THREE.InstancedMesh&&o.name.startsWith('HF6f-R1 metropolis '));
   for(const mesh of buildings){mesh.geometry.computeBoundingBox();const b=mesh.geometry.boundingBox!;
    for(let i=0;i<mesh.count;i++){const m=new THREE.Matrix4();mesh.getMatrixAt(i,m);const box=b.clone().applyMatrix4(m);
     expect(box.max.z<=.0024||box.min.z>=.0036).toBe(true);}
   }
   const bridge=layer.getObjectByName('HF5 supported bridge decks');expect(bridge).toBeInstanceOf(THREE.Mesh);
   expect(layer.getObjectByName('39.5-R8 river bridge fascia')).toBeInstanceOf(THREE.Mesh);
   expect(layer.getObjectByName('39.5-R10 river bridge abutments')).toBeInstanceOf(THREE.InstancedMesh);
   expect(layer.getObjectByName('HF5 bridge supports')).toBeInstanceOf(THREE.InstancedMesh);
   if(!(bridge instanceof THREE.Mesh))throw new Error('Missing river bridge');
   const pos=bridge.geometry.getAttribute('position');let wetVertices=0;
   for(let i=0;i<pos.count;i++)if(Math.abs(pos.getZ(i)-.003)<.0006){wetVertices++;expect(pos.getY(i)).toBeGreaterThan(-.0001);}
   expect(wetVertices).toBeGreaterThan(0);
  }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 },15000);

});

describe('GENESIS 39.5-R11 · dry-bank bridges',()=>{
 it('spans the entire incised valley on main and secondary roads, keeping the deck above water and the dry banks',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const dir=(a:number):UrbanDirectionHF5=>[Math.cos(a),0,Math.sin(a)];
  const network={nodes:[dir(0),dir(.006)],edges:[{from:0,to:1,kind:'MAIN' as const,original:true}],secondaryHF6h:[{a:dir(.006),b:dir(.012),kind:'LOCAL' as const}]};
  const contact=(_x:number,z:number,bank?:boolean)=>{const d=Math.min(Math.abs(z-.003),Math.abs(z-.009)),river=d<.0004;
   return {ground:-.0008*Math.max(0,1-d/.0011),water:river?-.00035:null,riverWater395:river?-.00035:null,basinWater395:null,...(bank?{riverBankClearance395:d-.0005,riverBridgeClearanceR11:d-.0011}:{})};};
  const binding=attachSurfaceSettlements39(site,sphere,1,.0001,null,null,null,[],[],contact,null,undefined,network);
  try{const layer=site.children[0]!;
   for(const [name,z] of [['HF5 supported bridge decks',.003],['HF6h secondary supported bridge decks',.009]] as const){
    const mesh=layer.getObjectByName(name);expect(mesh).toBeInstanceOf(THREE.Mesh);if(!(mesh instanceof THREE.Mesh))throw new Error(name);
    const p=mesh.geometry.getAttribute('position');let middle=0;
    for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-z)<.0004){middle++;expect(p.getY(i)).toBeGreaterThan(-.00006);}
    expect(middle).toBeGreaterThan(0);
   }
   expect(layer.userData['riverBridgeDiagnosticsR11'].main).toBeGreaterThan(0);expect(layer.userData['riverBridgeDiagnosticsR11'].secondary).toBeGreaterThan(0);
   const perf=layer.userData['riverPerformanceHF1'];expect(perf.roadOutputVertices).toBeLessThan(perf.roadInputVertices);
   expect(perf.contactMisses).toBeLessThanOrEqual(perf.contactRequests);
   const main=layer.getObjectByName('HF5 supported bridge decks') as THREE.Mesh;
   const gain=main.geometry.getAttribute('hfRoadNight') as THREE.BufferAttribute;
   const camera=new THREE.PerspectiveCamera();camera.position.set(0,1,0);
   const night=[{x:-1,y:0,z:0,weight01:1}];binding.update(night,camera);const version=gain.version;
   camera.position.z=.01;binding.update(night,camera);expect(gain.version).toBe(version);
   binding.update([{x:1,y:0,z:0,weight01:1}],camera);expect(gain.version).toBeGreaterThan(version);
  }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 },15000);
});
