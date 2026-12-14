import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {buildUrbanNetworkHF5,urbanArcHF5,urbanAngleHF5,urbanVisibleArcsHF5,urbanBuildingsHF5,urbanDetailsHF5,urbanDetailRoadsHF5,resolveUrbanCivilizationProfileHF6,type UrbanCivilizationProfileHF6,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';
import {buildUrbanReliefHF4R2,urbanReliefHeightHF4R2} from './surface-urban-relief-hf4r2-39';
import {surfaceLightCatalog39,surfaceLightDirection39} from './surface-settlement-catalog-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
const plan:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[0,.016,.034].map((longitudeRadians,i)=>({id:`city${i}`,kind:i===0?'CORE':'SECONDARY',latitudeRadians:0,longitudeRadians,sourcePixelX:i+1,sourcePixelY:1,brightness:300,seedUint32:8+i})),links:[{from:0,to:1}]};
function checkConnected(g:ReturnType<typeof buildUrbanNetworkHF5>){
 const reached=new Set<number>([0]);for(let i=0;i<g.nodes.length;i++)for(const e of g.edges){if(reached.has(e.from))reached.add(e.to);if(reached.has(e.to))reached.add(e.from);}
 expect(reached.size).toBe(g.nodes.length);
}
describe('39.4-HF6 · civilización-específica y red conectada',()=>{
 it('preserves canonical centres and existing roads and connects isolated native sites and colonies',()=>{
  const extra:UrbanDirectionHF5[]=[[0,1,0],[-1,0,0]];
  const original=JSON.stringify(plan),g=buildUrbanNetworkHF5(plan,null,extra);
  expect(g.nodes.slice(0,3)).toEqual(plan.clusters.map(c=>surfaceLightDirection39(c.latitudeRadians,c.longitudeRadians)));
  expect(g.edges).toContainEqual({from:0,to:1,kind:'MAIN',original:true});checkConnected(g);
  expect(g.edges.filter(e=>e.kind==='MAIN').length).toBeLessThanOrEqual(g.nodes.length-1);
  expect(g).toEqual(buildUrbanNetworkHF5(plan,null,extra));expect(JSON.stringify(plan)).toBe(original);
  checkConnected(buildUrbanNetworkHF5(null,null,extra));
 });
 it('keeps every luminous pixel and perturbs detail inside its own sub-cell, including the seam',()=>{
  const atlas:Vida38DayUrbanRaster386a={width:256,height:128,rgba:new Uint8Array(256*128*4)};
  for(const [x,y] of [[0,64],[254,64],[1,64],[80,40]])atlas.rgba[(y!*256+x!)*4]=240;
  const anchors=surfaceLightCatalog39(plan.bodyStorageKey,atlas),p={...plan,lightAnchors39:anchors};
  const before=atlas.rgba.slice(),g=buildUrbanNetworkHF5(p,atlas);checkConnected(g);expect(g.nodes.length).toBe(7);
  const a=anchors[0]!,detail=urbanDetailsHF5(a,atlas.width,atlas.height);expect(detail).toHaveLength(49);expect(detail).toEqual(urbanDetailsHF5(a,atlas.width,atlas.height));
  expect(urbanDetailRoadsHF5(a,atlas.width,atlas.height).length).toBeGreaterThanOrEqual(49);expect(atlas.rgba).toEqual(before);
  for(const d of detail){expect(Math.abs(d.latitude-a.latitude)).toBeLessThanOrEqual(Math.PI/(atlas.height-1)/2+1e-12);expect(Math.abs(d.longitude-a.longitude)).toBeLessThanOrEqual(Math.PI/(atlas.width-1)+1e-12);}
 });
 it('builds six civilization-specific urban groups with wide, low, tall and transport structures',()=>{
  const profiles:UrbanCivilizationProfileHF6[]=[
   'ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN',
   'VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID',
  ];
  const d:UrbanDirectionHF5=[1,0,0],size=.0011;
  expect(resolveUrbanCivilizationProfileHF6('ADVANCED','reptiliana')).toBe('ADVANCED_REPTILIAN');
  expect(resolveUrbanCivilizationProfileHF6('VERY_ADVANCED','Insectoid')).toBe('VERY_ADVANCED_INSECTOID');
  for(const profile of profiles){
   const b=urbanBuildingsHF5(d,8,size,9,profile);expect(b).toHaveLength(9);
   expect(b).toEqual(urbanBuildingsHF5(d,8,size,9,profile));
   expect(b.some(v=>v.style==='PORT'||v.style==='PLATFORM')).toBe(true);
   expect(new Set(b.map(v=>v.style)).size).toBeGreaterThan(2);
   expect(Math.max(...b.map(v=>v.heightFactor))).toBeGreaterThan(Math.min(...b.map(v=>v.heightFactor))*1.5);
   expect(Math.max(...b.map(v=>v.width))).toBeGreaterThan(Math.min(...b.map(v=>v.width))*1.25);
   if(profile.endsWith('INSECTOID'))expect(b.some(v=>v.style==='HIVE')).toBe(true);
   if(profile.endsWith('REPTILIAN'))expect(b.some(v=>v.style==='LOWRISE'||v.style==='CIVIC')).toBe(true);
   if(profile.endsWith('HUMANOID'))expect(b.some(v=>v.style==='TOWER'||v.style==='SPIRE')).toBe(true);
   for(const v of b){expect(urbanAngleHF5(d,v.direction)).toBeLessThan(3*size);expect(urbanAngleHF5(v.access,v.direction)).toBeGreaterThan(v.width*.5);expect(v.depth).toBeGreaterThan(0);}
  }
 });
 it('flattens new routes, preserves wet beds and handles antipodal endpoints',()=>{
  const g=buildUrbanNetworkHF5(plan,null),keep=buildUrbanReliefHF4R2(plan,null);
  for(const e of g.edges)for(let i=0;i<=50;i++)expect(keep(...urbanArcHF5(g.nodes[e.from]!,g.nodes[e.to]!,i/50))).toBeLessThan(1e-10);
  expect(keep(0,1,0)).toBe(1);expect(urbanReliefHeightHF4R2(5,0,.2)).toBe(5);
  const d=urbanArcHF5([1,0,0],[-1,0,0],.5);expect(Math.hypot(...d)).toBeCloseTo(1,10);
 });
 it('clips distant routes without losing a crossing through the visible area',()=>{
  const a=surfaceLightDirection39(0,-1),b=surfaceLightDirection39(0,1),ranges=urbanVisibleArcsHF5(a,b,[1,0,0]);
  expect(ranges).toHaveLength(1);expect(ranges[0]![0]).toBeGreaterThan(0);expect(ranges[0]![1]).toBeLessThan(1);
  expect(urbanVisibleArcsHF5(a,b,[-1,0,0])).toEqual([]);
 });
 it('renders profile-specific city volumes plus roads and wet crossings, restoring visibility on dispose',()=>{
  const root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group(),surface=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
  root.add(site,old,surface);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
  const binding=attachSurfaceSettlements39(site,surface,1,.0001,plan,null,old,[],[],(_x,z)=>({ground:0,water:z>.006&&z<.010?.0001:null}),{tier:'VERY_ADVANCED',lineage:'INSECTOID'});
  expect(binding.count).toBeGreaterThanOrEqual(360);expect(binding.count).toBeLessThanOrEqual(392);const layer=site.children[0]!;
  for(const name of ['HF6f-R1 metropolis PORT','HF6f-R1 metropolis HIVE','HF5 inter-settlement roads','HF6f-R8 metropolitan streets and blocks','HF5 supported bridge decks','HF5 bridge supports'])expect(layer.getObjectByName(name)).toBeDefined();
  const mesh=layer.getObjectByName('HF5 supported bridge decks') as THREE.Mesh;
  const pos=mesh.geometry.getAttribute('position');for(let i=0;i<pos.count;i++)if(pos.getZ(i)>.00601&&pos.getZ(i)<.00999)expect(pos.getY(i)).toBeGreaterThan(.0001);
  binding.dispose();expect(old.visible).toBe(true);expect(site.children).toHaveLength(0);surface.geometry.dispose();surface.material.dispose();
 });
});
