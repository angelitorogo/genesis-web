import type { SystemSceneMotionContributionSnapshot, SystemSceneSnapshot } from './system-scene-snapshot';

/** Presentation-only: double the visual period of each stellar relative orbit.
 * The common simulation clock, physical elements and local orbital cadences
 * stay intact. Applied once to the disclosed scientific page snapshot. */
export const ORBVIS1R5_STELLAR_TIME_FACTOR = 0.5;

export function slowScientificStellarCadenceORBVIS1R5(base: SystemSceneSnapshot): SystemSceneSnapshot {
  if ((base.multiplicityName !== 'BINARY' && base.multiplicityName !== 'TRIPLE') || base.stars.length < 2) return base;
  // Use the disclosed stellar motions, not the visibility of the orbit guides.
  // A triple shares its outer motion among A/B/C and its inner motion among A/B.
  const stellarIds = new Set(base.stars.flatMap(star => star.motionContributions.map(part => part.motionId)));
  if (stellarIds.size === 0) return base;
  const parts = (values: readonly SystemSceneMotionContributionSnapshot[]) => {
    if (!values.some(part => stellarIds.has(part.motionId))) return values;
    return Object.freeze(values.map(part => stellarIds.has(part.motionId)
      ? Object.freeze({ ...part, presentationTimeScale: (part.presentationTimeScale ?? 1) * ORBVIS1R5_STELLAR_TIME_FACTOR })
      : part));
  };
  const body = <T extends { readonly motionContributions: readonly SystemSceneMotionContributionSnapshot[] }>(value: T): T =>
    Object.freeze({ ...value, motionContributions: parts(value.motionContributions) });
  const anchored = <T extends { readonly anchorMotionContributions: readonly SystemSceneMotionContributionSnapshot[] }>(value: T): T =>
    Object.freeze({ ...value, anchorMotionContributions: parts(value.anchorMotionContributions) });
  const zones = base.habitableZones?.map(anchored);
  const primaryZoneIndex = base.habitableZone === null ? -1 : (base.habitableZones?.indexOf(base.habitableZone) ?? -1);
  // All production snapshot builders start at epochSimulationDay = 0, so
  // the existing initial positions are exactly preserved by the time scaling.
  return Object.freeze({ ...base,
    stars: Object.freeze(base.stars.map(body)),
    planets: Object.freeze(base.planets.map(body)),
    moons: Object.freeze(base.moons.map(body)),
    minorBodies: Object.freeze(base.minorBodies.map(body)),
    orbits: Object.freeze(base.orbits.map(anchored)),
    ...(base.pulsarPlanetVisuals === undefined ? {} : { pulsarPlanetVisuals: Object.freeze(base.pulsarPlanetVisuals.map(body)) }),
    ...(base.asteroidBelts === undefined ? {} : { asteroidBelts: Object.freeze(base.asteroidBelts.map(anchored)) }),
    ...(zones === undefined ? {} : { habitableZones: Object.freeze(zones) }),
    habitableZone: base.habitableZone === null ? null : zones?.[primaryZoneIndex] ?? anchored(base.habitableZone),
  });
}
