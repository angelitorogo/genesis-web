import type { SystemSceneSnapshot, SystemSceneBodySnapshot, SystemSceneMotionContributionSnapshot } from './system-scene-snapshot';
import { v2PhysicalPositionAu, v2PhysicalStellarLuminosity } from './system-scene-v2-comet-stellar-flux';

/** Presentation contract, independent of all visual orbit coefficients. */
export const ORBVIS1R7_SECONDARY_EXPONENT = 0.23;

export function usesPhysicalMultistellarLightingORBVIS1R7(snapshot: Pick<SystemSceneSnapshot,
  'generatorVersionCode' | 'stars' | 'orbitalLayoutORBVIS1'> | null): boolean {
  return snapshot !== null && snapshot.orbitalLayoutORBVIS1 !== undefined &&
    (snapshot.generatorVersionCode === 2 || snapshot.generatorVersionCode === 3) && snapshot.stars.length > 1;
}

const positive = (n: number | null | undefined): number =>
  typeof n === 'number' && Number.isFinite(n) && n > 0 ? n : 0;

/** Solar luminosities only; explicit inspection fill is not an emitting star. */
export function physicalLuminosityORBVIS1R7(star: SystemSceneBodySnapshot): number {
  if (star.compactHostKind === 'STELLAR_MASS_BLACK_HOLE') {
    return positive(star.compactHostAccretionLuminositySolar);
  }
  if (star.sourceLuminositySolar !== null && star.sourceLuminositySolar !== undefined) {
    return positive(star.sourceLuminositySolar);
  }
  if (star.compactHostKind !== undefined) return 0;
  if (positive(star.sourceRadiusSolar) && positive(star.sourceEffectiveTemperatureKelvin)) {
    return positive(v2PhysicalStellarLuminosity(star));
  }
  return 0;
}

export interface Orbvis1r7Source {
  readonly starId: string;
  readonly positionAu: readonly [number, number, number];
  readonly luminositySolar: number;
  readonly photosphereRadiusAu: number;
}
export interface Orbvis1r7Contribution {
  readonly starId: string;
  readonly distanceAu: number;
  readonly luminositySolar: number;
  /** Earth-relative irradiance; Lsolar / dAU², NOT a scene-space light. */
  readonly fluxEarth: number;
  readonly relativePhysicalFlux: number;
  readonly visualWeight: number;
}

export function orbvis1r7Sources(snapshot: Pick<SystemSceneSnapshot,'stars'|'motions'>,
  day: number): readonly Orbvis1r7Source[] {
  return snapshot.stars.map(star => ({starId: star.id,
    positionAu: v2PhysicalPositionAu(star.motionContributions, snapshot.motions, day),
    luminositySolar: physicalLuminosityORBVIS1R7(star),
    photosphereRadiusAu: positive(star.sourceRadiusSolar) * 0.00465047,
  }));
}

/** Peak is computed from all disclosed physical sources BEFORE any optical
 * transmission or camera visibility. No sum-normalization of surviving lights.
 * Compress the relative range once; fade a wholly ultra-faint system smoothly. */
export function orbvis1r7VisualWeight(flux: number, peak: number): number {
  if (!(flux > 0) || !(peak > 0) || !Number.isFinite(flux) || !Number.isFinite(peak)) return 0;
  return Math.pow(Math.min(1, flux / peak), ORBVIS1R7_SECONDARY_EXPONENT) *
    Math.pow(Math.min(1, peak / 1e-5), ORBVIS1R7_SECONDARY_EXPONENT);
}

export function orbvis1r7BodyContributions(parts: readonly SystemSceneMotionContributionSnapshot[],
  motions: SystemSceneSnapshot['motions'], sources: readonly Orbvis1r7Source[], day: number): readonly Orbvis1r7Contribution[] {
  const position = v2PhysicalPositionAu(parts, motions, day);
  const raw = sources.map(source => {
    const distanceAu = Math.hypot(position[0]-source.positionAu[0], position[1]-source.positionAu[1], position[2]-source.positionAu[2]);
    const d = Math.max(1e-9, source.photosphereRadiusAu, distanceAu);
    const fluxEarth = Math.min(Number.MAX_VALUE, positive(source.luminositySolar) / (d*d));
    return {starId: source.starId, distanceAu, luminositySolar: source.luminositySolar, fluxEarth};
  });
  const peak = raw.reduce((max, source) => Math.max(max, source.fluxEarth), 0);
  return raw.map(source => ({...source,
    relativePhysicalFlux: peak > 0 ? source.fluxEarth / peak : 0,
    visualWeight: orbvis1r7VisualWeight(source.fluxEarth, peak),
  })).sort((a,b) => b.visualWeight-a.visualWeight);
}

