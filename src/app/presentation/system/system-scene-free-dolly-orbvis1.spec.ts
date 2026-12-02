import * as THREE from 'three';
import { freeDollyAnchor, freeDollyNavigationDepth, freeDollyStep, preferFreeDollyAnchor } from './system-scene-free-dolly-orbvis1';
import { SystemSceneCameraController } from './system-scene-camera-controller';

describe('ORBVIS.1R2 — navegación libre con profundidad del cuerpo', () => {
  const origin = {x:0,y:0,z:0};
  const ray = {x:0,y:0,z:-1};
  it('prefers a foreground solid intersection rather than an assisted distant body', () => {
    const front = freeDollyAnchor(origin, ray, {x:0,y:0,z:-100}, 2, .01)!;
    const back = freeDollyAnchor(origin, ray, {x:0,y:0,z:-300}, .2, .01)!;
    const nearby = freeDollyAnchor(origin, ray, {x:.5,y:0,z:-90}, .1, .01)!;
    expect(preferFreeDollyAnchor(back, front)).toBe(front);
    expect(preferFreeDollyAnchor(front, nearby)).toBe(front);
    expect(freeDollyAnchor(origin, ray, {x:0,y:0,z:1}, .1, .01)).toBeNull();
  });
  it('keeps moving through empty space even at the pivot floor', () => {
    const step = freeDollyStep({wheelPixels:-100,pivotDistance:.08,forwardCosine:1,
      minimumPivot:.08,maximumPivot:100,near:.01,anchor:null});
    expect(step.travel).toBeGreaterThan(0);
    expect(step.targetDistance).toBe(.08);
  });
  it('approaches a distant planet without selecting it, preserving the cursor projection', () => {
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    canvas.getBoundingClientRect = () => new DOMRect(0,0,1200,600);
    const camera = new THREE.PerspectiveCamera(44,2,.01,10000);
    const planet = new THREE.Vector3();
    let picked = 0;
    const controller = new SystemSceneCameraController(camera,canvas,()=>{},()=>{picked++;},
      (o,r,t)=>freeDollyAnchor(o,r,planet,.3,t));
    try {
      controller.frameSystem(100,false,300);
      camera.updateMatrixWorld(true);
      const forward = camera.getWorldDirection(new THREE.Vector3());
      const right = new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      planet.copy(camera.position).addScaledVector(forward,340).addScaledVector(right,100);
      const ndc = planet.clone().project(camera);
      const x = (ndc.x+1)*600, y=(1-ndc.y)*300;
      const wheel = (deltaY:number)=>canvas.dispatchEvent(new WheelEvent('wheel',{
        deltaY,clientX:x,clientY:y,cancelable:true,bubbles:true}));
      for(let i=0;i<80;i++)wheel(-100);
      camera.updateMatrixWorld(true);
      expect(camera.position.distanceTo(planet)).toBeCloseTo(.316,6);
      expect(planet.clone().project(camera).x).toBeCloseTo(ndc.x,6);
      expect(planet.clone().project(camera).y).toBeCloseTo(ndc.y,6);
      expect(picked).toBe(0);
      wheel(100);
      expect(camera.position.distanceTo(planet)).toBeGreaterThan(.316);
      controller.resetView();
      expect(camera.position.distanceTo(planet)).toBeGreaterThan(300);
    } finally {controller.dispose();canvas.remove();}
  });
  it('keeps native tracking wheel and restores free wheel on stop', () => {
    const canvas=document.createElement('canvas');document.body.appendChild(canvas);
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,800,600);
    const camera=new THREE.PerspectiveCamera(44,800/600,.01,1000);
    let resolutions=0;
    const controller=new SystemSceneCameraController(camera,canvas,()=>{},()=>{},()=>{resolutions++;return null;});
    const wheel=()=>canvas.dispatchEvent(new WheelEvent('wheel',{deltaY:-100,clientX:400,clientY:300,cancelable:true,bubbles:true}));
    try {
      controller.frameSystem(10);
      controller.beginBodyTracking(new THREE.Vector3(),.1);
      controller.updateBodyTracking(new THREE.Vector3(),0);
      controller.updateBodyTracking(new THREE.Vector3(),500);
      wheel();expect(resolutions).toBe(0);
      controller.stopBodyTracking();wheel();expect(resolutions).toBe(1);
      controller.frameSystem(10,true);wheel();expect(resolutions).toBe(1);
    } finally {controller.dispose();canvas.remove();}
  });
});


describe('ORBVIS.1R2-HF1 — tránsito libre entre subsistemas', () => {
  it('crosses a long empty corridor even when the pivot is at its minimum', () => {
    for (const extent of [50, 500, 5000]) {
      let position = 0;
      let pivot = .08;
      for (let i=0; i<200 && position<extent; i++) {
        const navigationDepth = freeDollyNavigationDepth(pivot,extent,.08,null,
          Math.min(position+.1,Math.hypot(extent-position,extent*.05)));
        const step=freeDollyStep({wheelPixels:-100,pivotDistance:pivot,forwardCosine:1,
          minimumPivot:.08,maximumPivot:extent*20,near:.01,anchor:null,navigationDepth});
        position+=step.travel; pivot=step.targetDistance;
      }
      expect(position).toBeGreaterThanOrEqual(extent);
      expect(pivot).toBeCloseTo(.08,10);
    }
  });
  it('uses the wide region depth for travel without snapping or changing the pivot', () => {
    const depth=freeDollyNavigationDepth(.08,500,.08,400,2);
    const step=freeDollyStep({wheelPixels:-100,pivotDistance:.08,forwardCosine:1,
      minimumPivot:.08,maximumPivot:10000,near:.01,anchor:null,navigationDepth:depth});
    expect(step.travel).toBeGreaterThan(60);
    expect(step.targetDistance).toBe(.08);
  });
  it('travels from the overview through empty space and then reaches a planet without selecting it', () => {
    const canvas=document.createElement('canvas');document.body.appendChild(canvas);
    canvas.getBoundingClientRect=()=>new DOMRect(0,0,1200,600);
    const camera=new THREE.PerspectiveCamera(44,2,.01,100000);
    const planet=new THREE.Vector3();
    let picked=0, allowDisc=false;
    const controller=new SystemSceneCameraController(camera,canvas,()=>{},()=>{picked++;},(o,r,t)=>{
      const distance=new THREE.Vector3(o.x,o.y,o.z).distanceTo(planet);
      return {anchor:allowDisc?freeDollyAnchor(o,r,planet,.3,t):null,
        regionDepth:null,nearestDistance:distance};
    });
    try {
      controller.frameSystem(1000,false,3000);
      camera.updateMatrixWorld(true);
      const forward=camera.getWorldDirection(new THREE.Vector3());
      planet.copy(camera.position).addScaledVector(forward,4000);
      const wheel=(deltaY:number)=>canvas.dispatchEvent(new WheelEvent('wheel',{
        deltaY,clientX:600,clientY:300,cancelable:true,bubbles:true}));
      for(let i=0;i<200 && camera.position.distanceTo(planet)>20;i++)wheel(-100);
      expect(camera.position.distanceTo(planet)).toBeLessThan(20);
      allowDisc=true;
      for(let i=0;i<80;i++)wheel(-100);
      expect(camera.position.distanceTo(planet)).toBeCloseTo(.316,6);
      expect(picked).toBe(0);
      wheel(100);expect(camera.position.distanceTo(planet)).toBeGreaterThan(.316);
      controller.resetView();expect(camera.position.distanceTo(planet)).toBeCloseTo(4000,5);
    } finally {controller.dispose();canvas.remove();}
  });
});
