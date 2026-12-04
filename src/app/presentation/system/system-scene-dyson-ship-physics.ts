import type { SystemSceneDysonDock } from './system-scene-dyson-visual';

export const DYSON_PHYSICAL_AU_IN_KM = 149_597_870.7;
export const DYSON_SPEED_OF_LIGHT_KM_S = 299_792.458;

export interface DysonShipPhysicalMetrics {
  readonly distanceAu: number;
  readonly distanceKilometers: number;
  readonly cruiseSpeedKmS: number;
  readonly cruiseSpeedLightFraction: number;
  readonly maneuverSpeedKmS: number;
  readonly maneuverSpeedLightFraction: number;
  readonly dockingSeconds: number;
  readonly originServiceSeconds: number;
  readonly flightSeconds: number;
  readonly cycleSeconds: number;
}

export interface DysonShipPhysicalInput {
  readonly id: string;
  readonly tier: 'ADVANCED' | 'VERY_ADVANCED';
  readonly lineage: SystemSceneDysonDock['plan']['design']['style'];
  readonly structure: SystemSceneDysonDock['plan']['design']['structure'];
  readonly originKind: 'NATIVE' | 'PLANET' | 'MOON';
  readonly distanceAu: number;
}

function dysonShipSeed01(id: string): number {
  let hash = 2166136261;
  for (let i = 0; i < id.length; i++) {
    hash ^= id.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return ((hash >>> 0) % 10_000) / 10_000;
}

function baseCruiseSpeedKmS(input: DysonShipPhysicalInput): number {
  const tierBase = input.tier === 'VERY_ADVANCED' ? 11_400 : 3_800;
  const lineageFactor = input.lineage === 'HUMANOID'
    ? 1
    : input.lineage === 'REPTILIAN'
      ? 0.93
      : 1.08;
  const structureFactor = input.structure === 'RING' ? 1.04 : 0.98;
  const seededFactor = 0.92 + 0.16 * dysonShipSeed01(input.id);
  return tierBase * lineageFactor * structureFactor * seededFactor;
}

function maneuverSpeedKmS(input: DysonShipPhysicalInput, cruiseSpeedKmS: number): number {
  const ratio = input.tier === 'VERY_ADVANCED'
    ? (input.structure === 'RING' ? 0.15 : 0.12)
    : (input.structure === 'RING' ? 0.12 : 0.09);
  return cruiseSpeedKmS * ratio;
}

function dockingSeconds(input: DysonShipPhysicalInput): number {
  const tierBase = input.tier === 'VERY_ADVANCED' ? 14 * 60 : 34 * 60;
  const structureFactor = input.structure === 'RING' ? 0.92 : 1.08;
  const lineageFactor = input.lineage === 'INSECTOID' ? 0.94 : input.lineage === 'REPTILIAN' ? 1.05 : 1;
  const seededFactor = 0.88 + 0.24 * dysonShipSeed01(`${input.id}|dock`);
  return tierBase * structureFactor * lineageFactor * seededFactor;
}

function originServiceSeconds(input: DysonShipPhysicalInput): number {
  const tierBase = input.tier === 'VERY_ADVANCED' ? 11 * 60 : 24 * 60;
  const originFactor = input.originKind === 'NATIVE' ? 1.12 : input.originKind === 'MOON' ? 1.04 : 0.96;
  const lineageFactor = input.lineage === 'HUMANOID' ? 1 : input.lineage === 'REPTILIAN' ? 1.06 : 0.9;
  const seededFactor = 0.9 + 0.2 * dysonShipSeed01(`${input.id}|origin`);
  return tierBase * originFactor * lineageFactor * seededFactor;
}

export function buildDysonShipPhysicalMetrics(input: DysonShipPhysicalInput): DysonShipPhysicalMetrics {
  const distanceAu = Math.max(0.01, input.distanceAu);
  const distanceKilometers = distanceAu * DYSON_PHYSICAL_AU_IN_KM;
  const cruiseSpeedKmS = baseCruiseSpeedKmS(input);
  const maneuverKmS = maneuverSpeedKmS(input, cruiseSpeedKmS);
  const docking = dockingSeconds(input);
  const originService = originServiceSeconds(input);
  const cruiseDistanceKilometers = distanceKilometers * 0.84;
  const maneuverDistanceKilometers = distanceKilometers * 0.16;
  const accelerationBufferSeconds = input.tier === 'VERY_ADVANCED' ? 10 * 60 : 22 * 60;
  const flightSeconds = cruiseDistanceKilometers / cruiseSpeedKmS
    + maneuverDistanceKilometers / maneuverKmS
    + accelerationBufferSeconds;
  const cycleSeconds = 2 * flightSeconds + docking + originService;
  return Object.freeze({
    distanceAu,
    distanceKilometers,
    cruiseSpeedKmS,
    cruiseSpeedLightFraction: cruiseSpeedKmS / DYSON_SPEED_OF_LIGHT_KM_S,
    maneuverSpeedKmS: maneuverKmS,
    maneuverSpeedLightFraction: maneuverKmS / DYSON_SPEED_OF_LIGHT_KM_S,
    dockingSeconds: docking,
    originServiceSeconds: originService,
    flightSeconds,
    cycleSeconds,
  });
}
