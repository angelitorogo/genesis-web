import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { ArchiveV2StellarSystemCardAssembler } from '../genesis-archive/archive-v2-stellar-system-card';
import { sceneMoonSnowFactsHF4, scenePlanetSnowFactsHF4 } from '../environment/environment-facts-396';
import { SystemSceneMultihostComposition } from './system-scene-multihost-composition';
import { SystemSceneMultihostMaterializedSources } from './system-scene-multihost-materialized-sources';
import { projectPlanetGiantAtmosphere, projectPlanetSpecialPresentation, projectPlanetSurfaceEnvironment, skyMagneticFacts4013 } from './system-scene-snapshot';
import { assertSystemSceneProjectionSnapshot } from './system-scene-projection-contract';

// Real public V3 fixtures, not a seed-dependent production branch.
const key = new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'), GeneratorVersion.V3);
const fixtures = [
  { name: 'Riakis', sector: 42949672974n, stars: 3, planets: 16, p: 7, giants: 3 },
  { name: 'Baetia', sector: -30064771048n, stars: 2, planets: 19, p: 2, giants: 0 },
  { name: 'Zatis', sector: -30064771061n, stars: 2, planets: 1, p: 1, giants: 0 },
] as const;

describe('41.1: proyección circumbinaria V3 sin regenerar ciencia', () => {
  for (const fixture of fixtures) {
    it(`${fixture.name}: paridad ambiental, órbitas y rutas públicas`, () => {
      const locator = new SystemLocator(0n, fixture.sector, 0n);
      const formation = StellarMultihostFormation.generateOrNull(key, locator)!;
      expect(formation).toBeDefined();
      const sources = SystemSceneMultihostMaterializedSources.build(formation, {
        universeSeed: key.universeSeed.serialize(), generatorVersionCode: key.generatorVersionCode,
        locator, proceduralIdentity: `G0/S${fixture.sector}/O0`, discoveryState: DiscoveryState.CONFIRMED,
        discoveryStateLabel: DiscoveryState.CONFIRMED.name,
        stellarSystemCard: ArchiveV2StellarSystemCardAssembler.build(key, locator, DiscoveryState.CONFIRMED),
      });
      const { snapshot, planetBindings } = SystemSceneMultihostComposition.build(formation, sources);
      assertSystemSceneProjectionSnapshot(snapshot);
      expect(snapshot.stars.length).toBe(fixture.stars);
      expect(snapshot.planets.length).toBe(fixture.planets);
      const entries = formation.publicPlanets.filter(entry => entry.host === 'AB');
      expect(entries.length).toBe(fixture.p);
      let giants = 0;
      for (const entry of entries) {
        const { planet, atmosphere, moonSystem } = entry;
        const binding = planetBindings.find(b => b.publicLocator === entry.publicLocator)!;
        expect(binding.host).toBe('AB');
        const body = snapshot.planets.find(p => p.id === binding.sceneBodyId)!;
        expect(body.surfaceEnvironment).not.toBeNull();
        expect(body.surfaceEnvironment).toEqual(projectPlanetSurfaceEnvironment(atmosphere));
        expect(body.giantAtmosphere).toEqual(projectPlanetGiantAtmosphere(planet, atmosphere));
        if (body.giantAtmosphere !== null) giants++;
        expect(body.specialPresentation).toEqual(projectPlanetSpecialPresentation(planet, moonSystem));
        expect(body.physicalRadiusEarthCOLVIS1).toBe(planet.radiusEarth);
        expect(body.opticalSurfaceGravityMetersPerSecondSquared).toBe(planet.surfaceGravityMetersPerSecondSquared);
        expect(body.opticalReferenceInsolationEarth).toBe(planet.typeClassification.referenceMeanInsolationEarth);
        expect(body.snowEnvironmentHF4).toEqual(scenePlanetSnowFactsHF4(planet, atmosphere));
        expect(body.skyMagnetic4013).toEqual(skyMagneticFacts4013(atmosphere).skyMagnetic4013);
        const motion = snapshot.motions.find(m => m.id === body.motionContributions.at(-1)?.motionId)!;
        expect(motion.semiMajorAxisAu).toBe(planet.orbit.semiMajorAxisAu);
        expect(motion.periodDays).toBe(planet.orbitalPeriod.periodDays);
        expect(motion.eccentricity).toBe(planet.orbit.eccentricity);
        expect(body.motionContributions.some(m => m.motionId === 'multihost-ab-relative')).toBe(false);
        expect(body.motionContributions.some(m => m.motionId === 'multihost-abc-relative')).toBe(fixture.stars === 3);
        expect(snapshot.scientificPlanetBindings?.find(b => b.sceneBodyId === body.id)?.bodyIndex).toBe(entry.publicLocator.bodyIndex.toString());
        const moons = snapshot.moons.filter(m => m.hostPlanetId === body.id);
        expect(moons.length).toBe(moonSystem.relevantMoons.length);
        for (const moon of moonSystem.relevantMoons) {
          const projected = moons.find(m => m.id === `mh-p-moon-${entry.sourcePlanetOrdinal}-${moon.moonOrdinal}`)!;
          expect(projected.snowEnvironmentHF4).toEqual(sceneMoonSnowFactsHF4(moon, projected.visualPresentation.presentationLiquidCoverage01));
          const lunarMotion = snapshot.motions.find(m => m.id === projected.motionContributions.at(-1)?.motionId)!;
          expect(lunarMotion.periodDays).toBe(moon.orbit.orbitalPeriodDays);
          expect(lunarMotion.semiMajorAxisAu).toBe(moon.orbit.semiMajorAxisKilometers / 149_597_870.7);
          expect(snapshot.scientificMoonBindings?.find(b => b.sceneBodyId === projected.id)?.bodyIndex).toBe(entry.publicLocator.bodyIndex.toString());
          const orbit = snapshot.orbits.find(o => o.id === projected.orbitId)!;
          expect(orbit.semiMajorScene * (1 - lunarMotion.eccentricity)).toBeGreaterThan(body.radiusScene + projected.radiusScene);
        }
      }
      expect(giants).toBe(fixture.giants);
      // The S-type handoff still retains its original environmental projections.
      for (const source of sources.boundPlanets) {
        const binding = planetBindings.find(b => b.publicLocator === source.publicLocator)!;
        const body = snapshot.planets.find(p => p.id === binding.sceneBodyId)!;
        expect(body.surfaceEnvironment).toEqual(source.body.surfaceEnvironment);
        expect(body.giantAtmosphere).toEqual(source.body.giantAtmosphere);
      }
    });
  }
});
