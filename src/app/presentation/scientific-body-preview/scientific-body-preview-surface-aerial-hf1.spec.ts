import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';
import {createAerialEnvelope39,aerialOpticalZoomHF4e,aerialHeightRatio409HF1,aerialCameraZoom409HF1,aerialAltitudeMetersHF4i,formatAerialAltitudeHF4i,AERIAL_ELEVATION_MIN_39,AERIAL_ELEVATION_MAX_39} from '../infrastructure/surface-aerial-camera-39';

describe('39.3-HF1 — shared surface/colonial camera production controller',()=>{
 it.each([-2,0])('safe physical zoom, mouse and keyboard; inspection index %i',index=>{
  const scene=new THREE.Scene(),root=new THREE.Group(),site=new THREE.Group(),camera=new THREE.PerspectiveCamera(45,1.6,.001,80);
  scene.add(root);root.add(site);site.position.y=1;root.rotation.set(.2,.5,-.4);
  const radius=1,footprint=.00015,anchor={x:.0006,y:0,z:-.0003};
  const envelope=createAerialEnvelope39([{positions:[-1,0,-1,1,0,-1,1,.01,1,-1,.01,1],indices:[0,1,2,0,2,3]}],1);
  const sampleBelow=vi.fn((x:number,z:number)=>envelope.sampleAt?.(x,z)??null);
  const altitude=vi.fn();
  const radiusEarth=index===-2?1:.25;
  let mode:'ORBIT'|'FREE'='ORBIT';
  const terrain={aerialEnvelope39:vi.fn(()=>({...envelope,sampleAt:sampleBelow})),sampleGroundAt:vi.fn(()=>envelope.upperAt(anchor.x,anchor.z,0)),setZoom:vi.fn(),updateFrame:vi.fn()};
  const c:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
   scene,root,camera,colonyInspectionIndexCOLVIS2:()=>index,colonyCameraModeN2:()=>mode,
   activeSurfaceSite39:()=>({site,footprintScene:footprint,bodyRadiusScene:radius}),colonySurfaceContextT7e:terrain,
   surfaceObserverLocal39:new THREE.Vector3(anchor.x,anchor.y,anchor.z),colonyOrbitAzimuthT7n:0,colonyOrbitElevationT7n:.82,
   colonyInspectedMoonHF11R1:index===0?{radiusEarth}:null,colonyInspectedPlanetHF11R1:{radiusEarth:1},
   aerialAltitudeLabelHF4i:{set:altitude},colonyInspectionZoomCOLVIS2:1,aerialPoseCacheHF1:null,pointerId:1,pointerX:0,pointerY:0,pointerStartXT7c:0,pointerStartYT7c:0,
  });
  const assertSafe=()=>{
   const p=site.worldToLocal(camera.position.clone());
   expect(p.y).toBeGreaterThan(envelope.upperAt(p.x,p.z,footprint*.12));
   const ratio=aerialHeightRatio409HF1(p.y,envelope.upperAt(p.x,p.z,0),radius);
   expect(camera.zoom).toBeCloseTo(aerialCameraZoom409HF1(camera.fov,camera.aspect,ratio,aerialOpticalZoomHF4e(c['colonyInspectionZoomCOLVIS2'])));
   expect(camera.getEffectiveFOV()).toBeLessThanOrEqual(38+1e-10);
   expect(altitude).toHaveBeenLastCalledWith(formatAerialAltitudeHF4i(aerialAltitudeMetersHF4i(p.y,envelope.upperAt(p.x,p.z,0),radius,radiusEarth)));return p;
  };
  c['updateColonyInspectionCameraCOLVIS2']();const far=assertSafe();
  const angularWidth=()=>camera.projectionMatrix.elements[5]!*.01;
  const skyBefore=angularWidth(),initialZoom=camera.zoom;
  for(let i=0;i<60;i++)c.onWheel({deltaY:-1,preventDefault:()=>{}} as WheelEvent);
  expect(assertSafe().distanceTo(new THREE.Vector3(anchor.x,terrain.sampleGroundAt(),anchor.z))).toBeLessThan(far.distanceTo(new THREE.Vector3(anchor.x,terrain.sampleGroundAt(),anchor.z)));
  expect(angularWidth()/skyBefore).toBeCloseTo(3/initialZoom);
  c.onPointerMove({pointerId:1,clientX:800,clientY:-100000} as PointerEvent);assertSafe();
  expect(c['colonyOrbitElevationT7n']).toBe(AERIAL_ELEVATION_MIN_39);
  c.onPointerMove({pointerId:1,clientX:-800,clientY:100000} as PointerEvent);assertSafe();
  expect(c['colonyOrbitElevationT7n']).toBe(AERIAL_ELEVATION_MAX_39);
  for(let i=0;i<60;i++)c.onKeyDown({key:'-',preventDefault:()=>{}} as KeyboardEvent);
  assertSafe();expect(terrain.aerialEnvelope39).toHaveBeenCalledTimes(1);
  const before=assertSafe(),samples=sampleBelow.mock.calls.length,updates=altitude.mock.calls.length;
  root.rotation.set(1,-.8,2);c['updateColonyInspectionCameraCOLVIS2']();
  expect(sampleBelow).toHaveBeenCalledTimes(samples);expect(altitude).toHaveBeenCalledTimes(updates);
  expect(assertSafe().distanceTo(before)).toBeLessThan(1e-10);
  const beforeResize=camera.zoom;camera.aspect=3.5;c['updateColonyInspectionCameraCOLVIS2']();
  expect(camera.zoom).toBeGreaterThan(beforeResize);
  expect(sampleBelow).toHaveBeenCalledTimes(samples);
  expect(assertSafe().distanceTo(before)).toBeLessThan(1e-10);
  // Free look retains its own optical zoom and the original base lens.
  mode='FREE';c['colonyFreeEyeLocalN2']=new THREE.Vector3(.001,.02,.003);
  c['colonyFreeYawN2']=0;c['colonyFreePitchN2']=0;c['colonyFreeZoomN2']=.8;
  c['updateColonyInspectionCameraCOLVIS2']();expect(camera.zoom).toBe(.8);expect(camera.fov).toBe(45);
  mode='ORBIT';c['updateColonyInspectionCameraCOLVIS2']();assertSafe();
 });
});
