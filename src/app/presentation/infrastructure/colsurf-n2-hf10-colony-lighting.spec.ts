import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {attachColsurfN2HF10Lighting,colsurfN2HF10Activity} from './colsurf-n2-hf10-colony-lighting';
import {createVida38InfrastructureSurfaceVisual386} from './vida38-infrastructure-render-38-6';
import {colsurfN2CreateStellarHorizonGate} from './colsurf-n2-stellar-horizon-occlusion';
import type {Vida38InfrastructurePlan386} from './vida38-infrastructure-plan-38-6';

const functions=['RESEARCH','EXTRACTION','HABITATION','BIOSPHERE_CONSERVATION'] as const;
const lineages=['HUMANOID','REPTILIAN','INSECTOID'] as const;
const technologies=['SEALED_SURFACE','SUBSURFACE_VAULT','ENVIRONMENTAL_SHIELD'] as const;
const bands=['OUTPOST','SETTLEMENT','CITY','NETWORK'] as const;
const ranges:Record<typeof bands[number],readonly [number,number]>={OUTPOST:[12,150],SETTLEMENT:[151,5000],CITY:[5001,120000],NETWORK:[120001,1500000]};
const tiers=['ADVANCED','VERY_ADVANCED'] as const;
const destinations=['PLANET','MOON'] as const;
function plan(purpose:typeof functions[number],lineage:typeof lineages[number],technology:typeof technologies[number],
 scale:typeof bands[number],tier:typeof tiers[number],destination:typeof destinations[number]):Vida38InfrastructurePlan386 {
 return {revision:'VIDA.38.6/physical-infrastructure/v1',id:'hf10-colony',provenance:'VIDA8_COLONIAL_SETTLEMENT',
 bodyStorageKey:'verified-body',seedUint32:18374,locationStatus:'RECONSTRUCTED_NOT_OBSERVED',latitudeRadians:0,
 longitudeRadians:0,form:'COLONIAL_HABITAT',scale,tier:'COLONIAL',lineage,habitat:technology,
 purpose,habitatTechnology:technology,colonyArchitectureCOLVIS1:{founderTier:tier,destinationKind:destination,
 populationRange:ranges[scale],function:purpose,founderSpeciesId:'verified-species',founderSourceBodyStorageKey:'verified-origin'}};
}
const source=(x:number,weight01=1)=>({x,y:0,z:0,weight01});
describe('GENESIS COLSURF.N2-HF10 · cobertura nocturna colonial',()=>{
 it('actividad continua, sin renormalizar las estrellas restantes ni inventar noche',()=>{
  expect(colsurfN2HF10Activity(1)).toBeCloseTo(.08);
  expect(colsurfN2HF10Activity(0)).toBeCloseTo(1);
  expect(colsurfN2HF10Activity(null)).toBeCloseTo(.08);
  expect(colsurfN2HF10Activity(.2)).toBeGreaterThan(colsurfN2HF10Activity(.8));
 });
 for(const purpose of functions)for(const scale of bands)it(`cubre ${purpose}/${scale}: linajes, hábitats, niveles y destinos`,()=>{
  for(const lineage of lineages)for(const technology of technologies)for(const tier of tiers)for(const destination of destinations){
   const v=createVida38InfrastructureSurfaceVisual386([plan(purpose,lineage,technology,scale,tier,destination)],1,
    null,null,true,destination==='MOON'?.12:1,null,true);
   const colony=v.colonialSitesCOLVIS2[0]!;
   expect(colony).toBeDefined();
   const binding=attachColsurfN2HF10Lighting(colony.site,colony.footprintScene,colony.details)!;
   expect(binding).not.toBeNull();
   const group=colony.site.children.find(o=>o.name==='COLSURF.N2-HF10 luminarias de servicio')!;
   const lamps=group.children.find(o=>o instanceof THREE.InstancedMesh) as THREE.InstancedMesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;
   const lights=group.children.filter((o):o is THREE.PointLight=>o instanceof THREE.PointLight);
   expect(lamps.count).toBeGreaterThan(0);expect(lamps.count).toBeLessThanOrEqual(16);
   expect(lights.length).toBeGreaterThan(0);expect(lights.length).toBeLessThanOrEqual(2);
   binding.update([source(-1)]);expect(lamps.material.opacity).toBeCloseTo(1);
   expect(lights.every(l=>l.intensity>0&&l.distance<=colony.footprintScene)).toBe(true);
   binding.update([source(1)]);expect(lamps.material.opacity).toBeCloseTo(.08);
   expect(lights.every(l=>l.intensity===0)).toBe(true);
   binding.update([source(-1,.8),source(1,.15),source(1,.05)]);
   expect(lamps.material.opacity).toBeGreaterThan(.08);expect(lamps.material.opacity).toBeLessThan(1);
   binding.dispose();binding.dispose();expect(group.parent).toBeNull();
   v.resources.forEach(r=>r.dispose());
  }
 },15000);
 it('apaga el campo estelar por debajo del horizonte y restaura la vista orbital',()=>{
  const star=new THREE.DirectionalLight(0xffffff,2),ambient=new THREE.HemisphereLight(0xffffff,0, .28);
  const gate=colsurfN2CreateStellarHorizonGate([star,ambient],[source(1)]);
  gate.update(new THREE.Vector3(-1,0,0));expect(star.intensity).toBe(0);expect(ambient.intensity).toBeLessThan(.003);
  gate.update(null);expect(star.intensity).toBe(2);expect(ambient.intensity).toBe(.28);
 });
 it('ancla emisores después del apoyo, restaura indicadores y no modifica los módulos',()=>{
  const site=new THREE.Group(),geometry=new THREE.BoxGeometry(1,1,1);
  const original=new THREE.MeshStandardMaterial(),oldMaterial=new THREE.MeshBasicMaterial({opacity:.4});
  const building=new THREE.InstancedMesh(geometry,original,1);
  building.userData={colonialVisual386c:true,elementRoles:['ACCESS']};
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(.01,.025,0),new THREE.Quaternion(),new THREE.Vector3(.006,.008,.006));
  building.setMatrixAt(0,matrix);site.add(building);
  const old=new THREE.InstancedMesh(geometry,oldMaterial,1);
  old.userData={colonialNightIndicators386c3:true};site.add(old);
  const v=createVida38InfrastructureSurfaceVisual386([plan('RESEARCH','HUMANOID','SEALED_SURFACE','OUTPOST','ADVANCED','PLANET')],1,null,null,true,1,null,true);
  const details=v.colonialSitesCOLVIS2[0]!.details;
  const binding=attachColsurfN2HF10Lighting(site,.03,details)!;
  const group=site.children.find(o=>o.name==='COLSURF.N2-HF10 luminarias de servicio')!;
  const lights=group.children.filter((o):o is THREE.PointLight=>o instanceof THREE.PointLight);
  expect(lights.every(l=>l.position.y>.024)).toBe(true);
  binding.update([{x:0,y:-1,z:0,weight01:1}]);expect(oldMaterial.opacity).toBeCloseTo(1);
  const snapshot=new THREE.Matrix4();building.getMatrixAt(0,snapshot);
  expect(snapshot.elements).toEqual(matrix.elements.map(Math.fround));
  binding.dispose();expect(oldMaterial.opacity).toBeCloseTo(.4);expect(building.material).toBe(original);
  expect(site.children).toHaveLength(2);
  building.dispose();old.dispose();geometry.dispose();original.dispose();oldMaterial.dispose();v.resources.forEach(r=>r.dispose());
 });
 it('no inventa luces cuando no existe arquitectura real',()=>{
  const v=createVida38InfrastructureSurfaceVisual386([plan('RESEARCH','HUMANOID','SEALED_SURFACE','OUTPOST','ADVANCED','PLANET')],1,null,null,true,1,null,true);
  expect(attachColsurfN2HF10Lighting(new THREE.Group(),.01,v.colonialSitesCOLVIS2[0]!.details)).toBeNull();
  v.resources.forEach(r=>r.dispose());
 });
});
