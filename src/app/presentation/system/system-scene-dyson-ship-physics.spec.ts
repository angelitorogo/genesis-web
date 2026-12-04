import { buildDysonShipPhysicalMetrics } from './system-scene-dyson-ship-physics';

describe('DYSON.6 ship physical metrics', () => {
  it('creates deterministic plausible physical timings and speeds', () => {
    const first = buildDysonShipPhysicalMetrics({
      id: 'ship-1', tier: 'ADVANCED', lineage: 'HUMANOID', structure: 'SPHERE', originKind: 'PLANET', distanceAu: 24,
    });
    const second = buildDysonShipPhysicalMetrics({
      id: 'ship-1', tier: 'ADVANCED', lineage: 'HUMANOID', structure: 'SPHERE', originKind: 'PLANET', distanceAu: 24,
    });
    expect(second).toEqual(first);
    expect(first.cruiseSpeedKmS).toBeGreaterThan(2000);
    expect(first.maneuverSpeedKmS).toBeLessThan(first.cruiseSpeedKmS);
    expect(first.flightSeconds).toBeGreaterThan(first.dockingSeconds);
    expect(first.cycleSeconds).toBeGreaterThan(first.flightSeconds * 2);
  });

  it('makes very advanced routes faster than advanced ones over the same distance', () => {
    const advanced = buildDysonShipPhysicalMetrics({
      id: 'ship-2', tier: 'ADVANCED', lineage: 'REPTILIAN', structure: 'RING', originKind: 'NATIVE', distanceAu: 12,
    });
    const veryAdvanced = buildDysonShipPhysicalMetrics({
      id: 'ship-3', tier: 'VERY_ADVANCED', lineage: 'REPTILIAN', structure: 'RING', originKind: 'NATIVE', distanceAu: 12,
    });
    expect(veryAdvanced.cruiseSpeedKmS).toBeGreaterThan(advanced.cruiseSpeedKmS);
    expect(veryAdvanced.flightSeconds).toBeLessThan(advanced.flightSeconds);
  });
});
