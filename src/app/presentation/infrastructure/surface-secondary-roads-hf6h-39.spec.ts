import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {secondaryRoadsHF6h,HF6H_SECONDARY_GAIN,HF6H_SECONDARY_MAX_ANGLE,HF6H_SECONDARY_ORBITAL_HALF_WIDTH,HF6H_SECONDARY_ROUTE_LIMIT} from './surface-secondary-roads-hf6h-39';
import {orbitalSecondaryRoadsHF6h} from './orbital-secondary-roads-hf6h-39';
import {buildUrbanNetworkHF5,urbanAngleHF5,urbanDirectionKeyHF5,urbanRoadHalfWidthHF5,type UrbanDirectionHF5,type UrbanRoadHF5,type UrbanRoadNetworkHF5} from './surface-urban-network-hf5-39';
import {surfaceLightCatalog39,surfaceLightDirection39} from './surface-settlement-catalog-39';
import {attachSurfaceSettlements39} from './surface-settlement-render-39';
import {buildUrbanReliefHF4R2} from './surface-urban-relief-hf4r2-39';
import {createVida38InfrastructureSurfaceVisual386} from './vida38-infrastructure-render-38-6';
import {buildSystemScenePlanetNightLightsV1} from '../system/system-scene-planet-night-lights-visciv1';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';
import type {Vida38DayUrbanPlan386a,Vida38DayUrbanRaster386a} from './vida38-day-urban-38-6a';
const d=(longitude:number)=>surfaceLightDirection39(0,longitude);
const base:Vida38DayUrbanPlan386a={revision:'VIDA.38.6a/day-night-geography/v1',tier:'VERY_ADVANCED',bodyStorageKey:'0:1:2:3:PLANET:-',clusters:[],links:[]};
const pair=(a:UrbanDirectionHF5,b:UrbanDirectionHF5)=>[urbanDirectionKeyHF5(a),urbanDirectionKeyHF5(b)].sort().join('|');
const local=(lon:number,i:number)=>({id:`local${i}`,kind:'LOCAL' as const,latitudeRadians:0,longitudeRadians:lon,sourcePixelX:i,sourcePixelY:1,brightness:220,seedUint32:100+i});
const route:UrbanRoadHF5={a:d(0),b:d(.02),kind:'LOCAL'};
const wet={maxStepRadians:.001,shore:(v:UrbanDirectionHF5)=>Math.min(Math.atan2(v[2],v[0])-.008,.012-Math.atan2(v[2],v[0]))};
const native:Vida38InfrastructurePlan386={revision:'VIDA.38.6/physical-infrastructure/v1',id:'native',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:base.bodyStorageKey,seedUint32:1234,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:.31,longitudeRadians:1.1,form:'MODULAR_CITY',scale:'LARGE',tier:'VERY_ADVANCED',lineage:'HUMANOID',habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null};
describe('GENESIS 39.4-HF6h · sparse secondary roads and observational parity',()=>{
 it('links existing neighbours only, without modifying or duplicating the primary graph',()=>{
  const plan={...base,clusters:[local(0,1),local(.016,2),local(.036,3),local(.07,4),local(1.0,5)]};
  const g:UrbanRoadNetworkHF5={nodes:plan.clusters.map(c=>d(c.longitudeRadians)),edges:[{from:0,to:1,kind:'MAIN',original:true}]};
  const before=JSON.stringify({plan,g}),roads=secondaryRoadsHF6h(plan,null,g);
  expect(roads.length).toBeGreaterThan(0);expect(roads).toEqual(secondaryRoadsHF6h(plan,null,g));
  expect(JSON.stringify({plan,g})).toBe(before);
  const ids=new Set(g.nodes.map(urbanDirectionKeyHF5)),seen=new Set<string>(),degree=new Map<string,number>();
  for(const r of roads){expect(r.kind).toBe('LOCAL');expect(urbanAngleHF5(r.a,r.b)).toBeLessThanOrEqual(HF6H_SECONDARY_MAX_ANGLE+1e-10);
   expect(pair(r.a,r.b)).not.toBe(pair(g.nodes[0]!,g.nodes[1]!));expect(seen.has(pair(r.a,r.b))).toBe(false);seen.add(pair(r.a,r.b));
   for(const v of [r.a,r.b]){const k=urbanDirectionKeyHF5(v);expect(ids.has(k)).toBe(true);degree.set(k,(degree.get(k)??0)+1);expect(degree.get(k)).toBeLessThanOrEqual(2);}
  }
  expect(roads.length).toBeLessThanOrEqual(HF6H_SECONDARY_ROUTE_LIMIT);
  expect(urbanRoadHalfWidthHF5('LOCAL')).toBeLessThan(urbanRoadHalfWidthHF5('MAIN')*.5);
  expect(secondaryRoadsHF6h(null,null,g)).toEqual([]);
 });
 it('excludes obsolete luminous road pixels, selects existing neighbourhood peaks and leaves the atlas immutable',()=>{
  const width=1024,height=512,rgba=new Uint8Array(width*height*4),cityRgbaHF4g=rgba.slice();
  for(const [x,b,city] of [[510,240,1],[511,150,1],[516,240,1],[519,250,0]] as const){rgba[(255*width+x)*4]=b;if(city)cityRgbaHF4g[(255*width+x)*4]=b;}
  const atlas:Vida38DayUrbanRaster386a={width,height,rgba,cityRgbaHF4g},plan={...base,lightAnchors39:surfaceLightCatalog39(base.bodyStorageKey,atlas)};
  const g:UrbanRoadNetworkHF5={nodes:[],edges:[]},before=rgba.slice(),cityBefore=cityRgbaHF4g.slice(),roads=secondaryRoadsHF6h(plan,atlas,g);
  expect(roads).toHaveLength(1);
  const centres=plan.lightAnchors39.filter(a=>a.x===510||a.x===516).map(a=>surfaceLightDirection39(a.latitude,a.longitude));
  expect(pair(roads[0]!.a,roads[0]!.b)).toBe(pair(centres[0]!,centres[1]!));expect(rgba).toEqual(before);expect(cityRgbaHF4g).toEqual(cityBefore);
  const unchanged=buildUrbanReliefHF4R2(plan,atlas,[],[],{...g,secondaryHF6h:roads});
  expect(unchanged(...roads[0]!.a)).toBe(1);
 });
 it('builds a dim orbital emission strip and only water-supported physical bridge decks',()=>{
  const a=orbitalSecondaryRoadsHF6h([route],1,()=>1,null),b=orbitalSecondaryRoadsHF6h([route],1,()=>1,wet);
  try{
   expect(a.bridges).toBeNull();expect(a.emission).not.toBeNull();expect(b.bridges).not.toBeNull();
   const emission=b.emission!,p=emission.geometry.getAttribute('position');
   expect(emission.visible).toBe(false);expect(emission.material.depthWrite).toBe(false);expect(emission.material.color.r).toBeCloseTo(HF6H_SECONDARY_GAIN,6);
   expect(p.count).toBeGreaterThan(3);expect(Math.abs(p.getY(0)-p.getY(1))).toBeCloseTo(2*HF6H_SECONDARY_ORBITAL_HALF_WIDTH,5);
   const deck=b.bridges!.geometry.getAttribute('position');
   expect(b.bridges!.userData['wetSpanCountHF6h']).toBe(1);
   for(let i=0;i<deck.count;i++){const lon=Math.atan2(deck.getZ(i),deck.getX(i));expect(lon).toBeGreaterThan(.00799);expect(lon).toBeLessThan(.01201);}
   expect(Array.from(a.emission!.geometry.getAttribute('position').array)).toEqual(Array.from(p.array));
  }finally{[...a.resources,...b.resources].forEach(r=>r.dispose());}
 });
 it('renders narrow physical surface roads and bridges with night gain, while preserving the original main road buffer',()=>{
  const render=(secondary:boolean)=>{
   const root=new THREE.Group(),site=new THREE.Group(),old=new THREE.Group(),sphere=new THREE.Mesh(new THREE.SphereGeometry(1,16,12),new THREE.MeshStandardMaterial());
   root.add(site,old,sphere);site.position.set(1,0,0);site.rotation.z=-Math.PI/2;root.updateMatrixWorld(true);
   const network:UrbanRoadNetworkHF5={nodes:[d(0),d(.006)],edges:[{from:0,to:1,kind:'MAIN',original:true}],secondaryHF6h:secondary?[{...route,a:d(.006)}]:[]};
   const binding=attachSurfaceSettlements39(site,sphere,1,.0001,null,null,old,[],[],(_x,z)=>({ground:0,water:z>.008&&z<.012?.0001:null}),null,undefined,network);
   try{
    const layer=site.children[0]!,main=layer.getObjectByName('HF5 inter-settlement roads');if(!(main instanceof THREE.Mesh))throw new Error('Missing main road');
    if(secondary){
     for(const name of ['HF6h secondary settlement roads','HF6h secondary supported bridge decks']){
      const mesh=layer.getObjectByName(name);if(!(mesh instanceof THREE.Mesh))throw new Error(`Missing ${name}`);
      expect(mesh.visible).toBe(true);expect(mesh.geometry.getIndex()).not.toBeNull();
      const gain=mesh.geometry.getAttribute('hfRoadNight'),camera=new THREE.PerspectiveCamera();
      for(const [source,value] of [[{x:1,y:0,z:0,weight01:1},0],[{x:-1,y:0,z:0,weight01:1},1],[{x:1,y:0,z:0,weight01:1,directTransmissionHF14:0},1]] as const){
       binding.update([source],camera);for(let i=0;i<gain.count;i++)expect(gain.getX(i)).toBeCloseTo(value,5);
      }
     }
     expect(layer.getObjectByName('HF6h secondary bridge supports')).toBeDefined();
    }
    return {positions:Array.from(main.geometry.getAttribute('position').array),coverage:layer.userData['hf3RoadCoverage']};
   }finally{binding.dispose();sphere.geometry.dispose();sphere.material.dispose();}
  };
  expect(render(true)).toEqual(render(false));
 });
 it('uses the same secondary routes in the scientific scene and switchable fiche, with GPU night binding and inspection gating',()=>{
  const a=buildSystemScenePlanetNightLightsV1({landMask:new Uint8Array(129*64).fill(1),maskWidth:129,maskHeight:64,width:1024,height:512,seedUint32:12345,tier:'VERY_ADVANCED',separateUrbanRoadsHF4g:true});
  const t=new THREE.DataTexture(new Uint8Array(a.rgba),a.width,a.height,THREE.RGBAFormat,THREE.UnsignedByteType);t.flipY=true;t.userData['cityRgbaHF4g']=a.cityRgbaHF4g;
  const scene=createVida38InfrastructureSurfaceVisual386([native],1,t,null,true,null,null,false,true,true,null,false);
  const fiche=createVida38InfrastructureSurfaceVisual386([native],1,t,null,true,null,null,false,true,false,null,true);
  try{
   const network=scene.surfaceUrban39!.networkHF4g!,roads=network.secondaryHF6h!;
   expect(roads.length).toBeGreaterThan(0);expect(fiche.surfaceUrban39!.networkHF4g!.secondaryHF6h).toEqual(roads);
   expect(network.edges).toEqual(buildUrbanNetworkHF5(scene.surfaceUrban39!.plan,scene.surfaceUrban39!.atlas,scene.surfaceUrban39!.nativeSites.map(s=>s.position.clone().normalize().toArray())).edges);
   for(const visual of [scene,fiche]){
    const m=visual.group.getObjectByName('HF6h orbital secondary road emission only');if(!(m instanceof THREE.Mesh))throw new Error('Missing orbital secondary roads');
    expect(m.visible).toBe(false);let installed=false;
    visual.enableUrbanNightGpuHF4g?.((mat,kind)=>{if(mat===m.material){expect(kind).toBe('ROAD');installed=true;}});
    expect(installed).toBe(true);visual.updateProjectedDiameterPixels(700);expect(m.visible).toBe(true);
    visual.updateProjectedDiameterPixels(30);expect(m.visible).toBe(false);
   }
   const m=fiche.group.getObjectByName('HF6h orbital secondary road emission only')!;fiche.updateProjectedDiameterPixels(700);
   fiche.setColonialInspectionActiveCOLVIS2?.(true);expect(m.visible).toBe(false);fiche.setColonialInspectionActiveCOLVIS2?.(false);expect(m.visible).toBe(true);
  }finally{scene.resources.forEach(r=>r.dispose());fiche.resources.forEach(r=>r.dispose());t.dispose();}
 });
});
