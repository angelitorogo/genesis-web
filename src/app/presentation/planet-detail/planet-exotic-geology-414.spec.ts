import { describe, expect, it } from 'vitest';
import { GeneratorVersion } from '../../domain/generation/generator-version';
import { BodyLocator, SystemLocator } from '../../domain/generation/procedural-locator';
import { UniverseGenerationKey } from '../../domain/generation/universe-generation-key';
import { UniverseSeed } from '../../domain/universe/universe-seed';
import { PLANET_V1_EARTH_MEAN_DENSITY_GRAMS_PER_CUBIC_CENTIMETER } from '../../domain/planetary/planet-physical-properties';
import { PlanetRarityTrait } from '../../domain/planetary/planet-rarity-trait';
import { StellarMultihostFormation } from '../../simulation/stellar/stellar-multihost-formation';
import { StellarMultihostScientificTargetResolver } from '../../simulation/stellar/stellar-multihost-scientific-target-resolver';
import { MoonScientificSectionsAssembler } from '../moon-detail/moon-scientific-sections';
import { internalCompositionNote414, PlanetScientificSectionsAssembler, type PlanetScientificSectionId } from './planet-scientific-sections';
import { PlanetScientificTargetResolver, type PlanetScientificResolvedTarget } from '../../simulation/planetary/planet-scientific-target-resolver';

// Fixed public V3 regression fixtures. No production seed/name branching.
const key = new UniverseGenerationKey(UniverseSeed.parse('7F21-A9D4-18CE-4B70-92F1-6A0C-6E35-D8B5'), GeneratorVersion.V3);
const riakis = 42949672974n;
const baetia = -30064771048n;
const percent = (n: number) => `${new Intl.NumberFormat('es-ES', { maximumFractionDigits: 1 }).format(n * 100)} %`;
function system(sector: bigint) {
  const formation = StellarMultihostFormation.generateOrNull(key, new SystemLocator(0n, sector, 0n));
  if (!formation) throw new Error('Falta el sistema múltiple V3 de regresión');
  return { formation, resolver: new StellarMultihostScientificTargetResolver(formation) };
}
function locator(sector: bigint, index: bigint) { return new BodyLocator(0n, sector, 0n, index); }
function field(target: PlanetScientificResolvedTarget, id: PlanetScientificSectionId, label: string) {
  const result = PlanetScientificSectionsAssembler.build(target).sections.find(s => s.id === id)?.fields.find(f => f.label === label);
  if (!result) throw new Error(`Campo ausente: ${id}/${label}`);
  return result;
}

describe('41.4: composición y geología CT-0 sin inferir mineralogía superficial', () => {
  for (const [sector, indices] of [[riakis, [0n, 9n, 4n, 14n]], [baetia, [2n, 4n, 8n]]] as const) {
    it(`conserva física y composición de los cuerpos reales del sector ${sector}`, () => {
      const { formation, resolver } = system(sector);
      for (const index of indices) {
        const body = locator(sector, index);
        const target = resolver.resolveDetailed(key, body);
        const planet = formation.publicPlanets.find(p => p.publicLocator.bodyIndex === index)?.planet;
        if (!planet || !target) throw new Error('Falta el cuerpo V3 de regresión');
        const before = JSON.stringify(target.detail);
        const g = target.detail.general, c = planet.internalComposition;
        expect(g.massEarth).toBe(planet.massEarth);
        expect(g.radiusEarth).toBe(planet.radiusEarth);
        expect(g.densityGramsPerCubicCentimeter).toBeCloseTo(PLANET_V1_EARTH_MEAN_DENSITY_GRAMS_PER_CUBIC_CENTIMETER * g.massEarth / g.radiusEarth ** 3, 8);
        expect(g.surfaceGravityEarth).toBeCloseTo(g.massEarth / g.radiusEarth ** 2, 8);
        expect(g.metallicCoreMassFraction01).toBe(c.metallicCoreMassFraction01);
        expect(g.silicateInteriorMassFraction01).toBe(c.silicateInteriorMassFraction01);
        expect(g.condensedIceMassFraction01).toBe(c.condensedIceMassFraction01);
        expect(g.volatileRichInteriorMassFraction01).toBe(c.volatileRichInteriorMassFraction01);
        expect(g.gaseousEnvelopeMassFraction01).toBe(c.gaseousEnvelopeMassFraction01);
        expect(g.metallicCoreMassFraction01 + g.silicateInteriorMassFraction01 + g.condensedIceMassFraction01 + g.volatileRichInteriorMassFraction01 + g.gaseousEnvelopeMassFraction01).toBeCloseTo(1, 10);
        const composition = field(target, 'general', 'Composición interna');
        expect(composition.note).toContain('Fracciones de la masa total');
        expect(composition.note).toContain(`núcleo metálico ${percent(c.metallicCoreMassEarth / c.solidInteriorMassEarth)}`);
        expect(composition.note).toContain(`hielos y material rico en volátiles ${percent(c.iceBearingFractionOfSolids01)}`);
        expect(composition.note).toContain('carbono elemental');
        if (target.detail.surface.hasDefinedSolidSurfaceBase) {
          expect(field(target, 'surface', 'Base superficial').note).toContain(`Albedo de Bond de referencia: ${percent(g.referenceBondAlbedo01)}`);
          expect(field(target, 'geology', 'Vulcanismo').note).toContain('No determina cobertura de lava');
          expect(field(target, 'geology', 'Tectónica').note).toContain('sin límites de placas cartografiados');
        } else {
          expect(field(target, 'geology', 'Vulcanismo').value).toBe('No aplicable');
          expect(field(target, 'geology', 'Tectónica').value).toBe('No aplicable');
          expect(field(target, 'geology', 'Régimen geológico').note).toContain('no implica ausencia de actividad interna');
          expect(field(target, 'geology', 'Campo magnético').value).not.toBe('No aplicable');
        }
        expect(JSON.stringify(target.detail)).toBe(before);
      }
    });
  }
  it('conserva el mundo volcánico SINGLE Janurun b, sin depender de la arquitectura múltiple', () => {
    const sector = 98784247832n;
    const single = StellarMultihostFormation.generateSingleOrNull(key, new SystemLocator(0n, sector, 0n));
    if (!single?.planetarySystem) throw new Error('Falta el sistema simple V3 de regresión');
    const target = PlanetScientificTargetResolver.projectGenerated({
      locator: locator(sector, 0n), planetOrdinal: 1,
      designation: single.planetarySystem.planetDesignations[0].name,
      hostSystemDesignation: single.stellarSystem.designation.name,
      orbitTopology: single.planetarySystem.architecture.orbitTopology,
      hostPlanetCount: single.planets.length,
    }, single.planets[0], single.atmospheres[0], single.moonSystems[0],
    {physical: single.physical, lifetime: single.lifetime}, undefined, 3);
    const before = JSON.stringify(target.detail);
    expect(target.detail.general.planetType).toBe('VOLCANIC');
    expect(single.planets[0].rarities).toContain(PlanetRarityTrait.METAL_RICH_INTERIOR);
    expect(target.detail.general.densityGramsPerCubicCentimeter).toBe(single.planets[0].densityGramsPerCubicCentimeter);
    expect(field(target, 'general', 'Composición interna').note).toContain('núcleo metálico 46 %');
    expect(field(target, 'surface', 'Base superficial').note).toContain('no equivale al color visible');
    expect(field(target, 'geology', 'Vulcanismo').value).not.toBe('No aplicable');
    expect(JSON.stringify(target.detail)).toBe(before);
  });
  it('distingue rarezas de masa sólida de porcentajes de masa total y no inventa ratios con entradas incoherentes', () => {
    const { formation, resolver } = system(riakis);
    const metal = resolver.resolveDetailed(key, locator(riakis, 0n));
    const volatiles = resolver.resolveDetailed(key, locator(riakis, 14n));
    if (!metal || !volatiles) throw new Error('Faltan planetas de regresión');
    expect(formation.publicPlanets.find(p => p.publicLocator.bodyIndex === 0n)?.planet.rarities).toContain(PlanetRarityTrait.METAL_RICH_INTERIOR);
    expect(formation.publicPlanets.find(p => p.publicLocator.bodyIndex === 14n)?.planet.rarities).toContain(PlanetRarityTrait.VOLATILE_RICH_INTERIOR);
    expect(internalCompositionNote414(volatiles.detail.general)).toContain('hielos y material rico en volátiles 68 %');
    const g = metal.detail.general;
    for (const invalid of [{...g, isTypePhysicallyCoherent: false}, {...g, metallicCoreMassFraction01: NaN}, {...g, metallicCoreMassFraction01: -0.1}, {...g, metallicCoreMassFraction01: 1}, {...g, metallicCoreMassFraction01: 0, silicateInteriorMassFraction01: 0, condensedIceMassFraction01: 0, volatileRichInteriorMassFraction01: 0, gaseousEnvelopeMassFraction01: 1}]) {
      const note = internalCompositionNote414(invalid);
      expect(note).toContain('no evaluable');
      expect(note).not.toContain('NaN');
      expect(note).not.toContain('Infinity');
      expect(note).not.toContain('Del interior sólido:');
    }
  });
  it('conserva las dos familias de luna sin promover riqueza inferida a mineralogía o cobertura superficial', () => {
    const { resolver } = system(riakis);
    for (const [index, moonIndex, family] of [[4n, 1n, 'ROCK_RICH'], [14n, 0n, 'ICE_RICH']] as const) {
      const target = resolver.resolveMoonDetailed(key, locator(riakis, index), moonIndex);
      if (!target) throw new Error('Falta la luna V3 de regresión');
      const before = JSON.stringify(target.detail);
      expect(target.detail.general.giantMoonCompositionRegime).toBe(family);
      const sections = MoonScientificSectionsAssembler.build(target).sections;
      expect(sections.find(s => s.id === 'general')?.fields.find(f => f.label === 'Composición inferida')?.note).toContain('no equivale a una mineralogía');
      const environment = sections.find(s => s.id === 'environment')?.fields;
      expect(environment?.find(f => f.label === 'Riqueza de hielo inferida')?.note).toContain('no fracción de masa de H₂O');
      expect(environment?.find(f => f.label === 'Albedo de Bond inferido')?.note).toContain('no equivale al color visible');
      expect(environment?.find(f => f.label === 'Geología')?.note).toContain('índice global');
      expect(JSON.stringify(target.detail)).toBe(before);
    }
  });
});
