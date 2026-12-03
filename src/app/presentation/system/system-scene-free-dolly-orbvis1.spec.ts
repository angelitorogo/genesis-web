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
      for(let i=0;i<200;i++)wheel(-100);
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
      controller.frameSystem(1000,true,3000,true);
      camera.updateMatrixWorld(true);
      const forward=camera.getWorldDirection(new THREE.Vector3());
      planet.copy(camera.position).addScaledVector(forward,4000);
      const wheel=(deltaY:number)=>canvas.dispatchEvent(new WheelEvent('wheel',{
        deltaY,clientX:600,clientY:300,cancelable:true,bubbles:true}));
      for(let i=0;i<500 && camera.position.distanceTo(planet)>20;i++)wheel(-100);
      expect(camera.position.distanceTo(planet)).toBeLessThan(20);
      allowDisc=true;
      for(let i=0;i<200;i++)wheel(-100);
      expect(camera.position.distanceTo(planet)).toBeCloseTo(.316,6);
      expect(picked).toBe(0);
      wheel(100);expect(camera.position.distanceTo(planet)).toBeGreaterThan(.316);
      controller.resetView();expect(camera.position.distanceTo(planet)).toBeCloseTo(4000,5);
    } finally {controller.dispose();canvas.remove();}
  });
});

describe('ORBVIS.1R4-HF1 — zoom científico y centrado de subsistemas', () => {
  it('allows the scientific close-zoom host to pass the old subsystem minimum, including a moving host', () => {
    const canvas = document.createElement('canvas'); document.body.appendChild(canvas);
    canvas.getBoundingClientRect = () => new DOMRect(0,0,1200,600);
    const camera = new THREE.PerspectiveCamera(44,2,.003,100000);
    const star = new THREE.Vector3(5000,0,0);
    let resolutions = 0;
    const controller = new SystemSceneCameraController(camera,canvas,()=>{},()=>{},(o,r,t)=>{
      resolutions++;
      return freeDollyAnchor(o,r,star,.05,t);
    });
    const wheel = (deltaY:number) => canvas.dispatchEvent(new WheelEvent('wheel',{
      deltaY,clientX:600,clientY:300,cancelable:true,bubbles:true}));
    try {
      controller.frameSystem(1000,true,6000,true);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(true);
      controller.beginSubsystemTracking(star,.05,18.402042/1.12);
      controller.updateBodyTracking(star,0);
      controller.updateBodyTracking(star,500);
      const diag=controller.readDistanceDiagnosticsORBVIS1R4();
      expect(diag.freeWheelAvailable).toBe(true);
      expect(diag.minimumPivotDistanceScene).toBeCloseTo(.006,10);
      for(let i=0;i<200;i++)wheel(-100);
      expect(resolutions).toBe(200);
      expect(camera.position.distanceTo(star)).toBeCloseTo(.0548,7);
      const before=camera.position.clone().sub(star);
      star.add(new THREE.Vector3(2,1,-1));
      controller.updateBodyTracking(star,600);
      expect(camera.position.clone().sub(star).distanceTo(before)).toBeLessThan(1e-8);
      wheel(100);expect(camera.position.distanceTo(star)).toBeGreaterThan(.0548);
      controller.stopBodyTracking();
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(true);
      controller.beginBodyTracking(star,.05);
      controller.updateBodyTracking(star,700);controller.updateBodyTracking(star,1200);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(false);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene).toBeCloseTo(.056,10);
      controller.frameSystem(1000,true,6000,false);
      controller.beginSubsystemTracking(star,.05,18.402042/1.12);
      controller.updateBodyTracking(star,0);controller.updateBodyTracking(star,500);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(false);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene).toBeCloseTo(18.402042,8);
    } finally {controller.dispose();canvas.remove();}
  });
});


describe('ORBVIS.1R4-HF4 — sensibilidad del zoom libre', () => {
  it('halves unconstrained travel in both directions and keeps surface clearance', () => {
    for (const distance of [1, 100, 10000]) {
      for (const wheelPixels of [-240, -100, 100, 240]) {
        const anchor = freeDollyAnchor({x:0,y:0,z:0}, {x:0,y:0,z:-1}, {x:0,y:0,z:-distance}, .05, .01)!;
        for (const target of [anchor, null]) {
          const input = {wheelPixels, pivotDistance:distance, forwardCosine:1, minimumPivot:.006, maximumPivot:1e6, near:.003, anchor:target, navigationDepth:distance};
          expect(freeDollyStep({...input, travelScale:.5}).travel).toBeCloseTo(freeDollyStep(input).travel*.5, 10);
        }
      }
    }
    const anchor = freeDollyAnchor({x:0,y:0,z:0}, {x:0,y:0,z:-1}, {x:0,y:0,z:-.055}, .05, .01)!;
    const step = freeDollyStep({wheelPixels:-100, pivotDistance:.055, forwardCosine:1, minimumPivot:.006, maximumPivot:1e6, near:.003, anchor, travelScale:.5});
    expect(anchor.distance - step.travel).toBeCloseTo(.0548, 10);
  });
});

describe('ORBVIS.1R6 — modo de zoom manual', () => {
  it('keeps ON and OFF through tracking, release, recenter and a wheel takeover', () => {
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    canvas.getBoundingClientRect = () => new DOMRect(0, 0, 800, 600);
    const camera = new THREE.PerspectiveCamera(44, 800 / 600, .003, 100000);
    const body = new THREE.Vector3();
    let resolutions = 0;
    const controller = new SystemSceneCameraController(camera, canvas, () => {}, () => {},
      (origin, ray, tolerance) => { resolutions++; return freeDollyAnchor(origin, ray, body, .05, tolerance); });
    const wheel = () => canvas.dispatchEvent(new WheelEvent('wheel', {deltaY: -100, clientX: 400,
      clientY: 300, cancelable: true, bubbles: true}));
    const active = () => controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable;
    try {
      controller.frameSystem(100, true, 6000, true);
      controller.setManualFreeWheelORBVIS1R6(true);
      controller.beginBodyTracking(body, .05);
      controller.updateBodyTracking(body, 0);
      expect(active()).toBe(true);
      const before = camera.position.clone();
      wheel();
      expect(resolutions).toBe(1);
      expect(camera.position.distanceTo(before)).toBeGreaterThan(0);
      const after = camera.position.clone();
      controller.updateBodyTracking(body, 100);
      expect(camera.position.distanceTo(after)).toBeLessThan(1e-8);
      const delta = new THREE.Vector3(1, 2, 3);
      body.add(delta);
      controller.updateBodyTracking(body, 600);
      expect(camera.position.distanceTo(after.add(delta))).toBeLessThan(1e-8);
      controller.setManualFreeWheelORBVIS1R6(false);
      expect(active()).toBe(false);
      controller.stopBodyTracking();
      expect(active()).toBe(false);
      controller.resetView();
      expect(active()).toBe(false);
      controller.beginBodyTracking(body, .05);
      expect(active()).toBe(false);
      controller.setManualFreeWheelORBVIS1R6(true);
      expect(active()).toBe(true);
      controller.stopBodyTracking();
      expect(active()).toBe(true);
    } finally { controller.dispose(); canvas.remove(); }
  });
});


describe('ORBVIS.1R9-HF1 — cambio de pivote sin zoom', () => {
  it.each([true, false])('conserva posición y proyección con zoom libre %s y seguimiento del anfitrión', enabled => {
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const camera = new THREE.PerspectiveCamera(44, 2, .003, 100000);
    const controller = new SystemSceneCameraController(camera, canvas, () => {}, () => {}, () => null);
    try {
      controller.frameSystem(100, false, 6000, true);
      controller.setManualFreeWheelORBVIS1R6(enabled);
      const star = new THREE.Vector3(5000, 0, 0);
      const planet = star.clone().add(new THREE.Vector3(2, 1, 50));
      controller.beginBodyTracking(planet, .1);
      controller.updateBodyTracking(planet, 0);
      controller.updateBodyTracking(planet, 500);
      const before = camera.position.clone();
      const fov = camera.fov, zoom = camera.zoom;
      expect(controller.orientSystemKeepingPositionORBVIS1R9(star, true)).toBe(true);
      expect(camera.position.distanceTo(before)).toBeLessThan(1e-8);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(star.clone().sub(before).normalize())).toBeLessThan(1e-8);
      expect(camera.fov).toBe(fov); expect(camera.zoom).toBe(zoom);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(enabled);
      controller.updateBodyTracking(star, 2000);
      expect(camera.position.distanceTo(before)).toBeLessThan(1e-8);
      const delta = new THREE.Vector3(2, 1, -3);
      controller.updateBodyTracking(star.clone().add(delta), 2100);
      expect(camera.position.distanceTo(before.clone().add(delta))).toBeLessThan(1e-8);
      const after = camera.position.clone();
      expect(controller.orientSystemKeepingPositionORBVIS1R9(new THREE.Vector3(), false)).toBe(true);
      expect(camera.position.distanceTo(after)).toBeLessThan(1e-8);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(after.clone().negate().normalize())).toBeLessThan(1e-8);
      controller.updateBodyTracking(star, 2600);
      expect(camera.position.distanceTo(after)).toBeLessThan(1e-8);
      // Near-vertical look must not be forced into the default orbit tilt.
      const nearPole = after.clone().add(new THREE.Vector3(.001, 10, .001));
      expect(controller.orientSystemKeepingPositionORBVIS1R9(nearPole, true)).toBe(true);
      expect(camera.position.distanceTo(after)).toBeLessThan(1e-8);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(nearPole.clone().sub(after).normalize())).toBeLessThan(1e-8);
      expect(controller.orientSystemKeepingPositionORBVIS1R9(camera.position.clone(), true)).toBe(false);
    } finally { controller.dispose(); canvas.remove(); }
  });
});

describe('ORBVIS.1R9-HF2 — deselección sin reencuadre', () => {
  it.each([150, 500])('mantiene el encuadre y el seguimiento al cerrar en t=%i ms', timestamp => {
    const canvas = document.createElement('canvas');
    document.body.appendChild(canvas);
    const camera = new THREE.PerspectiveCamera(44, 2, .003, 100000);
    const controller = new SystemSceneCameraController(camera, canvas, () => {}, () => {}, () => null);
    try {
      controller.frameSystem(100, false, 6000, true);
      controller.setManualFreeWheelORBVIS1R6(true);
      const planet = new THREE.Vector3(5000, 0, 50);
      controller.beginBodyTracking(planet, .1);
      controller.updateBodyTracking(planet, 0);
      controller.updateBodyTracking(planet, timestamp);
      const before = camera.position.clone();
      const orientation = camera.getWorldDirection(new THREE.Vector3());
      const pivotDistance = controller.readDistanceDiagnosticsORBVIS1R4().pivotDistanceScene;
      const fov = camera.fov, zoom = camera.zoom;
      controller.setManualFreeWheelORBVIS1R6(false);
      controller.holdTrackingFramingORBVIS1R9HF2();
      controller.updateBodyTracking(planet, 2000);
      expect(camera.position.distanceTo(before)).toBeLessThan(1e-8);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(orientation)).toBeLessThan(1e-8);
      const delta = new THREE.Vector3(2, 1, -3);
      controller.updateBodyTracking(planet.clone().add(delta), 2100);
      expect(camera.position.distanceTo(before.clone().add(delta))).toBeLessThan(1e-8);
      expect(camera.getWorldDirection(new THREE.Vector3()).distanceTo(orientation)).toBeLessThan(1e-8);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().pivotDistanceScene).toBeCloseTo(pivotDistance, 8);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(false);
      expect(camera.fov).toBe(fov); expect(camera.zoom).toBe(zoom);
      controller.setManualFreeWheelORBVIS1R6(true);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().freeWheelAvailable).toBe(true);
    } finally { controller.dispose(); canvas.remove(); }
  });
});
