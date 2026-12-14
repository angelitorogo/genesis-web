import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {METRO_R8_HAZE_NAME,METRO_R8_HAZE_HEIGHTS,METRO_R8_HAZE_CITY_LIMIT} from './surface-metropolis-street-haze-hf6f-r8-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';

const plan=(kind:'CORE'|'LOCAL'):Vida38DayUrbanPlan386a=>({revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[{id:'one',kind,latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:8}],links:[]});
function fixture(kind:'CORE'|'LOCAL',atmosphere:boolean,wet=false){
 const root=new THREE.Group(),site=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
 root.add(site,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
 const binding=attachSurfaceSettlements39(site,sphere,1,.0001,plan(kind),null,null,[],[],()=>({ground:0,water:wet ? .001 : null}),null,undefined,undefined,atmosphere);
 return {site,binding,dispose(){binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}};
}
describe('GENESIS 39.4-HF6f-R8-HF1 · low metropolitan street haze',()=>{
 it('reuses supported pavement, shares local astronomical exposure and releases its own resources',()=>{
  const f=fixture('CORE',true);
  try{
   const layer=f.site.children[0]!,h=layer.getObjectByName(METRO_R8_HAZE_NAME),p=layer.getObjectByName('HF6f-R8 metropolitan streets and blocks');
   if(!(h instanceof THREE.Mesh)||!(h.geometry instanceof THREE.InstancedBufferGeometry)||!(h.material instanceof THREE.ShaderMaterial)||!(p instanceof THREE.Mesh))throw new Error('Missing street haze or pavement');
   expect(h.geometry.instanceCount).toBe(METRO_R8_HAZE_HEIGHTS.length);
   expect(h.geometry.getAttribute('position').array).toEqual(p.geometry.getAttribute('position').array);
   expect(h.geometry.getAttribute('position')).not.toBe(p.geometry.getAttribute('position'));
   expect(h.geometry.getIndex()!.array).toEqual(p.geometry.getIndex()!.array);
   expect(h.material.depthTest).toBe(true);expect(h.material.depthWrite).toBe(false);expect(h.material.transparent).toBe(true);
   expect(h.visible).toBe(false);expect(f.binding.count).toBe(240);
   const cam=new THREE.PerspectiveCamera(),mat=h.material,night=()=>mat.uniforms['uMetroR8Night']!.value as THREE.Vector4;
   f.binding.update([{x:-1,y:0,z:0,weight01:1}],cam);expect(h.visible).toBe(true);expect(night().toArray()).toEqual([1,1,1,1]);
   f.binding.update([{x:1,y:0,z:0,weight01:1}],cam);expect(h.visible).toBe(false);expect(night().toArray()).toEqual([0,0,0,0]);
   f.binding.update([{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0}],cam);expect(h.visible).toBe(true);
   f.binding.update([{x:-1,y:0,z:0,weight01:1},{x:1,y:0,z:0,weight01:1}],cam);expect(h.visible).toBe(false);
   let geometryDisposed=false,materialDisposed=false;h.geometry.addEventListener('dispose',()=>{geometryDisposed=true;});h.material.addEventListener('dispose',()=>{materialDisposed=true;});
   f.binding.dispose();expect(geometryDisposed).toBe(true);expect(materialDisposed).toBe(true);expect(f.site.children).toHaveLength(0);
  }finally{f.dispose();}
 });
 it('does not allocate haze in vacuum, small settlements or fully wet terrain',()=>{
  for(const [kind,atmosphere,wet] of [['CORE',false,false],['LOCAL',true,false],['CORE',true,true]] as const){
   const f=fixture(kind,atmosphere,wet);
   try{expect(f.site.getObjectByName(METRO_R8_HAZE_NAME)).toBeUndefined();}finally{f.dispose();}
  }
  expect(METRO_R8_HAZE_CITY_LIMIT).toBe(4);
 });
});
