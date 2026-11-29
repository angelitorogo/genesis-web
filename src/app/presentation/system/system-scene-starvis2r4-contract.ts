/** STARVIS.2R4. Visual-only calibrations: no scientific radii, flux or orbits mutate. */
import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';
import type { StarvisFamily } from './system-scene-star-visual-profile-starvis1';

export function stellarHostChromaMixSTARVIS2R4(isGiantAtmosphere: boolean): number {
  return isGiantAtmosphere ? 0.92 : 0.55;
}

export function stellarGlareFloorSTARVIS2R4(family: StarvisFamily | undefined): Readonly<{
  coronaOpacity: number; bloomOpacity: number; glareOpacity: number;
  minimumDiameterToRadius: number;
}> {
  const evolved = family === 'RGB' || family === 'AGB' || family === 'SUPERGIANT';
  return Object.freeze(evolved
    ? {coronaOpacity:0.71,bloomOpacity:0.74,glareOpacity:0.80,minimumDiameterToRadius:8.4}
    : {coronaOpacity:0.26,bloomOpacity:0.36,glareOpacity:0.47,minimumDiameterToRadius:3.2});
}

export interface CompactEnergeticTierSTARVIS2R4 {
  readonly rotationsPerRealSecond: number;
  readonly glareOpacity: number;
  readonly glareDiameter: number;
  readonly coronaOpacity: number;
  readonly coronaDiameter: number;
  readonly bloomOpacity: number;
  readonly bloomDiameter: number;
}

/** A clearly observable hierarchy in real seconds, not simulated days. */
export function compactEnergeticTierSTARVIS2R4(kind: ExtremeTypeValue): CompactEnergeticTierSTARVIS2R4 {
  switch (kind) {
    case ExtremeType.NEUTRON_STAR:
      return Object.freeze({rotationsPerRealSecond:.40,glareOpacity:.84,glareDiameter:18,
        coronaOpacity:.78,coronaDiameter:12,bloomOpacity:.58,bloomDiameter:16});
    case ExtremeType.PULSAR:
      return Object.freeze({rotationsPerRealSecond:.90,glareOpacity:.94,glareDiameter:24,
        coronaOpacity:.89,coronaDiameter:15,bloomOpacity:.79,bloomDiameter:20});
    case ExtremeType.MILLISECOND_PULSAR:
      return Object.freeze({rotationsPerRealSecond:5.00,glareOpacity:.985,glareDiameter:34,
        coronaOpacity:.97,coronaDiameter:22,bloomOpacity:.93,bloomDiameter:30});
    case ExtremeType.MAGNETAR:
      return Object.freeze({rotationsPerRealSecond:5.00,glareOpacity:1,glareDiameter:34,
        coronaOpacity:1,coronaDiameter:22,bloomOpacity:1,bloomDiameter:30});
    default:
      return Object.freeze({rotationsPerRealSecond:0,glareOpacity:0,glareDiameter:0,
        coronaOpacity:0,coronaDiameter:0,bloomOpacity:0,bloomDiameter:0});
  }
}

/** Laboratory graph update multiplies time by 2*pi/visualRotationSeconds.
 * Provide per-real-second revolutions without changing the laboratory graph. */
export function compactVisualTimeSTARVIS2R4(kind: ExtremeTypeValue,
  simulationDay: number, playbackDaysPerRealSecond: number,
  laboratoryRotationSeconds: number): number {
  if (!Number.isFinite(simulationDay) || !Number.isFinite(playbackDaysPerRealSecond) ||
      playbackDaysPerRealSecond <= 0 || !Number.isFinite(laboratoryRotationSeconds) ||
      laboratoryRotationSeconds <= 0) return 0;
  const seconds = simulationDay / playbackDaysPerRealSecond;
  // Every tier completes an integer number of revolutions over 600 s.
  // A bounded angle avoids large GPU float values in very old simulations.
  const wrappedSeconds = ((seconds % 600) + 600) % 600;
  const tier = compactEnergeticTierSTARVIS2R4(kind);
  return wrappedSeconds * tier.rotationsPerRealSecond * laboratoryRotationSeconds;
}

/** Radial screen-space redistribution for compact black-hole planetary systems.
 * Never edits Keplerian periods/axes in the domain; callers reuse this radius
 * for both the ellipse and position sampling. Additive rather than geometric
 * spacing avoids exploding the extent when many eccentric giants are present. */
export function compactBlackHoleOrbitRadiiSTARVIS2R4(bodies: readonly {
  readonly id: string; readonly semiMajorScene: number; readonly radiusScene: number;
  readonly eccentricity: number; readonly moonEnvelopeScene?: number;
}[]): ReadonlyMap<string, number> {
  const ordered = [...bodies].sort((a,b) => a.semiMajorScene - b.semiMajorScene);
  const radii = new Map<string,number>();
  let last = 0;
  let previousEnvelope = 0;
  for (const [index, body] of ordered.entries()) {
    const envelope = Math.max(0,body.radiusScene) + Math.max(0,body.moonEnvelopeScene ?? 0);
    // Large separation for giant-dominated compact systems; preserve shape
    // and do not turn physical orbital crossings into fabricated N-body claims.
    const gap = Math.max(1.10, (previousEnvelope + envelope) * 2.25 + 0.42);
    const target = index === 0
      ? Math.max(body.semiMajorScene,1.4 + envelope)
      : Math.max(body.semiMajorScene,last + gap);
    radii.set(body.id,target);
    last=target;
    previousEnvelope=envelope;
  }
  return radii;
}
