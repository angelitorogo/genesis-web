import {describe,it,expect} from 'vitest';
import * as THREE from 'three';
import {
  createSystemSceneArtificialSatelliteVisualV1,
  createSystemSceneOrbitalStationVisualV1,
  createSystemSceneOrbitalRingVisualV1,
  type SystemSceneArtificialSatellitePlanV1,
  type SystemSceneOrbitalStationPlanV1,
  type SystemSceneOrbitalRingPlanV1,
} from './system-scene-artificial-satellites-visciv2';

function renderables(root: THREE.Object3D): (THREE.Mesh|THREE.Line|THREE.Points|THREE.Sprite)[] {
  const out: (THREE.Mesh|THREE.Line|THREE.Points|THREE.Sprite)[] = [];
  root.traverse(object => {
    if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points || object instanceof THREE.Sprite) {
      out.push(object);
    }
  });
  return out;
}

describe('39.4-HF1h — orbital visibility stability',()=>{
  it('disables frustum culling for shared orbital assets and keeps valid geometry bounds',()=>{
    const satellitePlan: SystemSceneArtificialSatellitePlanV1 = {
      orbitRadiusPlanetRadii: 1.6, inclinationRadians: 0.2, ascendingNodeRadians: 0.4, phaseRadians: 0.7,
      angularSpeedRadiansPerDay: 0.01, pointColorHex: '#cce6ff', lineColorHex: '#cce6ff', pointScaleScene: 0.08, lineOpacity01: 0.2,
    };
    const stationPlan: SystemSceneOrbitalStationPlanV1 = {
      installationKind: 'INDUSTRIAL', orbitRadiusPlanetRadii: 2.5, inclinationRadians: 0.1, ascendingNodeRadians: 0.3, phaseRadians: 0.5,
      angularSpeedRadiansPerDay: 0.005, hullColorHex: '#a4b4c2', lineColorHex: '#98b8dd', stationScaleScene: 0.18, lineOpacity01: 0.25,
    };
    const ringPlan: SystemSceneOrbitalRingPlanV1 = {
      orbitRadiusPlanetRadii: 1.95, inclinationRadians: 0.15, ascendingNodeRadians: 0.25, phaseRadians: 0.35,
      angularSpeedRadiansPerDay: 0.02, ringKind: 'HABITAT', structureColorHex: '#9db3c7', moduleColorHex: '#d6e9f9', moduleCount: 16,
      structuralThicknessFactor: 1.1, bandWidthPlanetRadii: 0.16,
    };
    const visuals = [
      createSystemSceneArtificialSatelliteVisualV1(satellitePlan, 1234).group,
      ...(['INDUSTRIAL','HABITAT','PLATFORM'] as const).map(installationKind =>
        createSystemSceneOrbitalStationVisualV1({...stationPlan, installationKind}, 5678).group),
      createSystemSceneOrbitalRingVisualV1(ringPlan, 1).group,
    ];
    for (const root of visuals) {
      const list = renderables(root);
      expect(list.length).toBeGreaterThan(0);
      for (const object of list) {
        expect(object.frustumCulled).toBe(false);
        if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
          expect(object.geometry.boundingSphere).not.toBeNull();
          expect(object.geometry.boundingBox).not.toBeNull();
        }
      }
    }
  });
});
