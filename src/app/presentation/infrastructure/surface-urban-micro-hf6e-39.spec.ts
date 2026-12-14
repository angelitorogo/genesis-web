import {describe,it,expect} from 'vitest';
import {surfaceLightCatalog39,surfaceLightDirection39} from './surface-settlement-catalog-39';
import {urbanCityAnchorsHF6e,urbanMicroAnchorsHF6e,urbanMicroMetricsHF6e,urbanEffectiveMainRoadsHF6e,urbanOccupiedDetailRoadsHF6e} from './surface-urban-micro-hf6e-39';
import {urbanDirectionKeyHF5,urbanArcHF5,type UrbanRoadNetworkHF5,type UrbanCivilizationProfileHF6,type UrbanRoadHF5} from './surface-urban-network-hf5-39';
import {buildUrbanReliefHF4R2,urbanReliefHeightHF4R2} from './surface-urban-relief-hf4r2-39';
import {colsurf6SampleTerrain} from './colsurf6-heightfield';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
const base:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[],links:[]};
function fixture(){
 const width=1024,height=512,rgba=new Uint8Array(width*height*4),cityRgbaHF4g=rgba.slice();
 const mark=(x:number,y:number,city:boolean)=>{rgba[(y*width+x)*4]=240;if(city)cityRgbaHF4g[(y*width+x)*4]=240;};
 mark(490,255,true);mark(520,255,true);mark(460,255,false);mark(10,255,true);
 const atlas:Vida38DayUrbanRaster386a={width,height,rgba,cityRgbaHF4g};
 const plan={...base,lightAnchors39:surfaceLightCatalog39(base.bodyStorageKey,atlas)};
 return {atlas,plan};
}
describe('GENESIS 39.4-HF6e · microinfraestructura y huellas efectivas',()=>{
 it('retains the real small city pixels, excludes obsolete road strokes and off-cap points, keeps the atlas immutable',()=>{
  const {plan,atlas}=fixture(),before=atlas.rgba.slice(),cityBefore=atlas.cityRgbaHF4g!.slice();
  expect(urbanCityAnchorsHF6e(plan,atlas).map(a=>a.x)).toEqual([10,490,520]);
  const visible=urbanMicroAnchorsHF6e(plan,atlas,[1,0,0]);expect(visible.map(a=>a.x)).toEqual([490,520]);
  expect(urbanMicroAnchorsHF6e(plan,atlas,[1,0,0])).toEqual(visible);
  expect(atlas.rgba).toEqual(before);expect(atlas.cityRgbaHF4g).toEqual(cityBefore);
  const a=visible[0]!;
  const macro={...plan,clusters:[{id:'macro',kind:'CORE' as const,latitudeRadians:a.latitude,longitudeRadians:a.longitude,sourcePixelX:a.x,sourcePixelY:a.y,brightness:a.brightness,seedUint32:a.seed}]};
  expect(urbanMicroAnchorsHF6e(macro,atlas,[1,0,0]).map(a=>a.x)).toEqual([520]);
 });
 it('uses deterministic compact modules for all six families, independent of observer',()=>{
  const {plan,atlas}=fixture(),a=urbanMicroAnchorsHF6e(plan,atlas,[1,0,0])[0]!;
  const profiles:UrbanCivilizationProfileHF6[]=['ADVANCED_HUMANOID','VERY_ADVANCED_HUMANOID','ADVANCED_REPTILIAN','VERY_ADVANCED_REPTILIAN','ADVANCED_INSECTOID','VERY_ADVANCED_INSECTOID'];
  for(const p of profiles){const m=urbanMicroMetricsHF6e(a,p);expect(m).toEqual(urbanMicroMetricsHF6e(a,p));
   expect(m.width).toBeGreaterThan(0);expect(m.depth).toBeLessThan(.00015);expect(m.height).toBeLessThan(.00015);
   if(p.endsWith('INSECTOID'))expect(m.style).toBe('HIVE');}
 });
 it('uses only supplied MAIN geodesics for relief, not LOCAL edges, stale plan links or atlas cells',()=>{
  const {plan,atlas}=fixture(),a=surfaceLightDirection39(0,0),b=surfaceLightDirection39(0,.15),c=surfaceLightDirection39(.12,.15);
  const network:UrbanRoadNetworkHF5={nodes:[a,b,c],edges:[{from:0,to:1,kind:'MAIN',original:false},{from:1,to:2,kind:'LOCAL',original:false}]};
  const road=urbanEffectiveMainRoadsHF6e(network);expect(road).toEqual([{a,b,kind:'MAIN',original:false}]);
  const keep=buildUrbanReliefHF4R2(plan,atlas,[],[],network);
  for(let i=0;i<=100;i++)expect(keep(...urbanArcHF5(a,b,i/100))).toBe(0);
  expect(keep(...urbanArcHF5(b,c,.5))).toBe(1);
  expect(keep(...c)).toBe(1);expect(urbanReliefHeightHF4R2(42,0,.2)).toBe(42);
  const isolated=surfaceLightDirection39(plan.lightAnchors39![0]!.latitude,plan.lightAnchors39![0]!.longitude);
  expect(keep(...isolated)).toBe(1);
  const stale={...plan,clusters:[{id:'a',kind:'CORE' as const,latitudeRadians:0,longitudeRadians:0,sourcePixelX:1,sourcePixelY:1,brightness:300,seedUint32:1},{id:'b',kind:'SECONDARY' as const,latitudeRadians:.3,longitudeRadians:0,sourcePixelX:1,sourcePixelY:2,brightness:300,seedUint32:2}],links:[{from:0,to:1}]};
  expect(buildUrbanReliefHF4R2(stale,atlas,[],[],network)(...surfaceLightDirection39(.15,0))).toBe(1);
 });
 it('keeps only local streets whose endpoints are materialized',()=>{
  const a=surfaceLightDirection39(0,0),b=surfaceLightDirection39(0,.01),c=surfaceLightDirection39(.01,0);
  const roads:UrbanRoadHF5[]=[{a,b,kind:'STREET'},{a:b,b:c,kind:'STREET'}];
  expect(urbanOccupiedDetailRoadsHF6e(roads,new Set([urbanDirectionKeyHF5(a),urbanDirectionKeyHF5(b)]))).toEqual([roads[0]]);
 });
 it('suppresses only the unsupported legacy track, not natural relief or shoreline',()=>{
  const cfg={seed:91234,radius:118,surfaceClass:'DESERT' as const,landform:'GENERAL' as const};
  let tracks=0;
  for(let x=-100;x<=100;x+=2)for(let z=-100;z<=100;z+=2){
   const a=colsurf6SampleTerrain(x,z,cfg),b=colsurf6SampleTerrain(x,z,{...cfg,suppressSyntheticRoadHF6e:true});
   expect(b.road).toBe(0);expect(b.rock).toBe(a.rock);expect(b.sediment).toBe(a.sediment);expect(b.ridge).toBe(a.ridge);
   if(a.road>0){tracks++;expect(b.height).toBeGreaterThanOrEqual(a.height);}else expect(b.height).toBe(a.height);
  }
  expect(tracks).toBeGreaterThan(0);
 });
});
