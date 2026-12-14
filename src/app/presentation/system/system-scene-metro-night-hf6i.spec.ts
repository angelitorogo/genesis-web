import {describe,it,expect} from 'vitest';
import type {Vida38InfrastructurePlan386} from '../infrastructure/vida38-infrastructure-plan-38-6';
import {buildVida38DayUrbanPlan386a,selectVida38DayUrbanCentresHF6i} from '../infrastructure/vida38-day-urban-38-6a';
import {metroEligibleR8} from '../infrastructure/surface-metropolis-urban-hf6f-r8-39';
import {buildUrbanNetworkHF5} from '../infrastructure/surface-urban-network-hf5-39';
import {secondaryRoadsHF6h} from '../infrastructure/surface-secondary-roads-hf6h-39';
import {buildSystemScenePlanetNightLightsV1} from './system-scene-planet-night-lights-visciv1';
import {buildMetroNightDisplayHF6i,metroNightAuthorityHF6i} from './system-scene-metro-night-hf6i';
const native=(tier:'ADVANCED'|'VERY_ADVANCED'):Vida38InfrastructurePlan386=>({revision:'VIDA.38.6/physical-infrastructure/v1',id:'native-HF6i',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:'0:1:2:3:PLANET:-',seedUint32:17,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,form:'INTEGRATED_HABITAT',scale:'LARGE',tier,lineage:'HUMANOID',habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null});
function fixture(tier:'ADVANCED'|'VERY_ADVANCED',seed=837){
 const landMask=new Uint8Array(129*65).fill(1);
 for(let y=10;y<55;y++)for(let x=28;x<52;x++)landMask[y*129+x]=0;
 return buildSystemScenePlanetNightLightsV1({width:1024,height:512,landMask,maskWidth:129,maskHeight:65,seedUint32:seed,tier,separateUrbanRoadsHF4g:true});
}
const peak=(a:Uint8Array,p:number)=>Math.max(a[p]!,a[p+1]!,a[p+2]!);
const changed=(a:Uint8Array,b:Uint8Array,p:number)=>a[p]!==b[p]||a[p+1]!==b[p+1]||a[p+2]!==b[p+2];
describe('HF6i — optical metropolitan signatures',()=>{
 for(const tier of ['ADVANCED','VERY_ADVANCED'] as const)it(`reuses R8 eligibility, protects canonical geography and both road graphs for ${tier}`,()=>{
  const atlas=fixture(tier),plans=[native(tier)],canonical=atlas.rgba.slice(),city=atlas.cityRgbaHF4g?.slice();
  const plan=buildVida38DayUrbanPlan386a(plans,atlas)!;
  expect(selectVida38DayUrbanCentresHF6i(plans,atlas)).toEqual({tier:plan.tier,bodyStorageKey:plan.bodyStorageKey,clusters:plan.clusters});
  const graph=buildUrbanNetworkHF5(plan,atlas,[]),secondary=secondaryRoadsHF6h(plan,atlas,graph);
  const display=buildMetroNightDisplayHF6i(plans,atlas,tier)!;
  const base=atlas.cityRgbaHF4g??atlas.rgba;
  expect(display).toBeInstanceOf(Uint8Array);expect(display).not.toBe(base);
  expect(display).toEqual(buildMetroNightDisplayHF6i(plans,atlas,tier));
  expect(atlas.rgba).toEqual(canonical);expect(atlas.cityRgbaHF4g).toEqual(city);
  const again=buildVida38DayUrbanPlan386a(plans,atlas)!;
  expect(again).toEqual(plan);
  const graphAgain=buildUrbanNetworkHF5(again,atlas,[]);
  expect(graphAgain).toEqual(graph);expect(secondaryRoadsHF6h(again,atlas,graphAgain)).toEqual(secondary);
  const strongest=plan.clusters.reduce((m,c)=>c.kind==='CORE'?Math.max(m,c.brightness):m,0);
  for(const c of plan.clusters)if(!metroEligibleR8(c,strongest)){
   const p=(c.sourcePixelY*atlas.width+c.sourcePixelX)*4;
   expect(display.slice(p,p+4)).toEqual(base.slice(p,p+4));
  }
  let warm=0,neon=0,different=0;
  for(let p=0;p<base.length;p+=4){
   if(display[p+3]!==base[p+3]||Boolean(peak(display,p))!==Boolean(peak(base,p))||peak(display,p)>peak(base,p))throw new Error(`Emission footprint or peak changed at ${p}`);
   if(!changed(display,base,p))continue;
   different++;
   if(display[p]!>display[p+2]!+12&&display[p+1]!>display[p+2]!+8)warm++;
   if(display[p+2]!>display[p+1]!+18&&display[p]!>display[p+1]!+10)neon++;
  }
  expect(different).toBeGreaterThan(20);expect(warm).toBeGreaterThan(5);expect(neon).toBeGreaterThan(5);
  for(let y=0;y<atlas.height;y++)expect(display.slice(y*atlas.width*4,y*atlas.width*4+4)).toEqual(display.slice((y*atlas.width+atlas.width-1)*4,(y*atlas.width+atlas.width)*4));
 });
 it('does not colour unauthorized, primitive, mixed or legacy road-bearing rasters',()=>{
  const a=fixture('VERY_ADVANCED'),n=native('VERY_ADVANCED');
  expect(buildMetroNightDisplayHF6i([],a,'VERY_ADVANCED')).toBeNull();
  expect(buildMetroNightDisplayHF6i([n],a,'PRIMITIVE')).toBeNull();
  expect(buildMetroNightDisplayHF6i([n,native('ADVANCED')],a,'VERY_ADVANCED')).toBeNull();
  expect(buildMetroNightDisplayHF6i([n],{width:a.width,height:a.height,rgba:a.rgba},'VERY_ADVANCED')).toBeNull();
  expect(metroNightAuthorityHF6i([n],'VERY_ADVANCED')).not.toBe(metroNightAuthorityHF6i([{...n,id:'other'}],'VERY_ADVANCED'));
  expect(metroNightAuthorityHF6i([n],'ADVANCED')).toBeNull();
 });
 it('leaves nearby disconnected lights alone and preserves the seam',()=>{
  const width=128,height=64,rgba=new Uint8Array(width*height*4);
  for(let i=3;i<rgba.length;i+=4)rgba[i]=255;
  const mark=(x:number,y:number,r:number)=>rgba.set([r,r,r,255],(y*width+x)*4);
  mark(1,30,255);mark(0,30,170);mark(width-1,30,170);mark(width-2,30,140);mark(3,30,70);
  const display=buildMetroNightDisplayHF6i([native('ADVANCED')],{width,height,rgba},'ADVANCED')!;
  expect(display).not.toBeNull();expect(changed(display,rgba,(30*width+1)*4)).toBe(true);
  expect(display.slice((30*width+3)*4,(30*width+4)*4)).toEqual(rgba.slice((30*width+3)*4,(30*width+4)*4));
  expect(display.slice(30*width*4,30*width*4+4)).toEqual(display.slice((30*width+width-1)*4,(30*width+width)*4));
 });
});
