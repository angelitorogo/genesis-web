/** STARVIS.2R2 — Presentation-only optical and compact-context contracts.
 * No change to generation, persistence, irradiance or orbital periods. */
import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';
import type { StarvisFamily } from './system-scene-star-visual-profile-starvis1';

export interface StellarGlowR2 {
  readonly minimumCoronaOpacity: number;
  readonly minimumBloomOpacity: number;
  readonly minimumGlareOpacity: number;
  readonly diameterMultiplier: number;
}
export function stellarGlowSTARVIS2R2(family: StarvisFamily | undefined): StellarGlowR2 {
  const brown = family === 'BROWN_DWARF';
  const white = family === 'WHITE_DWARF';
  const giant = family === 'RGB' || family === 'AGB' || family === 'SUPERGIANT';
  return Object.freeze({
    minimumCoronaOpacity: brown ? 0.26 : white ? 0.42 : giant ? 0.38 : 0.28,
    minimumBloomOpacity: brown ? 0.38 : white ? 0.59 : giant ? 0.47 : 0.38,
    minimumGlareOpacity: brown ? 0.49 : white ? 0.82 : giant ? 0.66 : 0.63,
    diameterMultiplier: brown ? 1.25 : white ? 1.38 : giant ? 1.28 : 1.12,
  });
}

export interface CompactTierR2 {
  readonly animationSpeed: number;
  readonly glareOpacity: number;
  readonly glareDiameterFactor: number;
  readonly coronaOpacity: number;
  readonly coronaDiameterFactor: number;
}
/** The same fast rotation for the millisecond pulsar and magnetar, but the
 * magnetar has the stronger illustrative radiance. Laboratory graph unchanged. */
export function compactTierSTARVIS2R2(kind: ExtremeTypeValue): CompactTierR2 {
  switch (kind) {
    case ExtremeType.NEUTRON_STAR:
      return Object.freeze({ animationSpeed: 0.52, glareOpacity: 0.48,
        glareDiameterFactor: 5.2, coronaOpacity: 0.28, coronaDiameterFactor: 3.4 });
    case ExtremeType.PULSAR:
      return Object.freeze({ animationSpeed: 0.92, glareOpacity: 0.65,
        glareDiameterFactor: 7.4, coronaOpacity: 0.42, coronaDiameterFactor: 4.2 });
    case ExtremeType.MILLISECOND_PULSAR:
      return Object.freeze({ animationSpeed: 1.85, glareOpacity: 0.79,
        glareDiameterFactor: 9.1, coronaOpacity: 0.56, coronaDiameterFactor: 5.2 });
    case ExtremeType.MAGNETAR:
      return Object.freeze({ animationSpeed: 1.85, glareOpacity: 0.95,
        glareDiameterFactor: 11.5, coronaOpacity: 0.74, coronaDiameterFactor: 6.2 });
    default:
      return Object.freeze({ animationSpeed: 0.085, glareOpacity: 0,
        glareDiameterFactor: 0, coronaOpacity: 0, coronaDiameterFactor: 0 });
  }
}
export function compactSceneTimeSTARVIS2R2(kind: ExtremeTypeValue, simulationDay: number,
  playbackDaysPerRealSecond = 1): number {
  if (!Number.isFinite(simulationDay) || !Number.isFinite(playbackDaysPerRealSecond) ||
      playbackDaysPerRealSecond <= 0) return 0;
  return (simulationDay / playbackDaysPerRealSecond) *
    compactTierSTARVIS2R2(kind).animationSpeed;
}
export function compactBlackHoleContextSTARVIS2R2(visiblePlanetCount: number): Readonly<{
  readonly showAccretionDisk: boolean; readonly radiusMultiplier: number;
}> {
  const hasPlanets = Number.isFinite(visiblePlanetCount) && visiblePlanetCount > 0;
  return Object.freeze({ showAccretionDisk: hasPlanets,
    radiusMultiplier: hasPlanets ? 1 : 0.38 });
}
/** Never present illustrative disk emission as scientific bolometric accretion. */
export function compactAccretionLightSTARVIS2R2(
  kind: ExtremeTypeValue, accretionLuminositySolar: number | null,
  hasOrbitingPlanets: boolean,
): Readonly<{ readonly inspectionFlux: number; readonly planetFill01: number }> {
  if (kind !== ExtremeType.STELLAR_MASS_BLACK_HOLE || !hasOrbitingPlanets ||
      accretionLuminositySolar === null || !Number.isFinite(accretionLuminositySolar) ||
      accretionLuminositySolar <= 0) {
    return Object.freeze({ inspectionFlux: 0, planetFill01: 0 });
  }
  const factor = Math.min(1, Math.log1p(accretionLuminositySolar * 80) / 4);
  return Object.freeze({ inspectionFlux: 1.3 + 1.8 * factor,
    planetFill01: Math.min(0.92, 0.62 + 0.30 * factor) });
}
