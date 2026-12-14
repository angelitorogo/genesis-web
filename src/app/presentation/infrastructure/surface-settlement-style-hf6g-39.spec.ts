import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {settlementShapeHF6g,settlementTemplateHF6g,settlementSeedHF6g,patchSettlementVertexHF6g,patchSettlementFragmentHF6g,type SettlementShapeHF6g} from './surface-settlement-style-hf6g-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {urbanBuildingsHF5,type UrbanCivilizationProfileHF6} from './surface-urban-network-hf5-39';
import {surfaceLightDirection39} from './surface-settlement-catalog-39';
import type {Vida38DayUrbanPlan386a} from './vida38-day-urban-38-6a';
const profiles:UrbanCivilizationProfileHF6[]=['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID'];
const shapes:SettlementShapeHF6g[]=['RESIDENCE','TERRACES','HUB','TOWER','SPIRE','HIVE'];
const local={id:'local',kind:'LOCAL' as const,latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:150,seedUint32:8};
const centre=surfaceLightDirection39(0,0);
const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[local],links:[]};
function fixture(radius=1){
 const root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(radius,16,12),new THREE.MeshStandardMaterial());
 root.add(site,old,sphere);site.position.set(radius,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
 return {site,old,sphere};
}
const meshes=(layer:THREE.Object3D,prefix:string)=>layer.children.filter((o):o is THREE.InstancedMesh=>o instanceof THREE.InstancedMesh&&o.name.startsWith(prefix));
describe('HF6g · restyle only existing small settlements',()=>{
 it('has deterministic, bounded, nondegenerate architectural templates for six families',()=>{
  for(const profile of profiles){
   const silhouettes=new Set<string>();
   for(const shape of shapes){
    const t=settlementTemplateHF6g(shape,profile);expect(t).toEqual(settlementTemplateHF6g(shape,profile));
    expect(t.positions.length).toBe(t.colors.length);expect(t.positions.length).toBe(t.emissionUV.length);
    expect(t.positions.length%9).toBe(0);expect(t.positions.length/9).toBeLessThan(400);
    expect(t.positions.every(v=>Number.isFinite(v)&&Math.abs(v)<=.500001)).toBe(true);
    expect(t.colors.every(v=>Number.isFinite(v)&&v>=0&&v<=1)).toBe(true);
    expect(t.emissionUV.every(Number.isFinite)).toBe(true);
    for(let i=0;i<t.positions.length;i+=9){
     const a=new THREE.Vector3().fromArray(t.positions,i),b=new THREE.Vector3().fromArray(t.positions,i+3),c=new THREE.Vector3().fromArray(t.positions,i+6);
     expect(b.sub(a).cross(c.sub(a)).lengthSq()).toBeGreaterThan(1e-14);
    }
    const ys=t.positions.filter((_,i)=>i%3===1);expect(Math.min(...ys)).toBe(-.5);expect(Math.max(...ys)).toBe(.5);
    silhouettes.add(JSON.stringify(t.positions));
   }
   expect(silhouettes.size).toBe(shapes.length);
  }
  expect(settlementShapeHF6g('PORT',1)).toBeNull();expect(settlementShapeHF6g('PLATFORM',1)).toBeNull();
  for(let i=0;i<64;i++){expect(settlementSeedHF6g(i)).toBe(settlementSeedHF6g(i));expect(settlementSeedHF6g(i)).toBeGreaterThanOrEqual(0);expect(settlementSeedHF6g(i)).toBeLessThan(1);}
  expect(new Set(Array.from({length:64},(_,i)=>settlementShapeHF6g('MIDRISE',i))).size).toBe(2);
 });
 it('patches independent facade emission without changing the existing material pipeline',()=>{
  expect(patchSettlementVertexHF6g('#include <begin_vertex>')).toContain('vHfSettlementNight=hfSettlementNight');
  for(const shape of shapes)for(const very of [false,true]){
   const f=patchSettlementFragmentHF6g('#include <emissivemap_fragment>',shape,very);
   expect(f).toContain('#include <emissivemap_fragment>');expect(f).toContain('totalEmissiveRadiance += hfSettlementEmission()');expect(f).toContain(')*night*step(-0.5,p.z)');
  }
 });
 for(const profile of profiles)it(`preserves every planned building centre and size (${profile})`,()=>{
  const radius=.08,{site,old,sphere}=fixture(radius),tier=profile.startsWith('VERY_')?'VERY_ADVANCED':'ADVANCED',lineage=profile.split('_').at(-1)!;
  const p={...plan,tier} satisfies Vida38DayUrbanPlan386a;
  const before=JSON.stringify(p),network={nodes:[centre],edges:[]};
  const b=attachSurfaceSettlements39(site,sphere,radius,radius*.0001,p,null,old,[],[],()=>({ground:0,water:null}),{tier,lineage},undefined,network);
  try{
   const layer=site.children[0]!,restyled=meshes(layer,'HF6g settlement '),ports=meshes(layer,'HF6 transport/spaceport structures');
   expect(b.count).toBe(5);expect(restyled.length).toBeGreaterThan(0);expect(restyled.length).toBeLessThanOrEqual(6);
   expect([...restyled,...ports].reduce((n,m)=>n+m.count,0)).toBe(b.count);
   expect(meshes(layer,'HF6f-R1 metropolis ')).toHaveLength(0);
   const matrix=new THREE.Matrix4(),scale=new THREE.Vector3(),actual:{base:THREE.Vector3;size:THREE.Vector3}[]=[];
   for(const m of [...restyled,...ports])for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix);scale.setFromMatrixScale(matrix);
    actual.push({base:new THREE.Vector3(0,-.5,0).applyMatrix4(matrix),size:scale.clone()});
   }
   for(const expected of urbanBuildingsHF5(centre,local.seedUint32,.00055,5,profile)){
    const anchor=site.worldToLocal(sphere.localToWorld(new THREE.Vector3(...expected.direction).multiplyScalar(radius)));
    expect(actual.some(v=>Math.hypot(v.base.x-anchor.x,v.base.z-anchor.z)<radius*1e-7&&Math.abs(v.size.x-radius*expected.width)<radius*1e-7&&Math.abs(v.size.z-radius*expected.depth)<radius*1e-7&&Math.abs(v.size.y-radius*.00055*expected.heightFactor)<radius*1e-7)).toBe(true);
   }
   const camera=new THREE.PerspectiveCamera();
   const check=(night:number)=>{for(const m of restyled){const g=m.geometry.getAttribute('hfSettlementNight');expect(g.count).toBe(m.count);for(let i=0;i<g.count;i++)expect(g.getX(i)).toBeCloseTo(night,5);}};
   b.update([{x:-1,y:0,z:0,weight01:1}],camera);check(1);
   b.update([{x:-1,y:0,z:0,weight01:1},{x:1,y:0,z:0,weight01:1}],camera);check(0);
   b.update([{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0}],camera);check(1);
   expect(JSON.stringify(p)).toBe(before);expect(layer.getObjectByName('HF5 inter-settlement roads')).toBeUndefined();
  }finally{b.dispose();sphere.geometry.dispose();sphere.material.dispose();}
  expect(old.visible).toBe(true);expect(site.children).toHaveLength(0);
 });
 it('leaves the R8 city and its inter-settlement road byte-equivalent when a local site is present',()=>{
  const core={...local,id:'core',kind:'CORE' as const,brightness:300},small={...local,longitudeRadians:.024,sourcePixelX:2};
  const network={nodes:[centre,surfaceLightDirection39(0,.024)],edges:[{from:0,to:1,kind:'MAIN' as const,original:true}]};
  const render=(withLocal:boolean)=>{
   const {site,old,sphere}=fixture();
   const b=attachSurfaceSettlements39(site,sphere,1,.0001,{...plan,clusters:withLocal?[core,small]:[core]},null,old,[],[],()=>({ground:0,water:null}),{tier:'VERY_ADVANCED',lineage:'HUMANOID'},undefined,network);
   try{
    const layer=site.children[0]!,road=layer.getObjectByName('HF5 inter-settlement roads');
    if(!(road instanceof THREE.Mesh))throw new Error('Missing canonical main road');
    const metro=meshes(layer,'HF6f-R1 metropolis ').map(m=>({name:m.name,count:m.count,matrices:Array.from(m.instanceMatrix.array),vertices:Array.from(m.geometry.getAttribute('position').array)}));
    expect(metro.length).toBeGreaterThan(0);
    expect(meshes(layer,'HF6g settlement ').length>0).toBe(withLocal);
    return {metro,road:Array.from(road.geometry.getAttribute('position').array),coverage:layer.userData['hf3RoadCoverage'],count:b.count};
   }finally{b.dispose();sphere.geometry.dispose();sphere.material.dispose();}
  };
  const a=render(false),b=render(true);
  expect(b.metro).toEqual(a.metro);expect(b.road).toEqual(a.road);expect(b.coverage).toEqual(a.coverage);expect(b.count-a.count).toBe(5);
 });
 it('does not realize unsupported/wet settlements or leave access roads to them',()=>{
  const {site,old,sphere}=fixture();const b=attachSurfaceSettlements39(site,sphere,1,.0001,plan,null,old,[],[],()=>({ground:0,water:.001}));
  try{expect(b.count).toBe(0);expect(meshes(site.children[0]!,'HF6g settlement ')).toHaveLength(0);expect(site.children[0]!.getObjectByName('HF5 local streets')).toBeUndefined();}
  finally{b.dispose();sphere.geometry.dispose();sphere.material.dispose();}
 });
});
