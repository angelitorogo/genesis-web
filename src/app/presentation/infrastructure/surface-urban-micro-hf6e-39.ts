/** HF6e: materialize the existing luminous catalogue, not new scientific sites.
 * No camera-dependent identities, new atlas pixels or full cities. */
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
import {surfaceLightCatalog39,surfaceLightDirection39,SURFACE_SETTLEMENT_THRESHOLD_39,type SurfaceLightAnchor39} from './surface-settlement-catalog-39';
import {urbanDirectionKeyHF5,type UrbanDirectionHF5,type UrbanRoadHF5,type UrbanRoadNetworkHF5,type UrbanCivilizationProfileHF6,type UrbanBuildingHF5} from './surface-urban-network-hf5-39';
export const HF6E_VISIBLE_DOT=.78;
export const HF6E_DETAIL_LIMIT=120;
export function urbanEffectiveMainRoadsHF6e(network:UrbanRoadNetworkHF5):UrbanRoadHF5[]{
 const roads:UrbanRoadHF5[]=[];
 for(const edge of network.edges){
  if(edge.kind!=='MAIN')continue;
  const a=network.nodes[edge.from],b=network.nodes[edge.to];
  if(a&&b&&edge.from!==edge.to)roads.push({a,b,kind:'MAIN',original:edge.original});
 }
 return roads;
}
export function urbanCityAnchorsHF6e(plan:Vida38DayUrbanPlan386a,atlas:Vida38DayUrbanRaster386a):readonly SurfaceLightAnchor39[]{
 const anchors=plan.lightAnchors39??surfaceLightCatalog39(plan.bodyStorageKey,atlas);
 const city=atlas.cityRgbaHF4g;
 if(!city||city.length!==atlas.rgba.length)return anchors;
 return anchors.filter(a=>{const p=(a.y*atlas.width+a.x)*4;return (city[p]??0)+(city[p+1]??0)+(city[p+2]??0)>=SURFACE_SETTLEMENT_THRESHOLD_39;});
}
export function urbanMicroAnchorsHF6e(plan:Vida38DayUrbanPlan386a,atlas:Vida38DayUrbanRaster386a,observer:UrbanDirectionHF5,anchors=urbanCityAnchorsHF6e(plan,atlas)):readonly SurfaceLightAnchor39[]{
 const macro=new Set(plan.clusters.map(c=>`${c.sourcePixelX}/${c.sourcePixelY}`));
 return anchors.filter(a=>{
  if(macro.has(`${a.x}/${a.y}`))return false;
  const d=surfaceLightDirection39(a.latitude,a.longitude);
  return d[0]*observer[0]+d[1]*observer[1]+d[2]*observer[2]>HF6E_VISIBLE_DOT;
 });
}
/** Fixed small modules, in units of body radius, with one cheap luminous panel.
 * Never depend on zoom, camera or the selected parcel. */
export function urbanMicroMetricsHF6e(anchor:SurfaceLightAnchor39,profile:UrbanCivilizationProfileHF6):{width:number;depth:number;height:number;yaw:number;style:UrbanBuildingHF5['style']}{
 const r=(anchor.seed>>>0)/4294967296;
 const insect=profile.endsWith('INSECTOID'),reptile=profile.endsWith('REPTILIAN'),advanced=profile.startsWith('VERY_');
 const width=(.000075+r*.000035)*(advanced?1.08:1);
 return {width,depth:width*(reptile?1.18:.88),height:width*(insect?(advanced?.90:.78):reptile?(advanced?.63:.52):advanced?1.05:.75),
  yaw:r*Math.PI*2,style:insect?'HIVE':r<.28?'CIVIC':'LOWRISE'};
}
/** Retain only routes with two realized endpoints. No streets to rejected,
 * unloaded or wet subdistricts. The main orbital network is never changed. */
export function urbanOccupiedDetailRoadsHF6e(roads:readonly UrbanRoadHF5[],occupied:ReadonlySet<string>):UrbanRoadHF5[]{
 return roads.filter(r=>occupied.has(urbanDirectionKeyHF5(r.a))&&occupied.has(urbanDirectionKeyHF5(r.b)));
}
