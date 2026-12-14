import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {patchUrbanNightVertexHF4g,patchUrbanNightFragmentHF4h,installSystemSceneUrbanNightHF4g} from './system-scene-urban-night-hf4g';
import {createEclipseBindingR8} from './system-scene-eclipse-binding-orbvis1r8';
import {createVida38InfrastructureSurfaceVisual386} from '../infrastructure/vida38-infrastructure-render-38-6';
import type {Vida38InfrastructurePlan386} from '../infrastructure/vida38-infrastructure-plan-38-6';
import {buildSystemScenePlanetNightLightsV1} from './system-scene-planet-night-lights-visciv1';
import {secondaryRoadsHF6h} from '../infrastructure/surface-secondary-roads-hf6h-39';
import {buildUrbanNetworkHF5,urbanRoadsHF5,urbanAngleHF5} from '../infrastructure/surface-urban-network-hf5-39';

const input={width:256,height:128,landMask:new Uint8Array(129*65).fill(1),maskWidth:129,maskHeight:65,seedUint32:837,tier:'VERY_ADVANCED' as const};
const native:Vida38InfrastructurePlan386={revision:'VIDA.38.6/physical-infrastructure/v1',id:'native-HF4g',provenance:'VIDA7_NATIVE_SETTLEMENT',bodyStorageKey:'0:1:2:3:PLANET:-',seedUint32:17,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,longitudeRadians:0,form:'INTEGRATED_HABITAT',scale:'LARGE',tier:'VERY_ADVANCED',lineage:'HUMANOID',habitat:'SURFACE_OPEN_TERRAIN',purpose:'HABITATION',habitatTechnology:null};
describe('HF4g: orbital urban lighting and geography',()=>{
 it('keeps canonical atlas byte-identical while separating obsolete optical road strokes',()=>{
  const a=buildSystemScenePlanetNightLightsV1(input),b=buildSystemScenePlanetNightLightsV1({...input,separateUrbanRoadsHF4g:true});
  expect(b.rgba).toEqual(a.rgba);expect(b.cityCount).toBe(a.cityCount);expect(b.connectionCount).toBeGreaterThan(0);
  const city=b.cityRgbaHF4g!;expect(city.length).toBe(b.rgba.length);
  let removed=0,retained=0;for(let i=0;i<city.length;i++){
   if(i%4===3){if(city[i]!==255)throw new Error('Atlas alpha changed');continue;}
   if(city[i]!<b.rgba[i]!)removed++;if(city[i]!>0)retained++;
   if(city[i]!>b.rgba[i]!)throw new Error('City layer introduced new emission');
  }
  expect(removed).toBeGreaterThan(0);expect(retained).toBeGreaterThan(0);
  for(let y=0;y<b.height;y++)expect(city.slice(y*b.width*4,y*b.width*4+4)).toEqual(city.slice((y*b.width+b.width-1)*4,(y*b.width+b.width-1)*4+4));
 });
 it('composes the real Three.js basic vertex shader for direct and R8 paths',()=>{
  for(const kind of ['ROAD','FACADE'] as const)for(const eclipse of [false,true]){
   const source=patchUrbanNightVertexHF4g(THREE.ShaderLib.basic.vertexShader,kind,eclipse);
   expect(source).toContain('float hf4gNight');expect(source).toContain('1.0-day*day*(3.0-2.0*day)');
   expect(source).toContain('#include <color_vertex>');
   expect(source.includes('genesisR8Transmission(pointView,i)')).toBe(eclipse);
   expect(source).toContain(kind==='ROAD'?'vColor.rgb=uHF4gNightRoad*hf4hNight':'instanceMatrix[3].xyz');
  }
 });
 it('reuses one graph across LOD and never rewrites road or facade colors per frame in GPU mode',()=>{
  const atlas=buildSystemScenePlanetNightLightsV1(input),texture=new THREE.DataTexture(atlas.rgba,atlas.width,atlas.height);
  const view=createVida38InfrastructureSurfaceVisual386([native],1,texture);
  try{
   const urban=view.surfaceUrban39!,graph=urban.networkHF4g!;
   const primary=buildUrbanNetworkHF5(urban.plan,urban.atlas,urban.nativeSites.map(s=>s.position.clone().normalize().toArray()));
   expect({nodes:graph.nodes,edges:graph.edges}).toEqual(primary);
   expect(graph.secondaryHF6h).toEqual(secondaryRoadsHF6h(urban.plan,urban.atlas,primary));
   const roads=urbanRoadsHF5(graph).filter(r=>r.kind==='MAIN'&&urbanAngleHF5(r.a,r.b)>=1e-8);
   expect(roads.length).toBeGreaterThan(0);
   const high=urban.high,road=high.getObjectByName('HF6d inter-settlement illuminated roads'),windows=high.getObjectByName('HF3 exterior native facade lights');
   if(!(road instanceof THREE.Mesh)||!(windows instanceof THREE.InstancedMesh))throw new Error('Missing urban geometry');
   expect(road.userData['routeCountHF3']).toBe(roads.length);
   const mid=view.group.children[0]!.getObjectByName(road.name),far=view.group.children[2]!.getObjectByName(road.name);
   if(!(mid instanceof THREE.Mesh)||!(far instanceof THREE.Mesh))throw new Error('Missing shared road LOD');
   expect(mid.geometry).toBe(road.geometry);expect(far.geometry).toBe(road.geometry);
   const directions:[THREE.Vector3,THREE.Vector3,THREE.Vector3]=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
   const light={lightDirectionsView:directions,lightWeightsView:new THREE.Vector3(1,0,0),eclipseORBVIS1R8:createEclipseBindingR8()};
   let installs=0;const install=(mat:THREE.MeshBasicMaterial,kind:'ROAD'|'FACADE',r:number)=>{installs++;installSystemSceneUrbanNightHF4g(mat,kind,r,light);};
   view.enableUrbanNightGpuHF4g!(install);view.enableUrbanNightGpuHF4g!(install);expect(installs).toBe(2);
   const roadColors=road.geometry.getAttribute('color');if(!(roadColors instanceof THREE.BufferAttribute)||!windows.instanceColor)throw new Error('Missing buffers');
   const versions=[roadColors.version,windows.instanceColor.version];let queries=0;
   for(const size of [100,250,700,400,120]){
    view.updateProjectedDiameterPixels(size);view.group.rotateY(.1);view.group.updateMatrixWorld(true);
    view.updateColonialNightLighting386c3(directions,light.lightWeightsView,new THREE.Matrix4(),undefined,undefined,()=>{queries++;return light.lightWeightsView;});
   }
   expect(queries).toBe(0);expect([roadColors.version,windows.instanceColor.version]).toEqual(versions);
  }finally{view.resources.forEach(r=>r.dispose());texture.dispose();}
 });
});


describe('HF4h-R2: light-only scientific cities and physical water crossings',()=>{
 it('keeps only a soft emission at every scientific LOD, without altering local buildings or the graph',()=>{
  const atlas=buildSystemScenePlanetNightLightsV1(input),texture=new THREE.DataTexture(atlas.rgba,atlas.width,atlas.height);
  const scientific=createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,false,false,true);
  const local=createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,false,false);
  try{
   const solids=(group:THREE.Group)=>{
    const result:THREE.Mesh[]=[];group.traverse(o=>{if(o instanceof THREE.Mesh&&o.material instanceof THREE.MeshStandardMaterial)result.push(o);});return result;
   };
   const structures=solids(scientific.group),localStructures=solids(local.group);
   expect(structures.length).toBeGreaterThan(0);expect(structures.length).toBe(localStructures.length);
   expect(scientific.surfaceUrban39!.networkHF4g).toEqual(local.surfaceUrban39!.networkHF4g);
   expect(scientific.group.getObjectByName('HF3 exterior native facade lights')).toBeUndefined();
   expect(local.surfaceUrban39!.high.getObjectByName('HF3 exterior native facade lights')).toBeInstanceOf(THREE.InstancedMesh);
   const glow=scientific.group.getObjectByName('HF4h-R2 native city emission only');
   const road=scientific.surfaceUrban39!.high.getObjectByName('HF6d inter-settlement illuminated roads');
   if(!(glow instanceof THREE.InstancedMesh)||!(road instanceof THREE.Mesh))throw new Error('Missing HF4h-R2 emitters');
   expect(glow.count).toBe(scientific.surfaceUrban39!.nativeSites.length);
   const m=new THREE.Matrix4();glow.getMatrixAt(0,m);
   expect(new THREE.Vector3().setFromMatrixPosition(m).normalize().distanceTo(scientific.surfaceUrban39!.nativeSites[0]!.position.clone().normalize())).toBeLessThan(1e-6);
   expect(glow.geometry).toBeInstanceOf(THREE.PlaneGeometry);
   const light={lightDirectionsView:[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)] as [THREE.Vector3,THREE.Vector3,THREE.Vector3],lightWeightsView:new THREE.Vector3(1,0,0),eclipseORBVIS1R8:createEclipseBindingR8()};
   scientific.enableUrbanNightGpuHF4g!((mat,kind,r)=>installSystemSceneUrbanNightHF4g(mat,kind,r,light));
   const versions=[glow.instanceMatrix.version,glow.instanceColor!.version];
   for(const size of [100,300,700,1100,1800,4000,700]){
    scientific.updateProjectedDiameterPixels(size,900);local.updateProjectedDiameterPixels(size,900);
    expect(structures.every(o=>!o.visible)).toBe(true);
    expect(localStructures.every(o=>o.visible)).toBe(true);
    expect(glow.visible).toBe(true);expect(road.visible).toBe(true);
   }
   expect([glow.instanceMatrix.version,glow.instanceColor!.version]).toEqual(versions);
  }finally{scientific.resources.forEach(r=>r.dispose());local.resources.forEach(r=>r.dispose());texture.dispose();}
 });
 it('makes separate non-emissive decks only for mapped water and only in SystemScene',()=>{
  const atlas=buildSystemScenePlanetNightLightsV1(input),texture=new THREE.DataTexture(atlas.rgba,atlas.width,atlas.height);
  const wet=new THREE.Texture(),dry=new THREE.Texture();
  wet.userData['genesisAqua1ClassAtlas']={width:64,height:32,mask:new Uint8Array(64*32).fill(1)};
  dry.userData['genesisAqua1ClassAtlas']={width:64,height:32,mask:new Uint8Array(64*32).fill(5)};
  const make=(map:THREE.Texture,scientific:boolean)=>createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,false,false,scientific,map);
  const a=make(wet,true),b=make(dry,true),c=make(wet,false);
  const name='HF4h-R2 physical bridges over water only';
  try{
   expect(a.surfaceUrban39!.networkHF4g).toEqual(b.surfaceUrban39!.networkHF4g);
   expect(a.surfaceUrban39!.networkHF4g).toEqual(c.surfaceUrban39!.networkHF4g);
   const bridge=a.group.getObjectByName(name);
   if(!(bridge instanceof THREE.Mesh))throw new Error('Missing water crossing');
   expect(bridge.material).toBeInstanceOf(THREE.MeshStandardMaterial);
   expect(bridge.userData['wetSpanCountHF4hR2']).toBeGreaterThan(0);
   expect(b.group.getObjectByName(name)).toBeUndefined();expect(c.group.getObjectByName(name)).toBeUndefined();
   a.updateProjectedDiameterPixels(700,900);expect(bridge.visible).toBe(true);
   a.updateProjectedDiameterPixels(3000,900);expect(bridge.visible).toBe(true);
   expect(bridge.geometry.getAttribute('position').count).toBeGreaterThan(0);
  }finally{for(const view of [a,b,c])view.resources.forEach(r=>r.dispose());texture.dispose();wet.dispose();dry.dispose();}
 });
 it('uses a real transparent emission mask without writing invisible road depth, preserving R8 and night palette',()=>{
  const fragment=patchUrbanNightFragmentHF4h(THREE.ShaderLib.basic.fragmentShader);
  expect(fragment).toContain('if(vHF4hNightAlpha<=0.001)discard;');
  expect(fragment).toContain('diffuseColor.a*=vHF4hNightAlpha;');
  for(const kind of ['ROAD','FACADE'] as const){
   const vertex=patchUrbanNightVertexHF4g(THREE.ShaderLib.basic.vertexShader,kind,true);
   expect(vertex).toContain('vHF4hNightAlpha=smoothstep(0.0,0.15,hf4hNight);');
   expect(vertex).toContain('genesisR8Transmission(pointView,i)');
   const material=new THREE.MeshBasicMaterial();
   const light={lightDirectionsView:[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)] as [THREE.Vector3,THREE.Vector3,THREE.Vector3],lightWeightsView:new THREE.Vector3(1,0,0),eclipseORBVIS1R8:createEclipseBindingR8()};
   installSystemSceneUrbanNightHF4g(material,kind,1,light);
   expect(material.transparent).toBe(true);expect(material.depthTest).toBe(true);expect(material.depthWrite).toBe(false);
   expect(material.blending).toBe(THREE.AdditiveBlending);
   expect(vertex).not.toContain('uHF4gDayRoad');
   expect(material.customProgramCacheKey()).toContain('HF4h-R2');material.dispose();
  }
 });
});

describe('HF4h-R3: ficha orbital reversible, con la misma red vial y superficie original',()=>{
 it('matches R2 emission and bridges at all zoom levels, then restores the original physical view without rebuilding',()=>{
  const atlas=buildSystemScenePlanetNightLightsV1(input),texture=new THREE.DataTexture(atlas.rgba,atlas.width,atlas.height);
  const wet=new THREE.Texture();wet.userData['genesisAqua1ClassAtlas']={width:64,height:32,mask:new Uint8Array(64*32).fill(1)};
  const fiche=createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,true,true,false,wet,true);
  const scientific=createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,false,false,true,wet);
  const original=createVida38InfrastructureSurfaceVisual386([native],1,texture,null,true,null,null,true,true);
  const bridgeName='HF4h-R2 physical bridges over water only',roadName='HF6d inter-settlement illuminated roads';
  const directions:[THREE.Vector3,THREE.Vector3,THREE.Vector3]=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)];
  const light={lightDirectionsView:directions,lightWeightsView:new THREE.Vector3(1,0,0)};
  try{
   const urban=fiche.surfaceUrban39!,high=fiche.group.children[1]!;
   expect(urban.networkHF4g).toEqual(scientific.surfaceUrban39!.networkHF4g);
   expect(urban.networkHF4g).toEqual(original.surfaceUrban39!.networkHF4g);
   const road=fiche.group.getObjectByName('HF4h-R3 fiche orbital road emission only');
   const bridge=fiche.group.getObjectByName(bridgeName),glow=fiche.group.getObjectByName('HF4h-R2 native city emission only');
   const localRoad=urban.high.getObjectByName(roadName),localWindows=urban.high.getObjectByName('HF3 exterior native facade lights');
   const scienceRoad=scientific.surfaceUrban39!.high.getObjectByName(roadName),scienceBridge=scientific.group.getObjectByName(bridgeName);
   const originalRoad=original.surfaceUrban39!.high.getObjectByName(roadName),originalWindows=original.surfaceUrban39!.high.getObjectByName('HF3 exterior native facade lights');
   if(!(road instanceof THREE.Mesh)||!(bridge instanceof THREE.Mesh)||!(glow instanceof THREE.InstancedMesh)||
      !(localRoad instanceof THREE.Mesh)||!(localWindows instanceof THREE.InstancedMesh)||!(scienceRoad instanceof THREE.Mesh)||!(scienceBridge instanceof THREE.Mesh)||
      !(originalRoad instanceof THREE.Mesh)||!(originalWindows instanceof THREE.InstancedMesh))throw new Error('Missing HF4h-R3 visual layers');
   expect(road.geometry.getAttribute('position').array).toEqual(scienceRoad.geometry.getAttribute('position').array);
   expect(bridge.geometry.getAttribute('position').array).toEqual(scienceBridge.geometry.getAttribute('position').array);
   expect(localRoad.geometry.getAttribute('position').array).toEqual(originalRoad.geometry.getAttribute('position').array);
   expect(localWindows.instanceMatrix.array).toEqual(originalWindows.instanceMatrix.array);
   const installed:THREE.Material[]=[];
   fiche.enableUrbanNightGpuHF4g!((m,k,r)=>{installed.push(m);installSystemSceneUrbanNightHF4g(m,k,r,light);});
   const secondary=fiche.group.getObjectByName('HF6h orbital secondary road emission only');
   if(urban.networkHF4g?.secondaryHF6h?.length){
    const scienceSecondary=scientific.group.getObjectByName('HF6h orbital secondary road emission only');
    if(!(secondary instanceof THREE.Mesh)||!(scienceSecondary instanceof THREE.Mesh))throw new Error('Missing HF6h orbital secondary emission');
    expect(secondary.geometry.getAttribute('position').array).toEqual(scienceSecondary.geometry.getAttribute('position').array);
    expect(installed).toEqual([road.material,secondary.material,glow.material]);
   }else{expect(secondary).toBeUndefined();expect(installed).toEqual([road.material,glow.material]);}
   expect(installed).not.toContain(localRoad.material);expect(installed).not.toContain(localWindows.material);
   const buffers=[road.geometry.getAttribute('color'),localRoad.geometry.getAttribute('color'),glow.instanceColor!,localWindows.instanceColor!];
   const version=(attribute:THREE.BufferAttribute|THREE.InterleavedBufferAttribute)=>attribute instanceof THREE.BufferAttribute?attribute.version:attribute.data.version;
   const before=buffers.map(version);
   for(const size of [60,199,200,379,380,700,4000,700]){
    fiche.updateProjectedDiameterPixels(size,900);
    expect(fiche.group.children[0]!.visible).toBe(false);expect(high.visible).toBe(false);
    expect(road.visible).toBe(true);expect(bridge.visible).toBe(true);expect(glow.visible).toBe(true);
    fiche.updateColonialNightLighting386c3(directions,light.lightWeightsView,new THREE.Matrix4());
   }
   expect(buffers.map(version)).toEqual(before);
   for(let i=0;i<3;i++){
    fiche.setColonialInspectionActiveCOLVIS2(true);fiche.updateProjectedDiameterPixels(100);
    expect(high.visible).toBe(true);expect(localWindows.visible).toBe(true);
    expect(road.visible).toBe(false);expect(bridge.visible).toBe(false);expect(glow.visible).toBe(false);
    fiche.updateColonialNightLighting386c3(directions,light.lightWeightsView,new THREE.Matrix4());
    expect(version(buffers[1]!)).toBeGreaterThan(before[1]!);expect(version(buffers[3]!)).toBeGreaterThan(before[3]!);
    expect(version(buffers[0]!)).toBe(before[0]);expect(version(buffers[2]!)).toBe(before[2]);
    fiche.setColonialInspectionActiveCOLVIS2(false);
    expect(high.visible).toBe(false);expect(road.visible).toBe(true);expect(bridge.visible).toBe(true);expect(glow.visible).toBe(true);
    expect(fiche.surfaceUrban39!.high).toBe(urban.high);
    expect(fiche.surfaceUrban39!.networkHF4g).toBe(urban.networkHF4g);
   }
  }finally{for(const view of [fiche,scientific,original])view.resources.forEach(r=>r.dispose());texture.dispose();wet.dispose();}
 });
 it('also restores the physical lunar settlements, without inventing a wet bridge when the atlas is absent',()=>{
  const moon:Vida38InfrastructurePlan386={...native,bodyStorageKey:'0:1:2:3:MOON:1'};
  const fiche=createVida38InfrastructureSurfaceVisual386([moon],1,null,null,true,null,null,true,true,false,null,true);
  try{
   const light={lightDirectionsView:[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)] as [THREE.Vector3,THREE.Vector3,THREE.Vector3],lightWeightsView:new THREE.Vector3(1,0,0)};
   fiche.enableUrbanNightGpuHF4g!((m,k,r)=>installSystemSceneUrbanNightHF4g(m,k,r,light));
   const high=fiche.group.children[1]!,glow=fiche.group.getObjectByName('HF4h-R2 native city emission only');
   expect(glow).toBeInstanceOf(THREE.InstancedMesh);
   fiche.updateProjectedDiameterPixels(700);
   expect(high.visible).toBe(false);expect(glow?.visible).toBe(true);
   expect(fiche.group.getObjectByName('HF4h-R2 physical bridges over water only')).toBeUndefined();
   fiche.setColonialInspectionActiveCOLVIS2(true);
   expect(high.visible).toBe(true);expect(glow?.visible).toBe(false);
   fiche.setColonialInspectionActiveCOLVIS2(false);
   expect(high.visible).toBe(false);expect(glow?.visible).toBe(true);
  }finally{fiche.resources.forEach(r=>r.dispose());}
 });
});
