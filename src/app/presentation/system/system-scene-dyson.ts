import type { Vida7CivilizableLineage, Vida7CivilizationTier } from '../../domain/life/vida7-intelligence-civilizations';
import type { DysonDesignOptions, DysonVariant } from '../laboratory/dyson/dyson-laboratory-design';
import type { SystemSceneBodySnapshot, SystemSceneOrbitSnapshot, SystemSceneSnapshot } from './system-scene-snapshot';

/** A stable CT-0 visual reconstruction, never a new VIDA record or measured luminosity. */
export interface SystemSceneDysonPlan {
  readonly hostStarId: string;
  readonly natalPlanetId: string;
  readonly founderSpeciesId: string;
  readonly tier: 'ADVANCED' | 'VERY_ADVANCED';
  readonly design: Readonly<DysonDesignOptions>;
}
export interface DysonNativeWorld {
  readonly planetId: string;
  /** Stable public planet locator, independent of renderer naming. */
  readonly bodyIndex?: string;
  readonly tier: Vida7CivilizationTier;
  readonly lineage?: Vida7CivilizableLineage;
  readonly founderSpeciesId?: string;
}

/** Independent, versioned channels avoid correlating progress, form and eligibility. */
export function dysonHash(key: string, channel: string): number {
  let h = 2166136261;
  for (const c of `DYSON.1|${key}|${channel}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}
const unit = (key: string, channel: string) => dysonHash(key, channel) / 4294967296;
const pick = <T>(values: readonly T[], key: string, channel: string): T =>
  values[Math.floor(unit(key, channel) * values.length)]!;
const integer = (key: string, channel: string, min: number, max: number) =>
  min + Math.floor(unit(key, channel) * (max - min + 1));

export function dysonDesignForCivilization(key: string, tier: Vida7CivilizationTier,
  lineage: Vida7CivilizableLineage): Readonly<DysonDesignOptions> | null {
  if (tier !== 'ADVANCED' && tier !== 'VERY_ADVANCED') return null;
  if (!['HUMANOID', 'REPTILIAN', 'INSECTOID'].includes(lineage)) return null;
  if (tier === 'ADVANCED' && unit(key, 'eligibility') >= .30) return null;
  const complete = tier === 'VERY_ADVANCED' && unit(key, 'completion') < .70;
  const structure = unit(key, 'structure') < .5 ? 'SPHERE' : 'RING';
  const spheres: Readonly<Record<Vida7CivilizableLineage, readonly DysonVariant[]>> = {
    HUMANOID: ['CLASSIC', 'SEGMENTED', 'LATTICE'],
    REPTILIAN: ['ARMORED', 'SEGMENTED', 'CLASSIC'],
    INSECTOID: ['SWARM', 'LATTICE', 'SEGMENTED'],
  };
  const rings: Readonly<Record<Vida7CivilizableLineage, readonly DysonVariant[]>> = {
    HUMANOID: ['CLASSIC', 'FINE', 'DOUBLE', 'LATTICE', 'PANELS'],
    REPTILIAN: ['CLASSIC', 'SEGMENTED', 'NODES', 'DOUBLE'],
    INSECTOID: ['SWARM', 'LATTICE', 'NODES', 'PANELS'],
  };
  const design: DysonDesignOptions = {seed: dysonHash(key, 'geometry'), state: complete ? 'OPERATIONAL' : 'BUILDING',
    progress: complete ? 100 : integer(key, 'progress', 5, tier === 'ADVANCED' ? 80 : 99),
    structure, variant: pick(structure === 'SPHERE' ? spheres[lineage] : rings[lineage], key, 'variant'),
    style: lineage, ringCount: structure === 'RING' ? integer(key, 'rings', 1, 8) : 1,
    inclination: integer(key, 'inclination', 0, 85), density: integer(key, 'density', 65, 100),
    rotation: pick(['SAME', 'ALTERNATING', 'MIXED'] as const, key, 'rotation')};
  return Object.freeze(design);
}

/** Strict native-host identity; unknown or partially matched hosts never authorize a shell. */
export interface DysonSceneIdentity extends Pick<SystemSceneSnapshot,
  'multiplicityName' | 'componentCount' | 'universeSeed' | 'generatorVersionCode' | 'proceduralIdentity'> {
  readonly stars: readonly Pick<SystemSceneBodySnapshot, 'id' | 'compactHostKind'>[];
  readonly planets: readonly Pick<SystemSceneBodySnapshot, 'id' | 'orbitalHomeStarIds'>[];
}
export function planSystemSceneDyson(snapshot: DysonSceneIdentity,
  worlds: readonly DysonNativeWorld[]): readonly SystemSceneDysonPlan[] {
  if (!worlds.length || !Array.isArray(snapshot.stars) ||
      (snapshot.multiplicityName !== 'BINARY' && snapshot.multiplicityName !== 'TRIPLE') ||
      snapshot.stars.length !== (snapshot.multiplicityName === 'BINARY' ? 2 : 3) ||
      snapshot.componentCount !== snapshot.stars.length) return [];
  const stars = new Set(snapshot.stars.map(s => s.id));
  if (stars.size !== snapshot.stars.length) return [];
  const protectedStars = new Set<string>();
  for (const world of worlds) {
    const home = snapshot.planets.find(p => p.id === world.planetId)?.orbitalHomeStarIds;
    if (!home?.length || home.some(id => !stars.has(id))) return [];
    home.forEach(id => protectedStars.add(id));
  }
  const candidates = snapshot.stars.filter(s => !protectedStars.has(s.id) &&
    s.compactHostKind !== 'STELLAR_MASS_BLACK_HOLE').map(s => s.id).sort();
  const plans: SystemSceneDysonPlan[] = [];
  // Prefer separate stars. Multiple native civilizations may share an eligible
  // host; the renderer assigns separate radial corridors rather than dropping one.
  const ordered = [...worlds].sort((a,b) => Number(b.tier === 'VERY_ADVANCED') - Number(a.tier === 'VERY_ADVANCED') ||
    (a.planetId < b.planetId ? -1 : a.planetId > b.planetId ? 1 : 0));
  const unused = [...candidates];
  for (const world of ordered) {
    if (!candidates.length) break;
    if (!world.lineage || !world.founderSpeciesId || (world.tier !== 'ADVANCED' && world.tier !== 'VERY_ADVANCED')) continue;
    const key = `${snapshot.universeSeed}|${snapshot.generatorVersionCode}|${snapshot.proceduralIdentity}|${world.bodyIndex ?? world.planetId}|${world.founderSpeciesId}`;
    const design = dysonDesignForCivilization(key, world.tier, world.lineage);
    if (!design) continue;
    const hostStarId = pick(unused.length ? unused : candidates, key, 'host');
    const index = unused.indexOf(hostStarId);
    if (index >= 0) unused.splice(index, 1);
    plans.push(Object.freeze({hostStarId, natalPlanetId: world.planetId, founderSpeciesId: world.founderSpeciesId, tier: world.tier, design}));
  }
  return Object.freeze(plans);
}

/** The layout is a visual reconstruction, not an AU-sized physical shell.
 * First fit the approved LAB.3 design unchanged; in crowded subsystems compress
 * the radial spacing, never the existing star or planetary orbits. */
export interface DysonScaleScene {
  readonly stars: readonly Pick<SystemSceneBodySnapshot, 'id' | 'radiusScene' | 'position'>[];
  readonly planets: readonly Pick<SystemSceneBodySnapshot, 'id' | 'orbitalHomeStarIds' | 'orbitId' | 'radiusScene'>[];
  readonly orbits: readonly Pick<SystemSceneOrbitSnapshot, 'id' | 'semiMajorScene' | 'focusOffsetScene'>[];
}
export function dysonSceneLayerScales(snapshot: DysonScaleScene, hostId: string,
  nominalRadii: readonly number[]): readonly number[] | null {
  const host = snapshot.stars.find(s => s.id === hostId);
  if (!host || !(host.radiusScene > 0) || !Number.isFinite(host.radiusScene) || !nominalRadii.length ||
      nominalRadii.some((r,i) => !(r > 0) || !Number.isFinite(r) || (i > 0 && r <= nominalRadii[i-1]!))) return null;
  let limit = Infinity;
  for (const planet of snapshot.planets) {
    if (planet.orbitalHomeStarIds?.length !== 1 || planet.orbitalHomeStarIds[0] !== hostId) continue;
    const orbit = snapshot.orbits.find(o => o.id === planet.orbitId);
    if (orbit) limit = Math.min(limit, (orbit.semiMajorScene - Math.abs(orbit.focusOffsetScene) - planet.radiusScene) * .75);
  }
  for (const other of snapshot.stars) {
    if (other.id === hostId) continue;
    const distance = Math.hypot(other.position.x-host.position.x, other.position.y-host.position.y, other.position.z-host.position.z);
    if (Number.isFinite(distance)) limit = Math.min(limit, (distance-other.radiusScene)*.40);
  }
  const first = nominalRadii[0]!, last = nominalRadii[nominalRadii.length-1]!;
  const preferred = host.radiusScene * 2.4 / first;
  const maximum = limit / 1.12; // room for the original panel and armor relief
  const common = Math.min(preferred, maximum / last);
  if (Number.isFinite(common) && common * first >= host.radiusScene * 1.35)
    return nominalRadii.map(() => common);
  // Retain every ring, even if a large multiring design needs compact spacing.
  const minimum = host.radiusScene * 1.35;
  if (!(maximum > minimum) || nominalRadii.length === 1) return null;
  return nominalRadii.map(r => (minimum + (maximum - minimum) * (r-first)/(last-first)) / r);
}
