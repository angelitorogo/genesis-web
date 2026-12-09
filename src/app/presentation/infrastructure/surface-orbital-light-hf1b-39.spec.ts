import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,orbitalArtificialGainHF1b,orbitalTransmissionHF1b} from './surface-orbital-light-39';
import {createOrbitalStructuralFaceLightsHF1f} from '../system/system-scene-orbital-illumination-visciv6j';
import type {SystemSceneOrbitalRingVisualV1} from '../system/system-scene-artificial-satellites-visciv2';

describe('39.4-HF1b orbital surface optics',()=>{
 it('keeps observer contrast independent of segment illumination and bounds atmospheric extinction',()=>{
  expect(orbitalArtificialGainHF1b(0,1)).toBeGreaterThan(orbitalArtificialGainHF1b(0,0));
  expect(orbitalArtificialGainHF1b(1,1)).toBeGreaterThan(orbitalArtificialGainHF1b(0,1));
  expect(orbitalTransmissionHF1b(0,0)).toBe(1);
  expect(orbitalTransmissionHF1b(1,0)).toBeLessThan(orbitalTransmissionHF1b(1,1));
  expect(orbitalTransmissionHF1b(1,0)).toBeGreaterThan(.3);
 });
 it('reuses canonical face lights, avoids accumulation, and restores materials and resources',()=>{
  const root=new THREE.Group(),ringRoot=new THREE.Group(),pivot=new THREE.Group();root.add(ringRoot);ringRoot.add(pivot);
  const body=new THREE.MeshStandardMaterial({color:0x777777,fog:true,emissiveIntensity:.015});
  const geo=new THREE.BoxGeometry(.02,.016,.1);
  const makeBeam=(radius:number,name:string)=>{const mesh=new THREE.InstancedMesh(geo,body,8);mesh.name=name;
   const pose=new THREE.Object3D();for(let i=0;i<8;i++){const a=i*Math.PI/4;pose.position.set(radius*Math.cos(a),0,radius*Math.sin(a));pose.rotation.y=-a;pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);}pivot.add(mesh);return mesh;};
  const beam=makeBeam(1.7,'Segmented structural ring'),rail=makeBeam(1.6,'VISCIV6g orbital ring rail');
  const beaconMat=new THREE.MeshBasicMaterial({fog:true});const beacon=new THREE.InstancedMesh(geo,beaconMat,1);beacon.setColorAt(0,new THREE.Color(.05,.06,.07));pivot.add(beacon);
  const originalColor=Array.from(beacon.instanceColor!.array);const originalHook=body.onBeforeCompile,originalKey=body.customProgramCacheKey;
  const canonical=createOrbitalStructuralFaceLightsHF1f(pivot);pivot.add(canonical.group);
  const ring:SystemSceneOrbitalRingVisualV1={group:ringRoot,rotationPivot:pivot,materials:[{material:body,baseColor:body.color.clone(),role:'truss'}],resources:canonical.resources,architecturalLightsVISCIV6j:canonical.layers,nightBeaconsVISCIV6g:beacon,beaconRadialsVISCIV6g:[new THREE.Vector3(1,0,0)],beaconColorVISCIV6g:new THREE.Color('#aaddff')};
  const profile=createSurfaceOrbitalProfile39(),observer={night01:1,opticalDensity01:.5,up:new THREE.Vector3(1,0,0),sky:new THREE.Color('#171820')};
  const sources=[{direction:new THREE.Vector3(1,0,0),weight:1}];
  const update=()=>enhanceSurfaceOrbitalLights39(ring.materials,ring,profile,pivot,root,sources,observer);
  root.updateMatrixWorld(true);update();
  expect(body.fog).toBe(false);expect(beaconMat.fog).toBe(false);expect(beaconMat.polygonOffset).toBe(true);expect(beacon.renderOrder).toBe(2);expect(body.emissiveIntensity).toBe(.015);
  const layer=canonical.layers.find(l=>l.sourceHF1f===rail)!;const extra=layer.mesh;
  expect(extra).toBeInstanceOf(THREE.InstancedMesh);expect(extra.count).toBe(32);
  expect(beam.children).toHaveLength(0);expect(rail.children).toHaveLength(0);
  const color=Array.from(extra.instanceColor!.array);const childCount=pivot.children.length;
  update();update();expect(pivot.children).toHaveLength(childCount);expect(Array.from(extra.instanceColor!.array)).toEqual(color);
  expect(body.customProgramCacheKey()).toContain('HF1b.orbitalOptics');
  ringRoot.visible=false;expect(extra.parent?.parent?.parent?.visible).toBe(false);ringRoot.visible=true;
  restoreSurfaceOrbitalLights39(profile);restoreSurfaceOrbitalLights39(profile);
  expect(body.fog).toBe(true);expect(beaconMat.fog).toBe(true);expect(beaconMat.polygonOffset).toBe(false);expect(beacon.renderOrder).toBe(0);expect(body.onBeforeCompile).toBe(originalHook);expect(body.customProgramCacheKey).toBe(originalKey);
  expect(rail.children).toHaveLength(0);expect(extra.parent).toBe(canonical.group);expect(Array.from(beacon.instanceColor!.array)).toEqual(originalColor);
  expect(profile.assets.size).toBe(0);expect(profile.materials.size).toBe(0);
  canonical.resources.forEach(r=>r.dispose());beam.dispose();rail.dispose();beacon.dispose();geo.dispose();body.dispose();beaconMat.dispose();
 });
 it('enhances station windows without turning structural metal into emitters',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group(),station=new THREE.Group();root.add(pivot);pivot.add(station);station.position.x=2;
  const hull=new THREE.MeshStandardMaterial({emissiveIntensity:.015}),window=new THREE.MeshStandardMaterial({emissive:0x5599aa,emissiveIntensity:.12});
  const geo=new THREE.BoxGeometry();station.add(new THREE.Mesh(geo,hull),new THREE.Mesh(geo,window));
  const bindings=[{material:hull,baseColor:hull.color.clone(),role:'body' as const},{material:window,baseColor:new THREE.Color('#aaddff'),role:'window' as const}];
  const profile=createSurfaceOrbitalProfile39(),observer={night01:0,opticalDensity01:0,up:new THREE.Vector3(1,0,0),sky:new THREE.Color(0)};
  const update=(night01:number)=>enhanceSurfaceOrbitalLights39(bindings,undefined,profile,pivot,root,[{direction:new THREE.Vector3(1,0,0),weight:1}],{...observer,night01});
  update(0);const day=window.emissiveIntensity;update(1);expect(window.emissiveIntensity).toBeGreaterThan(day*3);expect(hull.emissiveIntensity).toBe(.015);
  restoreSurfaceOrbitalLights39(profile);expect(window.emissiveIntensity).toBe(.12);geo.dispose();hull.dispose();window.dispose();
 });
});
