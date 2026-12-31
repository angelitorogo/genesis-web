import { describe, expect, it } from 'vitest';
import { DiscoveryState } from '../../domain/discovery/discovery-state';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { BodyLocator, SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { PlanetScientificTargetResolver, type PlanetScientificResolvedTarget } from '../../simulation/planetary/planet-scientific-target-resolver';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { ArchiveV2StellarSystemCardAssembler } from '../genesis-archive/archive-v2-stellar-system-card';
import { ScientificBodyPreviewAssembler, ScientificBodyPreviewKind } from '../scientific/scientific-body-preview';
import { SystemSceneMultihostComposition } from '../system/system-scene-multihost-composition';
import { SystemSceneMultihostMaterializedSources } from '../system/system-scene-multihost-materialized-sources';
import { projectPlanetGiantAtmosphere, SystemSceneSnapshotBuilder } from '../system/system-scene-snapshot';
import { buildSystemSceneGiantAtmospherePresentationV1 } from '../system/system-scene-giant-atmosphere-presentation';
import { buildSystemSceneGiantAtmosphereTextureV1 } from '../system/system-scene-giant-atmosphere-texture';
import { surfaceWorld39 } from '../surface-scene/surface-scene-model-39';
import { deepEnvelopeThermalNote413, PlanetScientificSectionsAssembler, type PlanetScientificSectionId } from './planet-scientific-sections';
import { planetTemperatureKelvinCelsius } from './planet-scientific-display-units';

// Real public fixtures only for tests; production does not branch on seed or name.
const key = new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'), GeneratorVersion.V3);
function field(target: PlanetScientificResolvedTarget, id: PlanetScientificSectionId, label: string) {
  const result = PlanetScientificSectionsAssembler.build(target).sections.find(s => s.id === id)?.fields.find(f => f.label === label);
  if (!result) throw new Error(`Campo ausente: ${id}/${label}`);
  return result;
}
function meta(galaxy: bigint, sector: bigint, ordinal: bigint) {
  const locator = new SystemLocator(galaxy, sector, ordinal);
  return { universeSeed: key.universeSeed.serialize(), generatorVersionCode: key.generatorVersionCode,
    locator, proceduralIdentity: `G${galaxy}/S${sector}/O${ordinal}`, discoveryState: DiscoveryState.CONFIRMED,
    discoveryStateLabel: DiscoveryState.CONFIRMED.name,
    stellarSystemCard: ArchiveV2StellarSystemCardAssembler.build(key, locator, DiscoveryState.CONFIRMED) };
}
function verifyFiche(target: PlanetScientificResolvedTarget) {
  const before = JSON.stringify(target.detail);
  const d = target.detail;
  expect(d.atmosphere.isDeepEnvelope).toBe(true);
  expect(d.atmosphere.isVacuum).toBe(false);
  expect(d.surface.hasDefinedSolidSurfaceBase).toBe(false);
  expect(d.atmosphere.retainedSurfacePressurePascal).toBeNull();
  expect(d.climate.meanSurfaceTemperatureKelvin).toBeNull();
  expect(field(target, 'surface', 'Agua líquida superficial').value).toBe('No aplicable');
  expect(field(target, 'surface', 'Distribución hielo / líquido / vapor').value).toBe('No resuelto');
  expect(field(target, 'surface', 'Cobertura de hielo').value).toBe('No aplicable');
  expect(field(target, 'surface', 'Cobertura de agua').value).toBe('No aplicable');
  expect(field(target, 'atmosphere', 'Presión superficial gaseosa').value).toBe('No aplicable');
  expect(field(target, 'atmosphere', 'Densidad de referencia').note).toContain('288,15 K');
  expect(field(target, 'atmosphere', 'Densidad de referencia').note).toContain('no representa la densidad local');
  expect(field(target, 'atmosphere', 'Composición dominante').note).toContain('disociación térmica local');
  expect(field(target, 'climate', 'Temperatura de equilibrio').value).toBe(planetTemperatureKelvinCelsius(d.climate.equilibriumTemperatureKelvin));
  expect(field(target, 'climate', 'Temperatura de equilibrio').note).toContain('no equivale a la temperatura de las nubes');
  expect(field(target, 'climate', 'Temperatura superficial media').value).toBe('No aplicable');
  expect(field(target, 'climate', 'Extremos superficiales').value).toBe('No aplicable');
  expect(field(target, 'general', 'Gravedad superficial').note).toContain('no presupone suelo sólido');
  expect(JSON.stringify(target.detail)).toBe(before);
}

describe('41.3: envolturas CT-0, diagnóstico y protección de la representación', () => {
  for (const [sector, indices] of [[42949672974n, [4n, 7n, 13n, 14n, 15n]], [-30064771048n, [14n]]] as const) {
    it(`Sistema múltiple ${sector}: tres familias y paridad con la escena`, () => {
      const metadata = meta(0n, sector, 0n);
      const formation = StellarMultihostFormation.generateOrNull(key, metadata.locator)!;
      const composition = SystemSceneMultihostComposition.build(formation, SystemSceneMultihostMaterializedSources.build(formation, metadata));
      const resolver = new StellarMultihostScientificTargetResolver(formation);
      for (const idx of indices) {
        const target = resolver.resolveDetailed(key, new BodyLocator(0n, sector, 0n, idx))!;
        verifyFiche(target);
        const entry = formation.publicPlanets.find(p => p.publicLocator.bodyIndex === idx)!;
        const binding = composition.planetBindings.find(b => b.publicLocator.bodyIndex === idx)!;
        const body = composition.snapshot.planets.find(p => p.id === binding.sceneBodyId)!;
        expect(body.surfaceStyle).toBe('gaseous');
        expect(body.surfaceEnvironment?.solidSurfaceAvailable).toBe(false);
        const atmosphere = projectPlanetGiantAtmosphere(entry.planet, entry.atmosphere)!;
        expect(body.giantAtmosphere).toEqual(atmosphere);
        expect(atmosphere.equilibriumTemperatureKelvin).toBe(target.detail.climate.equilibriumTemperatureKelvin);
        expect(atmosphere.regime).toBe(target.detail.general.planetType);
        const preview = ScientificBodyPreviewAssembler.planet(target, composition.snapshot, binding.sceneBodyId);
        if (preview.kind !== ScientificBodyPreviewKind.PLANET) throw new Error('Ficha planetaria no disponible');
        expect(preview.primary.giantAtmosphere).toBe(body.giantAtmosphere);
        expect(surfaceWorld39(preview)).toBeNull();
        const input = { systemIdentity: metadata.proceduralIdentity, planetId: body.id, atmosphere, width: 32, height: 16 };
        const a = buildSystemSceneGiantAtmosphereTextureV1(input), b = buildSystemSceneGiantAtmosphereTextureV1(input);
        expect(a.albedoRgba).toEqual(b.albedoRgba);
        expect(a.upperHazeRgba).toEqual(b.upperHazeRgba);
      }
    });
  }
  it('Janurun f: envoltura en SINGLE; Janurun d: superficie sólida sin cambios de semántica', () => {
    const metadata = meta(0n, 98784247832n, 0n);
    const single = StellarMultihostFormation.generateSingleOrNull(key, metadata.locator);
    if (!single?.planetarySystem) throw new Error('Sistema simple sin inventario planetario');
    const planetarySystem = single.planetarySystem;
    const scene = SystemSceneSnapshotBuilder.buildFromGeneratedSingle(metadata, single);
    for (const idx of [2, 4]) {
      const target = PlanetScientificTargetResolver.projectGenerated({
        locator: new BodyLocator(0n, 98784247832n, 0n, BigInt(idx)), planetOrdinal: idx + 1,
        designation: planetarySystem.planetDesignations[idx].name,
        hostSystemDesignation: single.stellarSystem.designation.name,
        orbitTopology: planetarySystem.architecture.orbitTopology, hostPlanetCount: single.planets.length,
      }, single.planets[idx], single.atmospheres[idx], single.moonSystems[idx], { physical: single.physical, lifetime: single.lifetime }, undefined, 3);
      const preview = ScientificBodyPreviewAssembler.planet(target, scene);
      if (preview.kind !== ScientificBodyPreviewKind.PLANET) throw new Error('Ficha planetaria no disponible');
      if (idx === 4) {
        verifyFiche(target);
        expect(surfaceWorld39(preview)).toBeNull();
        expect(preview.primary.giantAtmosphere).toEqual(projectPlanetGiantAtmosphere(single.planets[idx], single.atmospheres[idx]));
      } else {
        expect(target.detail.surface.hasDefinedSolidSurfaceBase).toBe(true);
        expect(field(target, 'climate', 'Temperatura de equilibrio').note).toBeNull();
        expect(field(target, 'general', 'Gravedad superficial').note).toBeNull();
        expect(field(target, 'atmosphere', 'Presión superficial gaseosa').value).not.toBe('No aplicable');
        expect(surfaceWorld39(preview)).not.toBeNull();
      }
    }
  });
  it('Proyección visual existente: entradas térmicas extremas sintéticas sin inventar química', () => {
    const composition = Object.freeze([
      Object.freeze({ gas: 'HYDROGEN', moleFraction01: 0.84 }),
      Object.freeze({ gas: 'HELIUM', moleFraction01: 0.14 }),
      Object.freeze({ gas: 'METHANE', moleFraction01: 0.02 }),
    ]);
    for (const [t, type] of [[6, 'ICE_GIANT'], [1000, 'GAS_GIANT'], [2200, 'GAS_GIANT'], [3500, 'MINI_NEPTUNE']] as const) {
      const p = buildSystemSceneGiantAtmospherePresentationV1({ planetType: type,
        massEarth: 30, radiusEarth: 4, densityGramsPerCubicCentimeter: 2.58,
        envelopeMassFraction01: 0.35, iceBearingFractionOfSolids01: 0.5,
        rotationPeriodHours: 12, equilibriumTemperatureKelvin: t, referenceBondAlbedo01: 0.3,
        retainedMeanMolarMassGramsPerMole: 2.6, retainedGasComposition: composition })!;
      expect(p.regime).toBe(type);
      expect(p.equilibriumTemperatureKelvin).toBe(t);
      expect(p.hydrogenMoleFraction01).toBe(0.84);
      expect(p.heliumMoleFraction01).toBe(0.14);
      expect(p.methaneMoleFraction01).toBe(0.02);
      for (const [name, value] of Object.entries(p)) {
        if (name.startsWith('presentation') && name.endsWith('01')) {
          expect(typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1).toBe(true);
        }
      }
      const input = { systemIdentity: 'synthetic-413', planetId: type, atmosphere: p, width: 32, height: 16 };
      const a = buildSystemSceneGiantAtmosphereTextureV1(input), b = buildSystemSceneGiantAtmosphereTextureV1(input);
      expect(a.albedoRgba).toEqual(b.albedoRgba);
      expect(a.upperHazeRgba).toEqual(b.upperHazeRgba);
    }
  });
  it('Límites térmicos sintéticos, sin reclasificar planetas ni inferir química', () => {
    for (const [t, expected] of [[999.99, 'inferior'], [1000, 'elevada'], [2199.99, 'elevada'], [2200, 'extrema'], [3000, 'extrema'], [NaN, 'no determinado'], [0, 'no determinado'], [Infinity, 'no determinado']] as const) {
      const note = deepEnvelopeThermalNote413(t);
      expect(note).toContain(expected);
      expect(note).toContain('química a esa altura no resueltos');
    }
  });
});
