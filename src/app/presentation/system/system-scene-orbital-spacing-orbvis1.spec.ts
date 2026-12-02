import { DiscoveryState, type DiscoveryStateValue } from '../../domain/discovery/discovery-state';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { StellarSystemMultiplicity } from '../../domain/stellar/stellar-system-multiplicity';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { ProceduralTargetResolver } from '../../simulation/regeneration/procedural-target-resolver';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarSystemMultiplicitySelector } from '../../simulation/stellar/stellar-system-multiplicity-selector';
import { ArchiveDiscoveryLocatorKind, type ArchiveDiscoveryDetailModel } from '../genesis-archive/archive-discovery-detail.facade';
import { ArchiveV2StellarSystemCardAssembler } from '../genesis-archive/archive-v2-stellar-system-card';
import { laboratoryStarDistances, productionStarFocusRadius } from './system-scene-laboratory-controls';
import { SystemMultihostGameCutover } from './system-multihost-game-cutover';
import { assertSystemSceneProjectionSnapshot } from './system-scene-projection-contract';
import { SystemV2SingleScientificSession } from './system-v2-single-scientific-session';

/** Read-only validation: the test's physical V1 key never becomes a persisted/public V3 identity. */
const seed = UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B1');
const physical = new UniverseGenerationKey(seed, GeneratorVersion.V1);
const publicV3 = new UniverseGenerationKey(seed.copy(), GeneratorVersion.V3);
type Kind = 'SINGLE' | 'BINARY' | 'TRIPLE';
const located = new Map<Kind, SystemLocator>();

function findSystem(kind: Kind): SystemLocator {
  const cached = located.get(kind);
  if (cached) return cached;
  for (let index = 0n; index < 512n; index++) {
    const locator = new SystemLocator(0n, 0n, index);
    const target = ProceduralTargetResolver.resolveTargetSeed(physical, locator);
    const selected = StellarSystemMultiplicitySelector.select(physical,
      target as Parameters<typeof StellarSystemMultiplicitySelector.select>[1]);
    if (selected.name !== kind) continue;
    // A populated SINGLE exercises the planet/preview flow, not just its stellar shell.
    if (kind === 'SINGLE' && !StellarMultihostFormation.generateV2SingleOrNull(publicV3, locator)?.planets.length) {
      continue;
    }
    located.set(kind, locator);
    return locator;
  }
  throw new Error(`No reproducible V2 ${kind} in the fixture range.`);
}

function model(kind: Kind, state: DiscoveryStateValue): ArchiveDiscoveryDetailModel {
  const locator = findSystem(kind);
  return {
    universeSeed: seed.serialize(), generatorVersionCode: publicV3.generatorVersionCode,
    locatorKind: ArchiveDiscoveryLocatorKind.SYSTEM,
    galaxyIndex: locator.galaxyIndex, sectorKey: locator.sectorKey,
    galacticObjectIndex: locator.galacticObjectIndex,
    proceduralIdentity: `G${locator.galaxyIndex}/S${locator.sectorKey}/O${locator.galacticObjectIndex}`,
    discoveryState: state, discoveryStateLabel: state.name,
    stellarSystemCard: ArchiveV2StellarSystemCardAssembler.build(publicV3, locator, state),
  } as unknown as ArchiveDiscoveryDetailModel;
}

function resolve(kind: Kind, state: DiscoveryStateValue = DiscoveryState.CONFIRMED) {
  const input = model(kind, state);
  const single = SystemV2SingleScientificSession.buildOrNull(input);
  const multiple = SystemMultihostGameCutover.sessionOrNull(input);
  return { input, session: single ?? multiple, single, multiple };
}

import { expandSystemSceneOrbitalSpacingORBVIS1, orbvis1AxisAnchors, orbvis1RadiusAtAu } from './system-scene-orbital-spacing-orbvis1';
import { projectSystemSceneMotionContributions } from './system-scene-motion-projection';
import { slowScientificStellarCadenceORBVIS1R5 } from './system-scene-stellar-cadence-orbvis1r5';

describe('ORBVIS.1 — expansión de la escena científica sin mutación física', () => {
  it('mantiene una referencia AU creciente y conserva los cruces físicos', () => {
    const axes = orbvis1AxisAnchors([
      { au: 0.1, previousScene: 0.35, eccentricity: 0.04, minimumScene: 0.35, bodyRadiusScene: 0.03 },
      { au: 0.7, previousScene: 0.55, eccentricity: 0.22, minimumScene: 0.55, bodyRadiusScene: 0.03 },
      { au: 8, previousScene: 1.1, eccentricity: 0.08, minimumScene: 1.1, bodyRadiusScene: 0.03 },
    ]);
    expect(axes).toHaveLength(3);
    expect(axes[2]!.scene).toBeGreaterThan(axes[1]!.scene);
    expect(orbvis1RadiusAtAu(0.7, axes)).toBeCloseTo(axes[1]!.scene, 12);
    expect(orbvis1RadiusAtAu(30, axes)).toBeGreaterThan(axes[2]!.scene);
    expect(orbvis1RadiusAtAu(1e9, axes)).toBeLessThanOrEqual(axes[2]!.scene * 2);
  });

  it.each(['SINGLE', 'BINARY', 'TRIPLE'] as const)('%s V3: mantiene todos los cuerpos, focos, lunas y posiciones AU', kind => {
    const { session } = resolve(kind);
    if (!session) throw new Error('No se pudo materializar el sistema V3 de prueba.');
    const base = session.scene;
    const scene = expandSystemSceneOrbitalSpacingORBVIS1(base);
    expect(scene.orbitalLayoutORBVIS1).toBeDefined();
    expect(() => assertSystemSceneProjectionSnapshot(scene)).not.toThrow();
    expect(scene.motions).toBe(base.motions);
    expect(scene.simulation).toBe(base.simulation);
    expect(scene.scientificPlanetBindings).toBe(base.scientificPlanetBindings);
    expect(scene.scientificMoonBindings).toBe(base.scientificMoonBindings);
    expect(scene.orbitalRiskTargets).toBe(base.orbitalRiskTargets);
    for (const key of ['stars','planets','moons','minorBodies','orbits'] as const) {
      expect(scene[key].map(body => body.id)).toEqual(base[key].map(body => body.id));
    }
    const resolveMotion = (id: string) => scene.motions.find(motion => motion.id === id);
    for (const orbit of scene.orbits) {
      const previous = base.orbits.find(o => o.id === orbit.id)!;
      if (orbit.kind === 'moon') {
        expect(orbit.semiMajorScene).toBe(previous.semiMajorScene);
        expect(orbit.linearScenePerAu).toBe(previous.linearScenePerAu);
      } else if (orbit.motionId !== null) {
        const motion = resolveMotion(orbit.motionId)!;
        const eccentricity = orbit.presentationEccentricity ?? motion.eccentricity;
        expect(orbit.semiMajorScene).toBeGreaterThanOrEqual(previous.semiMajorScene - 1e-8);
        expect(orbit.focusOffsetScene / orbit.semiMajorScene).toBeCloseTo(eccentricity, 10);
        expect(orbit.semiMinorScene / orbit.semiMajorScene).toBeCloseTo(Math.sqrt(1-eccentricity**2), 10);
      }
    }
    for (const day of [0, 7, 42, 127]) {
      expect(laboratoryStarDistances(scene, day)).toEqual(laboratoryStarDistances(base, day));
      for (const moon of scene.moons) {
        const planet = scene.planets.find(p => p.id === moon.hostPlanetId)!;
        const oldMoon = base.moons.find(m => m.id === moon.id)!;
        const oldPlanet = base.planets.find(p => p.id === planet.id)!;
        const pos = (parts: typeof moon.motionContributions) => projectSystemSceneMotionContributions(parts, resolveMotion, day, scene.scale);
        const mv=pos(moon.motionContributions), pv=pos(planet.motionContributions);
        const om=pos(oldMoon.motionContributions), op=pos(oldPlanet.motionContributions);
        expect(mv.x-pv.x).toBeCloseTo(om.x-op.x, 8);
        expect(mv.y-pv.y).toBeCloseTo(om.y-op.y, 8);
        expect(mv.z-pv.z).toBeCloseTo(om.z-op.z, 8);
      }
    }
    if (kind !== 'SINGLE') for (const star of scene.stars) expect(productionStarFocusRadius(scene,star.id)).toBeGreaterThan(star.radiusScene);
    expect(scene.orbitalLayoutORBVIS1!.navigationRadiusScene).toBeGreaterThanOrEqual(scene.orbitalLayoutORBVIS1!.overviewRadiusScene);
    expect(expandSystemSceneOrbitalSpacingORBVIS1(scene)).toBe(scene);
    const slower = slowScientificStellarCadenceORBVIS1R5(scene);
    if (kind === 'SINGLE') {
      expect(slower).toBe(scene);
    } else {
      expect(() => assertSystemSceneProjectionSnapshot(slower)).not.toThrow();
      expect(slower.motions).toBe(scene.motions);
      expect(slower.simulation).toBe(scene.simulation);
      expect(slower.orbitalLayoutORBVIS1).toBe(scene.orbitalLayoutORBVIS1);
      const stellarIds = new Set(scene.stars.flatMap(star => star.motionContributions.map(part => part.motionId)));
      for (const day of [0, 7, 42, 127]) {
        expect(laboratoryStarDistances(slower, day)).toEqual(laboratoryStarDistances(scene, day * 0.5));
        const pos = (parts: typeof scene.stars[number]['motionContributions']) => projectSystemSceneMotionContributions(parts, resolveMotion, day, scene.scale);
        for (const key of ['stars', 'planets', 'moons', 'minorBodies'] as const) {
          for (let i = 0; i < scene[key].length; i++) {
            const oldBody = scene[key][i]!;
            const newBody = slower[key][i]!;
            expect(newBody.position).toBe(oldBody.position);
            expect(newBody.radiusScene).toBe(oldBody.radiusScene);
            expect(newBody.motionContributions.filter(p => !stellarIds.has(p.motionId))).toEqual(oldBody.motionContributions.filter(p => !stellarIds.has(p.motionId)));
          }
        }
        for (const moon of slower.moons) {
          const parent = slower.planets.find(p => p.id === moon.hostPlanetId)!;
          const oldMoon = scene.moons.find(m => m.id === moon.id)!;
          const oldParent = scene.planets.find(p => p.id === parent.id)!;
          const m = pos(moon.motionContributions), p = pos(parent.motionContributions);
          const om = pos(oldMoon.motionContributions), op = pos(oldParent.motionContributions);
          expect(m.x-p.x).toBeCloseTo(om.x-op.x, 8);
          expect(m.y-p.y).toBeCloseTo(om.y-op.y, 8);
          expect(m.z-p.z).toBeCloseTo(om.z-op.z, 8);
        }
      }
    }
  }, 120_000);
});
