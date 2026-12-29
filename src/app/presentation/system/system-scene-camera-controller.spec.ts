import * as THREE from 'three';
import {
  SystemSceneCameraController,
  systemSceneBodyFocusDistance,
  systemSceneTrackedBodyMinDistanceV1,
  systemSceneCameraLimits,
  systemScenePointerTravelPixels,
} from './system-scene-camera-controller';

describe(
  'SystemSceneCameraController point 24.7 body tracking',
  () => {
    it(
      'should derive finite zoom/pan bounds from the visible system extent without touching domain physics',
      () => {
        const limits =
          systemSceneCameraLimits(
            4.8,
          );

        expect(
          limits.homeDistance,
        ).toBeCloseTo(
          10.8,
          12,
        );

        expect(
          limits.minDistance,
        ).toBeCloseTo(
          0.08,
          12,
        );

        expect(
          limits.maxDistance,
        ).toBeCloseTo(
          59.4,
          12,
        );

        expect(
          limits.maxTargetRadius,
        ).toBeCloseTo(
          6.96,
          12,
        );

        expect(
          systemSceneCameraLimits(
            Number.NaN,
          ),
        ).toEqual(
          systemSceneCameraLimits(
            4.8,
          ),
        );
      },
    );

    it(
      'should derive a readable body-follow distance from presentation radius without changing body coordinates',
      () => {
        expect(
          systemSceneBodyFocusDistance(
            0.30,
            0.28,
            59.4,
          ),
        ).toBeCloseTo(
          2.55,
          12,
        );

        expect(
          systemSceneBodyFocusDistance(
            0.04,
            0.28,
            59.4,
          ),
        ).toBeCloseTo(
          0.78,
          12,
        );

        expect(
          systemSceneBodyFocusDistance(
            Number.NaN,
            Number.NaN,
            Number.NaN,
          ),
        ).toBeGreaterThan(
          0,
        );
      },
    );

    it('allows much closer camera limits and body following only when the laboratory opts in', () => {
      const normal = systemSceneCameraLimits(8);
      const laboratory = systemSceneCameraLimits(8, true);
      expect(laboratory.homeDistance).toBe(normal.homeDistance);
      expect(laboratory.maxDistance).toBe(normal.maxDistance);
      expect(laboratory.minDistance).toBeLessThan(normal.minDistance * 0.1);
      expect(systemSceneCameraLimits(8)).toEqual(normal);
      expect(systemSceneBodyFocusDistance(0.04, laboratory.minDistance, laboratory.maxDistance, true))
        .toBeLessThan(systemSceneBodyFocusDistance(0.04, normal.minDistance, normal.maxDistance));
      expect(systemSceneBodyFocusDistance(0.30, laboratory.minDistance, laboratory.maxDistance, true))
        .toBeGreaterThan(0.30 * 3);
    });

    it('has the same near-zoom floor across single, binary and triple system extents', () => {
      const single = systemSceneCameraLimits(4.8);
      const binary = systemSceneCameraLimits(38);
      const triple = systemSceneCameraLimits(180);
      expect(single.minDistance).toBe(0.08);
      expect(binary.minDistance).toBe(single.minDistance);
      expect(triple.minDistance).toBe(single.minDistance);
      expect(triple.homeDistance).toBeGreaterThan(single.homeDistance);
    });

    it('allows close tracking around the body itself, not its stellar architecture', () => {
      expect(systemSceneTrackedBodyMinDistanceV1(0.3)).toBeCloseTo(0.336, 12);
      expect(systemSceneTrackedBodyMinDistanceV1(0.04)).toBeCloseTo(0.0448, 12);
      expect(systemSceneTrackedBodyMinDistanceV1(0.01)).toBe(0.025);
      expect(systemSceneTrackedBodyMinDistanceV1(Number.NaN)).toBeCloseTo(0.0448, 12);
      expect(systemSceneTrackedBodyMinDistanceV1(0.04)).toBeLessThan(
        systemSceneBodyFocusDistance(0.04, 0.08, 100),
      );
    });

    it(
      'should classify pointer travel independently from render frame rate',
      () => {
        expect(
          systemScenePointerTravelPixels(
            10,
            20,
            13,
            24,
          ),
        ).toBe(
          5,
        );
      },
    );
  },
);

describe('DYSON.4 — ship-scale camera tracking',()=>{
  it('approaches a small ship, preserves the viewing offset as it moves, and restores normal tracking afterwards',()=>{
    const camera=new THREE.PerspectiveCamera(44,1,.003,1e6);
    const canvas=document.createElement('canvas');
    const controller=new SystemSceneCameraController(camera,canvas,()=>{},()=>{});
    try{
      controller.frameSystem(100,true,100,true);
      controller.setManualFreeWheelORBVIS1R6(false);
      const ship=new THREE.Vector3(5,2,-3);
      controller.beginDysonShipTracking(ship,.004);
      controller.updateBodyTracking(ship,0);controller.updateBodyTracking(ship,1000);
      const offset=camera.position.clone().sub(ship);
      expect(offset.length()).toBeCloseTo(.018,8);
      expect(camera.near).toBeCloseTo(.0008,10);
      expect(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene).toBeCloseTo(.0064,8);
      const moved=ship.clone().add(new THREE.Vector3(3,-1,2));
      controller.updateBodyTracking(moved,1100);
      expect(camera.position.clone().sub(moved).distanceTo(offset)).toBeLessThan(1e-8);
      controller.stopBodyTracking();
      expect(camera.near).toBeCloseTo(.003,10);
      controller.beginBodyTracking(ship,.3);
      controller.updateBodyTracking(ship,1200);controller.updateBodyTracking(ship,2200);
      expect(camera.position.distanceTo(ship)).toBeCloseTo(1.05,8);
    }finally{controller.dispose();}
  });
});


describe('HF11 — tiny vessel framing',()=>{
  it('frames vessels far smaller than the system near plane and restores the projection for a planet',()=>{
    const camera=new THREE.PerspectiveCamera(44,1,.01,1e6);
    const controller=new SystemSceneCameraController(camera,document.createElement('canvas'),()=>{},()=>{});
    try{
      controller.frameSystem(100,true,100,true);
      controller.setManualFreeWheelORBVIS1R6(false);
      const ship=new THREE.Vector3(5,2,-3);
      for(const radius of [1e-5,1e-4,.001,.02]){
        controller.beginDysonShipTracking(ship,radius);
        controller.updateBodyTracking(ship,0);controller.updateBodyTracking(ship,1000);
        expect(camera.position.distanceTo(ship)/radius).toBeCloseTo(4.5,6);
        expect(camera.near).toBeLessThanOrEqual(radius*.2);
        expect(controller.readDistanceDiagnosticsORBVIS1R4().minimumPivotDistanceScene/radius).toBeCloseTo(1.6,6);
      }
      controller.beginBodyTracking(ship,.3);
      expect(camera.near).toBe(.01);
      controller.updateBodyTracking(ship,1200);controller.updateBodyTracking(ship,2200);
      expect(camera.position.distanceTo(ship)).toBeCloseTo(1.05,8);
    }finally{controller.dispose();}
  });
});


describe('GENESIS 40.7-HF10 · megaestación orbital',()=>{
  it('centers a compact station, keeps native zoom on its center and restores the normal projection',()=>{
    const camera=new THREE.PerspectiveCamera(44,1,.01,1e6);
    const controller=new SystemSceneCameraController(camera,document.createElement('canvas'),()=>{},()=>{});
    const controls=controller['controls'];
    try{
      controller.frameSystem(100,false,100,true);
      controller.setManualFreeWheelORBVIS1R6(true);
      const station=new THREE.Vector3(12,-4,8);
      for(const radius of [1e-5,.001,.02,.1]){
        controller.beginOrbitalStationTracking(station,radius);
        controller.updateBodyTracking(station,0);controller.updateBodyTracking(station,500);
        expect(controls.target.distanceTo(station)).toBeLessThan(1e-10);
        expect(camera.position.distanceTo(station)/radius).toBeCloseTo(4.5,6);
        expect(controls.zoomToCursor).toBe(false);
        expect(controls.minDistance/radius).toBeCloseTo(1.6,6);
        expect(camera.near).toBeLessThanOrEqual(radius*.2);
        // Re-orient the view around the station, then translate its orbit.
        camera.position.copy(station).add(new THREE.Vector3(radius*4.5,0,0));controls.update();
        const offset=camera.position.clone().sub(station);
        const moved=station.clone().add(new THREE.Vector3(.2,.3,-.4));
        controller.updateBodyTracking(moved,600);
        expect(controls.target.distanceTo(moved)).toBeLessThan(1e-10);
        expect(camera.position.clone().sub(moved).distanceTo(offset)).toBeLessThan(1e-10);
      }
      controller.beginBodyTracking(station,.3);
      expect(camera.near).toBe(.01);expect(controls.zoomToCursor).toBe(true);
      controller.beginOrbitalStationTracking(station,.001);controller.stopBodyTracking();
      expect(camera.near).toBe(.01);expect(controls.zoomToCursor).toBe(true);
    }finally{controller.dispose();}
  });
});
