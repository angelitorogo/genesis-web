import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {surfaceLightCatalog39} from './surface-settlement-catalog-39';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
const key='0:1:2:3:PLANET:-';
function fixture(){
 const width=1024,height=512,rgba=new Uint8Array(width*height*4),cityRgbaHF4g=rgba.slice();
 for(const [x,city] of [[490,true],[535,true],[460,false],[10,true]] as const){rgba[(255*width+x)*4]=240;if(city)cityRgbaHF4g[(255*width+x)*4]=240;}
 const atlas:Vida38DayUrbanRaster386a={width,height,rgba,cityRgbaHF4g};
 const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:key,clusters:[],links:[],lightAnchors39:surfaceLightCatalog39(key,atlas)};
 return {plan,atlas};
}
describe('HF6e · realization of formerly empty atlas anchors',()=>{
 for(const radius of [1,.08])it(`builds only supported land micro-sites at R=${radius}, reuses instancing and preserves the night curve`,()=>{
  const {plan,atlas}=fixture(),root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
  root.add(site,old,sphere);site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  let queries=0;
  const binding=attachSurfaceSettlements39(site,sphere,radius,radius*.0001,plan,atlas,old,[],[],(_x,z)=>{queries++;return {ground:0,water:z<0?radius*.002:null};},null,undefined,{nodes:[],edges:[]});
  try{
   const layer=site.children[0]!,diag=layer.userData['hf6eMicroCoverage'];
   expect(diag.candidates).toBe(2);expect(diag.built).toBe(1);expect(diag.rejected).toBe(1);expect(binding.count).toBe(1);expect(queries).toBeLessThanOrEqual(18);
   expect(layer.getObjectByName('HF5 inter-settlement roads')).toBeUndefined();
   expect(layer.getObjectByName('HF5 local streets')).toBeUndefined();
   const lights=layer.getObjectByName('HF6 windows');if(!(lights instanceof THREE.InstancedMesh))throw new Error('Missing micro-site emission');
   expect(lights.count).toBe(1);const camera=new THREE.PerspectiveCamera(),color=new THREE.Color();
   binding.update([{x:-1,y:0,z:0,weight01:1}],camera);lights.getColorAt(0,color);const night=color.r+color.g+color.b;
   binding.update([{x:1,y:0,z:0,weight01:1}],camera);lights.getColorAt(0,color);expect(night).toBeGreaterThan((color.r+color.g+color.b)*10);
   binding.update([{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0}],camera);lights.getColorAt(0,color);expect(color.r+color.g+color.b).toBeCloseTo(night,5);
  }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
  expect(old.visible).toBe(true);expect(site.children).toHaveLength(0);
 });
});
