/** GENESIS STARVIS.2R5. Presentation-only policies; scientific data unchanged. */
import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';

/** Multiplier for the actual laboratory photospheric uBrightness uniform.
 * This is per created system-scene graph and must not affect laboratory data. */
export function compactCoreEmissionScaleSTARVIS2R5(kind: ExtremeTypeValue): number {
  switch (kind) {
    case ExtremeType.NEUTRON_STAR: return 6.45;
    case ExtremeType.PULSAR: return 14.00;
    case ExtremeType.MILLISECOND_PULSAR: return 28.00;
    case ExtremeType.MAGNETAR: return 28.00;
    default: return 1;
  }
}

/** The canonical black-hole disk shader consumes seconds, not rotations.
 * Slow, visible flow; isolated black holes have a no-op graph and remain dark.
 * Independent of simulation-days-per-real-second, avoiding an apparent freeze
 * when compact tier logic (intended for neutron stars) returns rate zero. */
export function compactBlackHoleDiskTimeSTARVIS2R5(
  simulationDay: number, playbackDaysPerRealSecond: number,
): number {
  if (!Number.isFinite(simulationDay) || !Number.isFinite(playbackDaysPerRealSecond) ||
      playbackDaysPerRealSecond <= 0) return 0;
  const realSeconds = Math.max(0, simulationDay / playbackDaysPerRealSecond);
  return (realSeconds % 7200) * 0.18;
}

/** Scene-space spacing for planetary corridors around an accretion host.
 * Neither the physical semi-major axes nor the scientific periods change.
 * The caller must reuse each projected radius for both path and motion. */
export function compactBlackHoleOrbitRadiiSTARVIS2R5(bodies: readonly {
  readonly id: string;
  readonly semiMajorScene: number;
  readonly radiusScene: number;
  readonly eccentricity: number;
  readonly moonEnvelopeScene?: number;
}[]): ReadonlyMap<string, number> {
  const ordered = [...bodies].sort((a,b) => a.semiMajorScene - b.semiMajorScene);
  const result = new Map<string,number>();
  let previous = 0;
  let previousEnvelope = 0;
  for (const [index, body] of ordered.entries()) {
    const envelope = Math.max(0,body.radiusScene) +
      Math.max(0,body.moonEnvelopeScene ?? 0);
    // Wider than R4, especially for gas giants surrounded by moons. This is
    // intentionally additive: multiplying by (1+e)/(1-e) would make the
    // outer system explode in size, defeating the camera framing.
    const gap = Math.max(2.65, 3.8 * (previousEnvelope + envelope) + 0.65);
    const projected = index === 0
      ? Math.max(body.semiMajorScene,2.2 + envelope)
      : Math.max(body.semiMajorScene, previous + gap);
    result.set(body.id, projected);
    previous = projected;
    previousEnvelope = envelope;
  }
  return result;
}
