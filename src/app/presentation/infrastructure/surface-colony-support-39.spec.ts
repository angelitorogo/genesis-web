import {describe,expect,it} from 'vitest';
import * as THREE from 'three';
import {attachColsurf6NativePatch} from './colsurf6-native-patch';
import {attachColvis3NativeTerrainT7i} from './colvis3-native-terrain-t7i';
import {attachAqua1Platform} from './colsurf-aqua1-platform';
import {attachRemoteColonySupport39,type SurfaceColonyAnchor39} from './surface-colony-support-39';
import {attachColvis3ColonyGroundContactT7o} from './colvis3-colony-ground-contact-t7o';
import {attachColsurf6IColonyStability} from './colsurf6i-colony-stability';
import {surfaceSupportBottom39,surfaceSupportDatumDelta39} from './surface-colony-contact-39';
import type {Colsurf3Environment} from './colsurf3-colonial-geology';

const env:Colsurf3Environment={moon:false,surfaceStyle:'OCEAN',iceCoverage01:0,baseColorHex:'#746c59',pressurePascal:100000,temperatureKelvin:290,function:'EXTRACTION',atmospherePresent:true};
const footprint=.0008,seed=321;
function fixture(kind:'WATER'|'LAND'|'COAST'){
 const root=new THREE.Group(),site=new THREE.Group(),observer=new THREE.Group();
 const longitude=kind==='COAST'?Math.PI*2*31.5/64:Math.PI;
 const direction=new THREE.Vector3(-Math.cos(longitude),0,Math.sin(longitude));
 site.position.copy(direction);site.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),direction);
 const observerDirection=direction.clone().applyAxisAngle(new THREE.Vector3(0,0,1),.04);
 observer.position.copy(observerDirection);observer.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),observerDirection);
 const mask=Uint8Array.from({length:65*32},(_,i)=>kind==='WATER'||kind==='COAST'&&i%65<32?1:2);
 const map=new THREE.DataTexture(new Uint8Array(65*32*4).fill(180),65,32,THREE.RGBAFormat);
 map.userData['genesisAqua1ClassAtlas']={width:65,height:32,mask};
 const surface=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshStandardMaterial({map}));
 const building=new THREE.InstancedMesh(new THREE.BoxGeometry(footprint*.3,footprint*.4,footprint*.3),new THREE.MeshStandardMaterial(),2);
 building.userData['colonialVisual386c']=true;
 building.userData['colvis2SupportLiftSceneT7p']=[0,0];
 building.setMatrixAt(0,new THREE.Matrix4().makeTranslation(0,footprint*.2,-footprint*.5));
 building.setMatrixAt(1,new THREE.Matrix4().makeTranslation(0,footprint*.2,footprint*.5));site.add(building);
 root.add(surface,site,observer);root.updateMatrixWorld(true);
 const anchor:SurfaceColonyAnchor39={id:'colony',site,footprintScene:footprint,bodyRadiusScene:1,details:{tier:'ADVANCED',tierLabel:'Avanzada',purpose:'EXTRACTION',purposeLabel:'Extracción',destination:'PLANET',destinationLabel:'Planeta',lineageLabel:'Reptiliana',technologyLabel:'Hábitat superficial sellado',bandLabel:'Puesto avanzado',populationLabel:'12–150',originRegistered:true,markerHex:0xff4fd8,lampHex:0xffdfaa,lampBudget:8}};
 const dispose=()=>{surface.geometry.dispose();surface.material.dispose();map.dispose();building.geometry.dispose();building.material.dispose();building.dispose();};
 return {root,site,observer,surface,building,anchor,dispose};
}
const matrices=(mesh:THREE.InstancedMesh)=>Array.from({length:mesh.count},(_,i)=>{const m=new THREE.Matrix4();mesh.getMatrixAt(i,m);return m.toArray();});

describe('GENESIS 39.1-HF3 — misma implantación colonial a distancia',()=>{
 it.each(['WATER','COAST','LAND'] as const)('conserva los triángulos y la implantación canónica en %s',kind=>{
  const a=fixture(kind),b=fixture(kind);
  const ga=attachColvis3ColonyGroundContactT7o(a.surface,a.site,footprint),gb=attachColvis3ColonyGroundContactT7o(b.surface,b.site,footprint);
  const full=attachColsurf6NativePatch(a.surface,a.site,footprint,1,seed,env)!;
  const compact=attachColsurf6NativePatch(b.surface,b.site,footprint,1,seed,env,false,true)!;
  try{
   expect(compact).not.toBeNull();expect(compact.rocks).toHaveLength(0);expect(compact.aqua).toBeUndefined();expect(compact.terrain.visible).toBe(false);
   expect(compact.triangles).toBeLessThan(full.triangles);
   const near=compact.terrain.geometry.getAttribute('position').array;
   expect(Array.from(full.terrain.geometry.getAttribute('position').array.slice(0,near.length))).toEqual(Array.from(near));
   const s1=attachColsurf6IColonyStability(a.site,full,footprint,env.baseColorHex,full.aqua?.geography.shore);
   const s2=attachColsurf6IColonyStability(b.site,compact,footprint,env.baseColorHex,compact.supportGeography39?.shore);
   const p1=attachAqua1Platform(a.site,full,footprint,a.anchor.details),p2=attachAqua1Platform(b.site,compact,footprint,b.anchor.details);
   try{
    expect(p2?.descriptor39??null).toEqual(p1?.descriptor39??null);
    expect(matrices(b.building)).toEqual(matrices(a.building));
    if(kind==='WATER')expect(p1).not.toBeNull();
    if(kind==='LAND')expect(p1).toBeNull();
    if(kind==='COAST')expect(p1?.descriptor39.kind).toBe('MIXED');
   }finally{p2?.dispose();p1?.dispose();s2.dispose();s1.dispose();}
  }finally{compact.dispose();full.dispose();gb.dispose();ga.dispose();b.dispose();a.dispose();}
 },60_000);
 it('acopla el asentamiento al agua renderizada desde otra región y restaura el LOD original',()=>{
  const f=fixture('WATER'),initial=matrices(f.building),position=f.site.position.clone(),originalChildren=f.site.children.slice();
  // Deliberately use a different local footprint and faceted observer anchor.
  const observerDirection=f.observer.position.clone().normalize();
  const ray=new THREE.Raycaster(observerDirection.clone().multiplyScalar(2),observerDirection.clone().negate());
  const hit=ray.intersectObject(f.surface,false)[0]!;f.observer.position.copy(hit.point);f.root.updateMatrixWorld(true);
  const active=attachColvis3NativeTerrainT7i(f.surface,f.observer,112,false,.00015,1,env,undefined,true)!;
  let support:ReturnType<typeof attachRemoteColonySupport39>|null=null;
  try{
   support=attachRemoteColonySupport39(f.surface,f.anchor,active,()=>({seed,environment:env}));
   expect(support.resolved).toBe(true);expect(support.descriptor).not.toBeNull();
   const platform=f.site.getObjectByName('COLSURF.AQUA.1 plataforma colonial')!;
   expect(platform).toBeInstanceOf(THREE.Group);expect(platform.children.length).toBeGreaterThanOrEqual(2);
   expect(f.site.children).toEqual([...originalChildren,platform]);
   expect(f.site.position.clone().normalize().dot(position.clone().normalize())).toBeCloseTo(1,12);
   const up=new THREE.Vector3(0,1,0).transformDirection(f.site.matrixWorld);
   const contact=active.sampleContactHF3(f.site.getWorldPosition(new THREE.Vector3()),up)!;
   expect(contact.water).not.toBeNull();
   const localWater=f.site.worldToLocal(contact.water!.clone()).y;
   expect(localWater).toBeCloseTo(support.descriptor!.waterDatum,10);
   const plate=platform.children[0] as THREE.InstancedMesh,columns=platform.children[1] as THREE.InstancedMesh;
   expect(plate.count).toBeGreaterThan(0);expect(columns.count).toBeGreaterThan(0);
   for(let i=0;i<columns.count;i++){
    const m=new THREE.Matrix4();columns.getMatrixAt(i,m);
    const p=new THREE.Vector3(),q=new THREE.Quaternion(),scale=new THREE.Vector3();m.decompose(p,q,scale);
    expect(p.y+scale.y/2).toBeGreaterThan(localWater);
    const bottom=p.y-scale.y/2;
    const sample=active.sampleContactHF3(f.site.localToWorld(new THREE.Vector3(p.x,0,p.z)),up)!;
    const ground=f.site.worldToLocal(sample.ground.clone()).y,water=f.site.worldToLocal(sample.water!.clone()).y;
    expect(Math.abs(bottom-ground+footprint*.008)<footprint*.01||Math.abs(bottom-water+footprint*.65)<footprint*.01).toBe(true);
   }
   support.dispose();support.dispose();expect(f.site.children).toEqual(originalChildren);
   expect(matrices(f.building)).toEqual(initial);expect(f.site.position.equals(position)).toBe(true);expect(f.site.visible).toBe(true);
  }finally{support?.dispose();active.dispose();f.dispose();}
 },60_000);
 it('no fabrica soportes fuera del dominio y restaura la visibilidad al salir',()=>{
  const f=fixture('LAND');let resolvedInputs=0;
  const support=attachRemoteColonySupport39(f.surface,f.anchor,{sampleContactHF3:()=>null},()=>{resolvedInputs++;return {seed,environment:env};});
  expect(support.resolved).toBe(false);expect(resolvedInputs).toBe(0);expect(f.site.visible).toBe(false);
  support.dispose();expect(f.site.visible).toBe(true);f.dispose();
 });
 it('mantiene el datum y distingue pilotes, pontones y contactos incompatibles',()=>{
  expect(surfaceSupportDatumDelta39(.003,-.002,1)).toBe(-.005);
  expect(surfaceSupportDatumDelta39(0,.05,1)).toBeNull();
  expect(surfaceSupportBottom39(.3,-.4,0,false,1)).toBe(-.40800000000000003);
  expect(surfaceSupportBottom39(.3,-2,0,true,1)).toBe(-.65);
  expect(surfaceSupportBottom39(.3,-2,.4,true,1)).toBeNull();
 });
});
