import {describe,it,expect} from 'vitest';
import {HF6F_METRO_PARCEL_BUDGET,metroBudgetHF6f,metroLayoutHF6f,metroStreetsHF6f,metroTemplateHF6f,type MetroShapeHF6f} from './surface-metropolis-hf6f-r1-39';
import {urbanAngleHF5,type UrbanCivilizationProfileHF6,type UrbanDirectionHF5} from './surface-urban-network-hf5-39';
const profiles:UrbanCivilizationProfileHF6[]=['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID'];
const shapes:MetroShapeHF6f[]=['NEEDLE','CROWN','ARCOLOGY','TERRACE','HIVE','PAVILION','GATE','PORT'];
const centre:UrbanDirectionHF5=[1,0,0],approaches=[{direction:[Math.cos(.008),0,Math.sin(.008)] as UrbanDirectionHF5,halfWidth:.00009}];
describe('GENESIS 39.4-HF6f-R1 · metropolitan geometry and bounded regional detail',()=>{
 it('enlarges only cities, provides significantly more very-advanced buildings and bounds the parcel',()=>{
  expect(metroBudgetHF6f('CORE','ADVANCED_HUMANOID',true)).toBe(144);
  expect(metroBudgetHF6f('CORE','VERY_ADVANCED_HUMANOID',true)).toBe(240);
  expect(metroBudgetHF6f('SECONDARY','ADVANCED_HUMANOID',true)).toBe(64);
  expect(metroBudgetHF6f('SECONDARY','VERY_ADVANCED_HUMANOID',true)).toBe(112);
  expect(HF6F_METRO_PARCEL_BUDGET).toBe(1600);
  for(const p of profiles)expect(metroLayoutHF6f(centre,8,'LOCAL',p).buildings).toEqual([]);
 });
 it('is deterministic for all six families, reserves the main route and never overlaps building footprints',()=>{
  for(const profile of profiles)for(const kind of ['CORE','SECONDARY'] as const)for(const seed of [8,42,197]){
   const plan=metroLayoutHF6f(centre,seed,kind,profile,approaches),b=plan.buildings;
   expect(b).toHaveLength(metroBudgetHF6f(kind,profile,true));
   expect(b).toEqual(metroLayoutHF6f(centre,seed,kind,profile,approaches).buildings);
   expect(b[0]?.shape).toBe('PORT');expect(new Set(b.map(v=>v.shape)).size).toBeGreaterThanOrEqual(5);
   expect(b.every(v=>Number.isFinite(v.height)&&v.height>0&&urbanAngleHF5(centre,v.direction)<.0053)).toBe(true);
   const occupied=b.every((v,i)=>b.slice(0,i).every(w=>Math.hypot(v.x-w.x,v.y-w.y)+1e-12>=(Math.hypot(v.width,v.depth)+Math.hypot(w.width,w.depth))*.5));
   expect(occupied).toBe(true);
   // Local x-axis is aligned with the supplied main route.
   expect(b.every(v=>Math.hypot(Math.min(v.x,0),v.y)>Math.hypot(v.width,v.depth)*.5+approaches[0]!.halfWidth)).toBe(true);
   if(profile.endsWith('INSECTOID'))expect(b.some(v=>v.shape==='HIVE')).toBe(true);
   if(profile.endsWith('REPTILIAN'))expect(b.some(v=>v.shape==='TERRACE')).toBe(true);
   expect(b.some(v=>v.shape==='GATE')).toBe(true);
  }
 });
 it('uses identical body-fixed buildings at reduced detail and never invents main roads',()=>{
  const a=metroLayoutHF6f(centre,42,'CORE','VERY_ADVANCED_HUMANOID',approaches),far=metroLayoutHF6f(centre,42,'CORE','VERY_ADVANCED_HUMANOID',approaches,false);
  expect(far.buildings).toHaveLength(80);expect(far.buildings.every(b=>a.buildings.some(c=>c.id===b.id&&JSON.stringify(c)===JSON.stringify(b)))).toBe(true);
  const reduced=metroLayoutHF6f(centre,42,'CORE','VERY_ADVANCED_HUMANOID',approaches,true,25);
  expect(reduced.buildings).toHaveLength(25);expect(reduced.buildings.every(b=>a.buildings.some(c=>c.id===b.id&&JSON.stringify(c)===JSON.stringify(b)))).toBe(true);
  const roads=metroStreetsHF6f(a,a.buildings);
  expect(roads.length).toBeGreaterThan(0);expect(roads.length).toBeLessThanOrEqual(4);expect(roads.every(r=>r.kind==='STREET')).toBe(true);
  expect(metroStreetsHF6f(a,[])).toEqual([]);
 });
 it('has real sculpted meshes and a fixed low-cost panel budget',()=>{
  for(const profile of profiles)for(const shape of shapes){
   const t=metroTemplateHF6f(shape,profile);
   expect(t.positions.length).toBe(t.colors.length);expect(t.positions.length%9).toBe(0);
   expect(t.positions.length/9).toBeLessThanOrEqual(480);
   expect(t.positions.every(v=>Number.isFinite(v)&&Math.abs(v)<=.500001)).toBe(true);
   expect(t.panels.length).toBeGreaterThan(3);expect(t.panels.length).toBeLessThanOrEqual(20);
   expect(t).toEqual(metroTemplateHF6f(shape,profile));
  }
  expect(metroTemplateHF6f('GATE','VERY_ADVANCED_HUMANOID').positions.length).toBeGreaterThan(metroTemplateHF6f('CROWN','VERY_ADVANCED_HUMANOID').positions.length*2);
 });
});
