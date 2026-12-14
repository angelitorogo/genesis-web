import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {attachMetroPavementR8} from './surface-metropolis-pavement-hf6f-r8-39';
import {metroSkywaysR8,attachMetroSkywaysR8} from './surface-metropolis-skyway-hf6f-r8-39';
import {metroLayoutHF6f} from './surface-metropolis-hf6f-r1-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';
import type {UrbanDirectionHF5} from './surface-urban-network-hf5-39';
const name='HF6f-R8 metropolitan streets and blocks';
function fixture(kind:'CORE'|'LOCAL'|'SECONDARY',brightness=300):Vida38DayUrbanPlan386a{
 return {revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[{id:'one',kind,latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness,seedUint32:8}],links:[]};
}
describe('GENESIS R8 · actual surface integration and isolation',()=>{
 it('adds paved streets only to metropolitan cities, uses the astronomical night value and disposes resources',()=>{
  for(const kind of ['CORE','LOCAL','SECONDARY'] as const){
   const root=new THREE.Group(),site=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
   root.add(site,surface);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
   const binding=attachSurfaceSettlements39(site,surface,1,.0001,fixture(kind,kind==='SECONDARY'?150:300),null,null,[],[],()=>({ground:0,water:null}));
   try{
    const layer=site.children[0]!,p=layer.getObjectByName(name);
    if(kind==='CORE'){
     expect(binding.count).toBe(240);expect(p).toBeInstanceOf(THREE.Mesh);
     if(!(p instanceof THREE.Mesh))throw new Error('R8 pavement missing');
     expect(p.geometry.getAttribute('position').count).toBeGreaterThan(0);expect(p.geometry.getIndex()!.count).toBeGreaterThan(0);
     const camera=new THREE.PerspectiveCamera();
     binding.update([{x:-1,y:0,z:0,weight01:1}],camera);expect(p.userData['hf6fR8Night']).toBeCloseTo(1,6);
     binding.update([{x:1,y:0,z:0,weight01:1}],camera);expect(p.userData['hf6fR8Night']).toBeCloseTo(0,6);
     binding.update([{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0}],camera);expect(p.userData['hf6fR8Night']).toBeCloseTo(1,6);
    }else{expect(p).toBeUndefined();if(kind==='LOCAL')expect(binding.count).toBe(5);}
   }finally{binding.dispose();surface.geometry.dispose();surface.material.dispose();}
   expect(site.children).toHaveLength(0);
  }
 });
 it('never draws pavement over known water or unsupported terrain',()=>{
  const group=new THREE.Group(),centre:UrbanDirectionHF5=[1,0,0],layout=metroLayoutHF6f(centre,8,'CORE','VERY_ADVANCED_HUMANOID');
  const point=(d:UrbanDirectionHF5)=>new THREE.Vector3(d[2],d[0]-1,d[1]);
  const p=attachMetroPavementR8(group,layout,layout.buildings,1,point,(x)=>({ground:0,water:x>.00001?.001:null}),d=>new THREE.Vector3(...d));
  try{expect(p).not.toBeNull();const pos=p!.mesh.geometry.getAttribute('position'),index=p!.mesh.geometry.getIndex()!;
   for(let i=0;i<index.count;i++)expect(pos.getX(index.getX(i))).toBeLessThanOrEqual(.000010001);
  }finally{p?.dispose();}expect(group.children).toHaveLength(0);
  expect(attachMetroPavementR8(group,layout,layout.buildings,1,point,()=>null,d=>new THREE.Vector3(...d))).toBeNull();
 });
 it('connects actual neighboring towers at a supported shared height, with bounded night emission',()=>{
  const centre:UrbanDirectionHF5=[1,0,0],layout=metroLayoutHF6f(centre,8,'CORE','VERY_ADVANCED_HUMANOID'),spacing=layout.spacing;
  const source=layout.buildings[0]!;
  const endpoints=[0,1].map(i=>({building:{...source,id:i,x:(i+.5)*spacing,y:.5*spacing,shape:'CROWN' as const},base:new THREE.Vector3((i+.5)*spacing,0,.5*spacing),top:new THREE.Vector3((i+.5)*spacing,.001,.5*spacing)}));
  const ways=metroSkywaysR8(endpoints,spacing,1,new THREE.Vector3(0,-1,0),()=>({ground:0,water:null}),24);
  expect(ways).toHaveLength(1);
  expect(metroSkywaysR8(endpoints,spacing,1,new THREE.Vector3(0,-1,0),()=>null,24)).toHaveLength(0);
  expect(metroSkywaysR8(endpoints,spacing,1,new THREE.Vector3(0,-1,0),()=>({ground:0,water:null}),0)).toHaveLength(0);
  const group=new THREE.Group(),binding=attachMetroSkywaysR8(group,ways);
  try{const mesh=group.children[0] as THREE.InstancedMesh;expect(mesh.count).toBe(1);
   binding!.update(()=>1);expect(mesh.geometry.getAttribute('hfMetroSkyNight').getX(0)).toBe(1);
   binding!.update(()=>0);expect(mesh.geometry.getAttribute('hfMetroSkyNight').getX(0)).toBe(0);
  }finally{binding?.dispose();}expect(group.children).toHaveLength(0);
 });

});
