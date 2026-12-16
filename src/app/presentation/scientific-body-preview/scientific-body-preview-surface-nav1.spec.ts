import {describe,it,expect,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';

// Exercise the real common planet/moon controller, without WebGL or Angular DI.
function fixture(index:number,free=false,footprint=.00015){
 const site=new THREE.Group(),root=new THREE.Group(),scene=new THREE.Scene();scene.add(root);root.add(site);
 const radius=footprint*6666.6667,extent=footprint*200;
 const marker=new THREE.Vector3(footprint*2,0,0);
 const sample=vi.fn((x:number,z:number)=>Math.hypot(x,z)<extent?Math.abs(z)*.1:null);
 const envelope={maximumY:extent*.1,sampleAt:sample,upperAt:(x:number,z:number,p:number)=>(sample(x,z)??0)+p*.1};
 const camera=new THREE.PerspectiveCamera(45,1.5,.001,80);
 const captures=new Set<number>();
 const canvas={clientHeight:800,focus:vi.fn(),setPointerCapture:(id:number)=>captures.add(id),hasPointerCapture:(id:number)=>captures.has(id),releasePointerCapture:(id:number)=>captures.delete(id)};
 const c:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
  root,scene,camera,canvasRef:{nativeElement:canvas},colonyInspectionIndexCOLVIS2:()=>index,colonyCameraModeN2:()=>free?'FREE':'ORBIT',
  activeSurfaceSite39:()=>({site,footprintScene:footprint,bodyRadiusScene:radius}),
  colonySurfaceContextT7e:{navigationExtent39:extent,aerialEnvelope39:()=>envelope,sampleGroundAt:sample},
  surfaceObserverLocal39:marker,surfaceNavAnchor39:null,surfaceNavKeys39:new Set<string>(),surfaceNavTouches39:new Map(),surfaceNavShift39:false,
  surfaceNavPan39:false,surfaceNavMultiTouch39:false,pointerId:null,
  colonyFreeEyeLocalN2:new THREE.Vector3(marker.x,footprint*1.85,marker.z),colonyFreeYawN2:0,colonyFreePitchN2:0,colonyFreeZoomN2:1,
  colonyOrbitAzimuthT7n:0,colonyOrbitElevationT7n:.82,colonyInspectionZoomCOLVIS2:1,
  aerialPoseCacheHF1:{site,envelope,pose:{eye:{x:marker.x,y:footprint*20,z:footprint*10},target:marker,clearance:footprint*.12,distance:footprint*20}},
  updateColonyInspectionCameraCOLVIS2:vi.fn(),cancelColonyMoonTrackingN2:vi.fn(),colonyStarFollowingN2:{set:vi.fn()},colonyStarAimIndexN2:null,colonyStarFeedbackN2:{set:vi.fn()}
 });
 const key=(value:string,shift=false)=>({key:value,shiftKey:shift,preventDefault:vi.fn()} as unknown as KeyboardEvent);
 const pointer=(id:number,x:number,y:number,ctrl=false,touch=false)=>({pointerId:id,clientX:x,clientY:y,ctrlKey:ctrl,shiftKey:false,button:0,buttons:1,pointerType:touch?'touch':'mouse',type:'pointerup'} as PointerEvent);
 return {c,marker,sample,captures,key,pointer,footprint};
}

describe('NAV.1 · production controller in planetary and lunar inspections',()=>{
 it.each([-2,0])('moves aerial focus without moving the selected geographic marker; index %i',index=>{
  const {c,marker,key,pointer}=fixture(index,false,index===0?.000003:.00015);
  const original=marker.clone(),yaw=c['colonyOrbitAzimuthT7n'];
  c.onPointerDown(pointer(1,10,10,true));c.onPointerMove(pointer(1,80,40,true));c.onPointerUp(pointer(1,80,40,true));
  expect(c['surfaceNavAnchor39']).not.toBeNull();expect(c['surfaceNavAnchor39']!.distanceTo(original)).toBeGreaterThan(0);
  expect(marker.equals(original)).toBe(true);expect(c['colonyOrbitAzimuthT7n']).toBe(yaw);
  const first=c['surfaceNavAnchor39']!.clone();c.onKeyDown(key('w'));c['tickSurfaceNavigation39'](.05);
  expect(c['surfaceNavAnchor39']!.z).toBeLessThan(first.z);
  c.onSurfaceNavigationKeyUp39(key('w'));const end=c['surfaceNavAnchor39']!.clone();c['tickSurfaceNavigation39'](.05);
  expect(c['surfaceNavAnchor39']!.equals(end)).toBe(true);
 });
 it.each([-2,0])('free camera stays over measured support, and no movement persists after blur; index %i',index=>{
  const {c,key,sample,footprint}=fixture(index,true,index===0?.000003:.00015);
  c.onKeyDown(key('w',true));for(let i=0;i<20;i++)c['tickSurfaceNavigation39'](.05);
  const eye=c['colonyFreeEyeLocalN2']!;expect(eye.z).toBeGreaterThan(0);
  expect(eye.y).toBeGreaterThan(sample(eye.x,eye.z)!+footprint*1.8);
  expect(c['colonyFreeYawN2']).toBe(0);expect(c['cancelColonyMoonTrackingN2']).toHaveBeenCalled();
  c.onSurfaceNavigationBlur39();const end=eye.clone();c['tickSurfaceNavigation39'](.05);
  expect(c['colonyFreeEyeLocalN2']!.equals(end)).toBe(true);
 });
 it('does not rotate when moving two fingers; releases captures and preserves pinch',()=>{
  const {c,pointer,captures}=fixture(-2);
  c.onPointerDown(pointer(1,100,100,false,true));c.onPointerDown(pointer(2,200,100,false,true));
  c.onPointerMove(pointer(1,75,120,false,true));c.onPointerMove(pointer(2,225,120,false,true));
  expect(c['surfaceNavAnchor39']).not.toBeNull();expect(c['colonyOrbitAzimuthT7n']).toBe(0);
  expect(c['colonyInspectionZoomCOLVIS2']).toBeLessThan(1);
  c.onPointerUp(pointer(1,75,120,false,true));c.onPointerUp(pointer(2,225,120,false,true));
  expect(captures.size).toBe(0);expect(c['surfaceNavTouches39'].size).toBe(0);
 });
});
