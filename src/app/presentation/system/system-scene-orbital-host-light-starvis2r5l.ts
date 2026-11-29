import { ExtremeType, type ExtremeType as ExtremeTypeValue } from '../../domain/galactic-object/extreme-object-type';
import { resolveOrbitalHomeStarIdsVISCIV6d } from './system-scene-civilization-host-light-visciv6d';

/** STARVIS.2R5l — Presentation-only light for compact orbital hosts.
 * This is NOT a radiative luminosity, a habitability input or a new physical
 * observation. No new light is assigned to a quiescent black hole. */
export function compactHostVisualLightReferenceSTARVIS2R5l(
  kind: ExtremeTypeValue | undefined,
  presentationFlux: number | undefined,
  inspectionFlux: number | undefined,
  hasVisiblePlanets = true,
): number {
  const reference = Math.max(0, presentationFlux ?? 0, inspectionFlux ?? 0);
  if (!hasVisiblePlanets) return reference;
  switch (kind) {
    case ExtremeType.NEUTRON_STAR:
    case ExtremeType.PULSAR:
    case ExtremeType.MILLISECOND_PULSAR:
    case ExtremeType.MAGNETAR:
      return Math.max(reference, 1.15);
    default:
      return reference;
  }
}

/** The V2 day/night shader uses normalized flux weights; compact inspection
 * light must still have a positive weight even when no physical radiative
 * channel has been resolved. Scientific irradiance is left untouched. */
export function orbitalHostDisplayFluxSTARVIS2R5l(
  physicalFlux: number,
  inspectionReference: number,
  distanceSquaredScene: number,
): number {
  const physical = Number.isFinite(physicalFlux) ? Math.max(0, physicalFlux) : 0;
  const inspection = Math.max(0, inspectionReference) /
    Math.max(0.0025, distanceSquaredScene);
  return Math.max(physical, inspection);
}

/** Limit visually foreign light without deleting real multi-star effects.
 * Compressed shader weights use sqrt(flux): 0.0036 gives <= 6% of the home
 * source's compressed strength per foreign component. If the host has no
 * optical emission (e.g. quiescent black hole), retain the other sources. */
export function secondaryOrbitalLightFluxSTARVIS2R5l(
  foreignFlux: number,
  strongestHomeFlux: number,
): number {
  if (!Number.isFinite(foreignFlux) || foreignFlux <= 0) return 0;
  if (strongestHomeFlux <= 0) return foreignFlux;
  return Math.min(foreignFlux, strongestHomeFlux * 0.0036);
}

/** Derive public orbital host identities once at scene materialization. The
 * moon inherits its parent planet's LOCAL stellar host, never the brightest
 * source elsewhere in the binary/triple. Unknown parents stay fail-closed. */
export function orbitalHomeLightingIndexSTARVIS2R5l(
  planets: readonly {readonly id: string; readonly orbitalHomeStarIds?: readonly string[]}[],
  moons: readonly {readonly id: string; readonly hostPlanetId: string}[],
  stars: readonly {readonly id: string; readonly label: string}[],
): ReadonlyMap<string, readonly string[]> {
  const result = new Map<string, readonly string[]>();
  for (const planet of planets) {
    result.set(planet.id, resolveOrbitalHomeStarIdsVISCIV6d(planet, stars));
  }
  for (const moon of moons) {
    const parentHomes = result.get(moon.hostPlanetId);
    if (parentHomes !== undefined) result.set(moon.id, parentHomes);
  }
  return result;
}
