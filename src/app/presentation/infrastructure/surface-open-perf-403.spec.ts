import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {SurfaceContactCache403,surfaceTriangleHeight403} from './surface-open-perf-403';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {surfaceRelativeMatrix403} from './surface-aerial-envelope-three-39';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';

describe('GENESIS 40.3-PERF.1',()=>{
 it('retains exact contacts, including null, without unbounded growth',()=>{
  const cache=new SurfaceContactCache403<number|null>(4);let calls=0;
  for(let i=0;i<20;i++)expect(cache.get(.1,.2,true,()=>{calls++;return null;})).toBeNull();
  expect(calls).toBe(1);expect(cache.get(.1,.2,false,()=>2)).toBe(2);
  for(let i=0;i<1000;i++)expect(cache.get(i,-i,false,(x,z)=>x-z)).toBe(i*2);
  expect(cache.stats().entries).toBeLessThanOrEqual(16);expect(cache.stats().fullClears).toBe(0);
  expect(surfaceTriangleHeight403(0,2,0,1,5,0,0,6,1,.2,.3)).toBeCloseTo(3.8,12);
 });
 it('keeps the relative transform invariant under shared orbital rotation',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const original=surfaceRelativeMatrix403(sphere,site).elements.slice();root.rotation.set(.2,.8,.5);root.updateMatrixWorld(true);
  expect(surfaceRelativeMatrix403(sphere,site).elements).toEqual(original);sphere.geometry.dispose();sphere.material.dispose();
 });
 it('reopens the real road consumer with identical buffers and fresh night attributes; changed terrain misses',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const dir=(a:number):UrbanDirectionHF5=>[Math.cos(a),0,Math.sin(a)];
  const network={nodes:[dir(0),dir(.006)],edges:[{from:0,to:1,kind:'MAIN' as const,original:true}],secondaryHF6h:[{a:dir(.006),b:dir(.012),kind:'LOCAL' as const}]};
  const guard=new Float32Array([1,2,3]);let queries=0;
  const contact=(_x:number,z:number,bank?:boolean)=>{queries++;const d=Math.min(Math.abs(z-.003),Math.abs(z-.009)),river=d<.0004;
   return {ground:-.0008*Math.max(0,1-d/.0011),water:river?-.00035:null,riverWater395:river?-.00035:null,basinWater395:null,...(bank?{riverBankClearance395:d-.0005,riverBridgeClearanceR11:d-.0011}:{})};};
  const open=()=>attachSurfaceSettlements39(site,sphere,1,.0001,null,null,null,[],[],contact,null,undefined,network,false,{key:'test-perf403:bridge-reopen',guards:[guard]});
  const snapshot=()=>{const layer=site.children[0]!,mesh=layer.getObjectByName('HF5 supported bridge decks') as THREE.Mesh;
   return {perf:layer.userData['riverPerformanceHF1'],p:Array.from(mesh.geometry.getAttribute('position').array),i:Array.from(mesh.geometry.getIndex()!.array),gain:mesh.geometry.getAttribute('hfRoadNight')};};
  let binding=open();try{
   const first=snapshot(),coldQueries=queries;expect(first.perf.roadCacheHit403).toBe(false);expect(first.perf.roadCacheRetained403).toBe(true);expect(first.perf.roadInputRebuilt403).toBeGreaterThan(0);
   binding.dispose();root.rotation.y=.83;root.updateMatrixWorld(true);queries=0;binding=open();const second=snapshot();
   expect(second.perf.roadCacheHit403).toBe(true);expect(second.perf.roadInputRebuilt403).toBe(0);expect(queries).toBeLessThan(coldQueries);expect(second.p).toEqual(first.p);expect(second.i).toEqual(first.i);expect(second.gain).not.toBe(first.gain);
   binding.dispose();guard[0]=4;binding=open();expect(snapshot().perf.roadCacheHit403).toBe(false);
  }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 },15000);
});
