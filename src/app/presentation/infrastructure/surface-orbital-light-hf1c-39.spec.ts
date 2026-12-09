import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {createSurfaceOrbitalProfile39,enhanceSurfaceOrbitalLights39,restoreSurfaceOrbitalLights39,orbitalArtificialGainHF1b} from './surface-orbital-light-39';
import {createOrbitalStructuralFaceLightsHF1f} from '../system/system-scene-orbital-illumination-visciv6j';
import type {SystemSceneOrbitalRingVisualV1} from '../system/system-scene-artificial-satellites-visciv2';

describe('39.4-HF1c anti-flicker and metallic orbital surface rendering',()=>{
 it('mounts anti-z-fight light strips with stable colors on the structural rail',()=>{
  const root=new THREE.Group(),ringRoot=new THREE.Group(),pivot=new THREE.Group();root.add(ringRoot);ringRoot.add(pivot);
  const body=new THREE.MeshStandardMaterial({color:0x777777,fog:true,metalness:.2,roughness:.8});
  const geo=new THREE.BoxGeometry(.02,.016,.1);
  const rail=new THREE.InstancedMesh(geo,body,8);rail.name='VISCIV6g orbital ring rail';
  const pose=new THREE.Object3D();for(let i=0;i<8;i++){const a=i*Math.PI/4;pose.position.set(1.6*Math.cos(a),0,1.6*Math.sin(a));pose.rotation.y=-a;pose.updateMatrix();rail.setMatrixAt(i,pose.matrix);}pivot.add(rail);
  const canonical=createOrbitalStructuralFaceLightsHF1f(pivot);pivot.add(canonical.group);
  const ring:SystemSceneOrbitalRingVisualV1={group:ringRoot,rotationPivot:pivot,materials:[{material:body,baseColor:body.color.clone(),role:'panel'}],resources:canonical.resources,architecturalLightsVISCIV6j:canonical.layers};
  const profile=createSurfaceOrbitalProfile39();
  const observer={night01:1,opticalDensity01:.4,up:new THREE.Vector3(0,1,0),sky:new THREE.Color('#10131a')};
  const source=[{direction:new THREE.Vector3(1,0,0),weight:1}];
  root.updateMatrixWorld(true);
  enhanceSurfaceOrbitalLights39(ring.materials,ring,profile,pivot,root,source,observer);
  const extra=canonical.layers[0]!.mesh;
  expect(extra).toBeInstanceOf(THREE.InstancedMesh);
  expect((extra.material as THREE.MeshBasicMaterial).polygonOffset).toBe(true);
  expect((extra.material as THREE.MeshBasicMaterial).depthWrite).toBe(false);
  const before=Array.from(extra.instanceColor!.array);
  enhanceSurfaceOrbitalLights39(ring.materials,ring,profile,pivot,root,source,observer);
  expect(Array.from(extra.instanceColor!.array)).toEqual(before);
  restoreSurfaceOrbitalLights39(profile);
  expect(extra.parent).toBe(canonical.group);canonical.resources.forEach(r=>r.dispose());rail.dispose();geo.dispose();body.dispose();
 });

 it('restores and enhances metallic response without turning hulls into flat grey blocks',()=>{
  const root=new THREE.Group(),pivot=new THREE.Group();root.add(pivot);
  const hull=new THREE.MeshStandardMaterial({color:0x808080,metalness:.1,roughness:.9,envMapIntensity:.4,emissiveIntensity:.02});
  const windowM=new THREE.MeshStandardMaterial({color:0x777777,emissive:0x88ccff,emissiveIntensity:.1});
  const geo=new THREE.BoxGeometry();pivot.add(new THREE.Mesh(geo,hull),new THREE.Mesh(geo,windowM));
  const bindings=[
   {material:hull,baseColor:hull.color.clone(),role:'panel' as const},
   {material:windowM,baseColor:new THREE.Color('#aaddff'),role:'window' as const},
  ];
  enhanceSurfaceOrbitalLights39(bindings,undefined,createSurfaceOrbitalProfile39(),pivot,root,[{direction:new THREE.Vector3(1,0,0),weight:1}],{night01:1,opticalDensity01:0,up:new THREE.Vector3(0,1,0),sky:new THREE.Color('#000')});
  expect(hull.metalness).toBeGreaterThan(.75);
  expect(hull.roughness).toBeLessThan(.35);
  expect(hull.envMapIntensity).toBeGreaterThan(1);
  expect(windowM.emissiveIntensity).toBeGreaterThan(orbitalArtificialGainHF1b(0,1)*.2);
  geo.dispose();hull.dispose();windowM.dispose();
 });
});
