import {describe,expect,it,vi} from 'vitest';
import * as THREE from 'three';
import {ScientificBodyPreview} from './scientific-body-preview';
import {surfaceRegion39} from '../surface-scene/surface-coordinates-39';
import {SkyClock407} from '../../simulation/astronomy/sky-clock-407';

// Mirror the WritableSignal operations used by the production component.
function signalDouble<T>(value:T){
  return Object.assign(()=>value,{
    set:(v:T)=>{value=v;},
    update:(updater:(current:T)=>T)=>{value=updater(value);},
  });
}

/** Production capture and close paths, without allocating a WebGL context. */
function fixture(autoRotate=false){
  const root=new THREE.Group(),camera=new THREE.PerspectiveCamera(38,1.9,.01,80);
  root.position.set(.13,-.04,.22);root.rotation.set(.37,-.92,.1);
  camera.position.set(1.7,.3,2.4);camera.lookAt(0,0,0);camera.zoom=1.2;
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,8,6));root.add(mesh);
  const marker=new THREE.Object3D();marker.position.set(.1,.2,.9);mesh.add(marker);
  const selected=surfaceRegion39('G1/S2/O3/B4',458,2.1337,-89.0401)!;
  const fit=vi.fn(),resize=vi.fn();
  const component:ScientificBodyPreview=Object.assign(Object.create(ScientificBodyPreview.prototype),{
    root,camera,cameraDistance:2.9,platformId:'server',autoRotate:signalDouble(autoRotate),
    surfaceOrbitalReturn39:null,surfaceOrbitalPlaceholderHeight39:signalDouble(0),
    environmentLocalOpen396:signalDouble(true),environmentLocalRows396:signalDouble([{label:"Región",value:"Prueba"}]),
    surfaceTemporal39:null,surfacePickMode39:signalDouble(true),surfaceRegionSelected39:signalDouble(selected),
    surfaceMarker39:marker,surfaceMesh39:mesh,surfaceExplorationActive39:signalDouble(true),
    activeSurfaceRegion39:signalDouble(selected),surfaceNearbyColony39:false,surfaceObserverLocal39:null,
    naturalSurfaceSite39:null,colonyInspectionIndexCOLVIS2:signalDouble<number|null>(null),
    localSpinSimulationDay:12,localSimulationDay:34,colonySkyCadenceN1:null,
    colonySkyElapsedRealSecondsN1:0,colonyOrbitEpochSimulationDayN1:34,
    lunarEntryPhasesHF11R3:new Map(),lunarPhaseOffsetsHF11R3:new Map([[1,.25]]),colonyBodySpinOffsetsHF11R1:new Map(),colonySpinAnchors405:new Map(),
    colonySpeedIndexHF12:signalDouble(0),colonyTimeDirectionHF15:signalDouble(1),colonyAnimationPausedN2:signalDouble(false),
    skyTimeMode401:signalDouble('PHYSICAL'),skyPanelOpen401:signalDouble(true),skyPanelData401:signalDouble(null),skyPanelTick401:0,
    colonyCameraModeN2:signalDouble('ORBIT'),colonyFreeEyeLocalN2:null,colonyFreeYawN2:0,colonyFreePitchN2:0,colonyFreeZoomN2:1,
    colonyOrbitAzimuthT7n:0,colonyOrbitElevationT7n:.7,colonyInspectionZoomCOLVIS2:1,
    colonyPreviousAutoRotateHF11R3:autoRotate,infrastructureVisuals:[],
    artificialSatelliteBindings:[],artificialSatellitesVisible:signalDouble(true),surfaceOrbitalVisible39:signalDouble(true),
    activeSurfaceMesh39:()=>mesh,activeSurfaceKey39:()=>selected.latitude.toString(),
    restoreLunarPhasesHF11R3:vi.fn(),detachColonySurfaceContextT7e:vi.fn(),
    applyPreviewMoonScaleORBVIS2:vi.fn(),unlockBackgroundScrollT7d:vi.fn(),
    fitCurrentModelCamera:fit,resize,lastAnimationTimestampMs:55,
    updateLocalOrbitalDynamics:vi.fn(),updateLocalSpinDynamics:vi.fn(),
  });
  root.updateMatrixWorld(true);
  const initialCamera=camera.clone(),initialRoot=root.quaternion.clone(),initialPosition=root.position.clone();
  const initialMarker=marker.getWorldPosition(new THREE.Vector3()).project(camera);
  function enter(){
    component['captureSurfaceOrbitalReturn39']();
    component.colonyInspectionIndexCOLVIS2.set(-2);
    marker.visible=false;
    camera.position.set(.002,1.002,.003);camera.zoom=4;camera.near=.000001;camera.far=3;camera.fov=65;camera.lookAt(0,1,0);
    root.position.set(0,0,0);root.rotation.set(1,2,3);component['cameraDistance']=9;
    component['localSpinSimulationDay']=48;component['localSimulationDay']=91;
    component['lunarPhaseOffsetsHF11R3'].set(1,8);
    component['colonySkyElapsedRealSecondsN1']=172800;component.colonyAnimationPausedN2.set(true);
  }
  return {component,root,camera,marker,selected,fit,resize,initialCamera,initialRoot,initialPosition,initialMarker,enter,dispose:()=>{mesh.geometry.dispose();(mesh.material as THREE.Material).dispose();}};
}

describe('GENESIS 39.2-HF2 — retorno a la ficha orbital',()=>{
  it.each([false,true])('restaura cámara, marcador y fase orbital, autoRotate=%s',autoRotate=>{
    const f=fixture(autoRotate),c=f.component;
    try{
      f.enter();c.exitColonyInspectionCOLVIS2();
      expect(c.environmentLocalOpen396()).toBe(false);expect(c.environmentLocalRows396()).toEqual([]);
      expect(f.fit).not.toHaveBeenCalled();expect(f.resize).toHaveBeenCalledTimes(1);
      expect(f.camera.position.toArray()).toEqual(f.initialCamera.position.toArray());
      expect(f.camera.quaternion.toArray()).toEqual(f.initialCamera.quaternion.toArray());
      expect(f.camera.up.toArray()).toEqual(f.initialCamera.up.toArray());
      expect([f.camera.zoom,f.camera.fov,f.camera.near,f.camera.far]).toEqual([1.2,38,.01,80]);
      expect(f.root.position.toArray()).toEqual(f.initialPosition.toArray());
      expect(f.root.quaternion.toArray()).toEqual(f.initialRoot.toArray());
      expect(c['cameraDistance']).toBe(2.9);expect(c['localSimulationDay']).toBe(34);expect(c['localSpinSimulationDay']).toBe(12);
      expect(c['lunarPhaseOffsetsHF11R3'].get(1)).toBe(.25);
      expect(c.autoRotate()).toBe(autoRotate);expect(c['lastAnimationTimestampMs']).toBeNull();
      expect(c.surfacePickMode39()).toBe(true);expect(c.surfaceRegionSelected39()).toBe(f.selected);
      expect(f.marker.visible).toBe(true);
      expect(f.marker.getWorldPosition(new THREE.Vector3()).project(f.camera).distanceTo(f.initialMarker)).toBeLessThan(1e-10);
      // The independent surface clock survives the orbital rewind.
      expect(c['surfaceTemporal39']?.spinDay).toBe(48);expect(c['surfaceTemporal39']?.orbitDay).toBe(91);
      expect(c['surfaceTemporal39']?.elapsed).toBe(172800);expect(c['surfaceTemporal39']?.paused).toBe(true);
      expect(c['surfaceTemporal39']?.timeMode401).toBe('PHYSICAL');expect(c.skyPanelOpen401()).toBe(false);expect(c.skyTimeMode401()).toBe('INSPECTION');
      expect(c['surfaceOrbitalReturn39']).toBeNull();expect(c.surfaceOrbitalPlaceholderHeight39()).toBe(0);
      // Next visit captures the new framing, not the one from the first visit.
      f.camera.position.x+=.7;const next=f.camera.position.clone();f.enter();c.exitColonyInspectionCOLVIS2();
      expect(f.camera.position.toArray()).toEqual(next.toArray());
    }finally{f.dispose();}
  });
  it.each([false,true])('restaura también la visibilidad orbital de la ficha: %s',visible=>{
    const f=fixture();try{
      const orbitalRoot=new THREE.Group(),pivot=new THREE.Group(),guide=new THREE.Object3D();
      orbitalRoot.add(pivot,guide);f.root.add(orbitalRoot);
      f.enter();orbitalRoot.visible=!visible;guide.visible=false;
      Object.assign(f.component,{artificialSatelliteBindings:[{orbitPivot:pivot,orbitLine39:guide}],
        artificialSatellitesVisible:signalDouble(visible)});
      f.component.exitColonyInspectionCOLVIS2();
      expect(orbitalRoot.visible).toBe(visible);expect(guide.visible).toBe(true);
      expect(f.camera.position.toArray()).toEqual(f.initialCamera.position.toArray());
    }finally{f.dispose();}
  });
  it.each([false,true])('el reloj superficial compartido no sustituye la fase ni la pausa de la ficha: %s',autoRotate=>{
    const f=fixture(autoRotate),c=f.component;
    try{
      const clock=new SkyClock407(100,.3);
      clock.configure({mode:'PHYSICAL',factor:720,direction:-1,paused:true},0);
      Object.assign(c,{visualClock407:clock,sharedClockFactor407:signalDouble<number|null>(720)});
      f.enter();c.exitColonyInspectionCOLVIS2();
      expect(c['localSimulationDay']).toBe(34);expect(c['localSpinSimulationDay']).toBe(12);
      expect(c.autoRotate()).toBe(autoRotate);
      expect(f.camera.position.toArray()).toEqual(f.initialCamera.position.toArray());
      expect(clock.state).toEqual({mode:'PHYSICAL',factor:720,direction:-1,paused:true});
      c.toggleAutoRotate();expect(c.autoRotate()).toBe(!autoRotate);
      expect(clock.state.paused).toBe(true);
      c['applyVisualDay407'](999);expect(c['localSimulationDay']).toBe(34);
    }finally{f.dispose();}
  });
  it('no traslada la cámara guardada a una nueva escena',()=>{
    const f=fixture();try{
      f.component['captureSurfaceOrbitalReturn39']();
      f.component['root']=new THREE.Group();
      f.camera.position.set(3,4,5);
      expect(f.component['restoreSurfaceOrbitalReturn39']()).toBe(false);
      expect(f.camera.position.toArray()).toEqual([3,4,5]);
      expect(f.component['surfaceOrbitalReturn39']).toBeNull();
    }finally{f.dispose();}
  });
  it('mantiene el encuadre automático histórico al salir de una colonia sin captura orbital',()=>{
    const f=fixture();try{
      f.component.surfaceExplorationActive39.set(false);
      f.component.colonyInspectionIndexCOLVIS2.set(0);
      f.component.exitColonyInspectionCOLVIS2();expect(f.fit).toHaveBeenCalledTimes(1);
    }finally{f.dispose();}
  });
});
