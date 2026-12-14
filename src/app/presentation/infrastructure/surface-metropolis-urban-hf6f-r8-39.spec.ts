import {describe,it,expect} from 'vitest';
import {metroLayoutHF6f,metroTemplateHF6f,metroBudgetHF6f,type MetroShapeHF6f} from './surface-metropolis-hf6f-r1-39';
import {metroBuildingR8,metroFabricR8,metroEligibleR8,metroParcelR8,metroTileVertexR8,METRO_R8_ROAD_HALF,METRO_R8_STREET_GLSL} from './surface-metropolis-urban-hf6f-r8-39';
import {patchMetroEmissionFragmentHF6fR2,patchMetroEmissionFragmentHF6fR8} from './surface-metropolis-emission-hf6f-r2-39';
import type {UrbanCivilizationProfileHF6,UrbanDirectionHF5} from './surface-urban-network-hf5-39';
const profiles:UrbanCivilizationProfileHF6[]=['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID'];
const shapes:MetroShapeHF6f[]=['NEEDLE','CROWN','ARCOLOGY','TERRACE','HIVE','PAVILION','GATE','PORT'];
const centre:UrbanDirectionHF5=[1,0,0];
const routes=[{direction:[Math.cos(.008),0,Math.sin(.008)] as UrbanDirectionHF5,halfWidth:.00009}];
describe('GENESIS 39.4-HF6f-R8 · independent metropolitan urban fabric',()=>{
 it('restricts R8 to cores and bright secondary cities, never LOCAL',()=>{
  expect(metroEligibleR8({kind:'CORE',brightness:250},300)).toBe(true);
  expect(metroEligibleR8({kind:'SECONDARY',brightness:230},300)).toBe(true);
  expect(metroEligibleR8({kind:'SECONDARY',brightness:179},300)).toBe(false);
  expect(metroEligibleR8({kind:'LOCAL',brightness:999},300)).toBe(false);
 });
 it('reserves connected blocks, shared streets and safe building footprints in all six families',()=>{
  for(const profile of profiles)for(const kind of ['CORE','SECONDARY'] as const)for(const seed of [8,42,197,891])for(const near of [true,false]){
   const plan=metroLayoutHF6f(centre,seed,kind,profile,routes,near),spacing=plan.spacing,limit=kind==='CORE'?.00505:.00355;
   expect(plan.buildings).toHaveLength(metroBudgetHF6f(kind,profile,near));
   const built=plan.buildings.map(b=>metroBuildingR8(b,spacing,limit,profile.startsWith('VERY_'))),cells=metroFabricR8(built,spacing),ids=new Set(cells.map(c=>c.id));
   expect(cells).toEqual(metroFabricR8([...built].reverse(),spacing));
   expect(ids.size).toBe(cells.length);expect(cells.length).toBeLessThan(450);
   const visited=new Set<string>(),todo=[cells[0]!];
   while(todo.length){const c=todo.pop()!;if(visited.has(c.id))continue;visited.add(c.id);
    for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){const i=c.i+di!,j=c.j+dj!,id=`${i}/${j}`;if(ids.has(id)&&!visited.has(id))todo.push({i,j,id});}}
   expect(visited.size).toBe(ids.size);
   for(const b of built){const c=metroParcelR8(b,spacing),r=Math.hypot(b.width,b.depth)*.5;
    expect(ids.has(c.id)).toBe(true);expect(b.height).toBeGreaterThan(0);expect(r).toBeGreaterThan(0);
    expect(Math.min(b.x-c.i*spacing,(c.i+1)*spacing-b.x,b.y-c.j*spacing,(c.j+1)*spacing-b.y)+1e-12).toBeGreaterThanOrEqual(r+spacing*METRO_R8_ROAD_HALF);
    expect(b.direction).toEqual(plan.buildings.find(o=>o.id===b.id)!.direction);
    const next={i:c.i+1,j:c.j,id:`${c.i+1}/${c.j}`};expect(metroTileVertexR8(plan,c,4,2)).toEqual(metroTileVertexR8(plan,next,0,2));
   }
  }
  expect(metroFabricR8([],1)).toEqual([]);
 });
 it('provides actual different silhouettes with compatible bounded geometry and UVs',()=>{
  for(const profile of profiles)for(const shape of shapes){
   const t=metroTemplateHF6f(shape,profile,true);expect(t.positions.length).toBe(t.colors.length);expect(t.positions.length).toBe(t.emissionUV.length);
   expect(t.positions.length/9).toBeLessThanOrEqual(480);expect(t.positions.every(p=>Number.isFinite(p)&&Math.abs(p)<=.500001)).toBe(true);
   expect(t).toEqual(metroTemplateHF6f(shape,profile,true));
  }
  expect(metroTemplateHF6f('CROWN','VERY_ADVANCED_HUMANOID',true)).not.toEqual(metroTemplateHF6f('CROWN','VERY_ADVANCED_HUMANOID'));
 });
 it('uses separate R8 neon radiance and warm pavement emission without changing the R7 shader',()=>{
  const r7=patchMetroEmissionFragmentHF6fR2('#include <emissivemap_fragment>',true),r8=patchMetroEmissionFragmentHF6fR8('#include <emissivemap_fragment>',true);
  expect(r7).toContain('1.35:2.1');expect(r8).toContain('2.45:3.60');expect(r8).toContain('streetBounce');expect(r8).toContain('float lit=step(0.46,');
  expect(r8).toContain('return emission*clamp(vHfMetroNight,0.0,1.0)*step(-0.5,p.z)');
  expect(METRO_R8_STREET_GLSL).toContain('vec3(1.0,0.085,0.010)');expect(METRO_R8_STREET_GLSL).toContain('metroR8NightAt(uv)');expect(METRO_R8_STREET_GLSL).toContain('fwidth(x)');
 });
});
