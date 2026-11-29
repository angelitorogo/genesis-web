import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import {
  stellarEvolutionLabelSTARVIS2, circumbinaryGenerationLabelSTARVIS2,
  circumbinaryRadiativeLabelSTARVIS2, circumbinaryEvolutionLabelSTARVIS2,
  compactStellarHostKindSTARVIS2,
} from './system-scene-starvis2-contract';
import { systemSceneStarvis1Profile, systemSceneStarvis1SafeRadius } from './system-scene-star-visual-profile-starvis1';

describe('GENESIS STARVIS.2 — traducciones y visuales sin cambio físico', () => {
  it.each([
    ['MAIN_SEQUENCE', 'Secuencia principal'], ['WHITE_DWARF', 'Enana blanca'],
    ['BROWN_DWARF', 'Enana marrón'], ['GIANT', 'Gigante'],
    ['SUPERGIANT', 'Supergigante'], ['NEUTRON_STAR', 'Estrella de neutrones'],
    ['STELLAR_BLACK_HOLE', 'Agujero negro estelar'],
    ['RED_GIANT_BRANCH', 'Gigante roja (RGB)'],
    ['ASYMPTOTIC_GIANT_BRANCH', 'Gigante de rama asintótica (AGB)'],
  ])('renderiza %s en español', (code, expected) => {
    expect(stellarEvolutionLabelSTARVIS2(code)).toBe(expected);
  });
  it.each([
    ['NO_DISK', 'Sin disco protoplanetario'],
    ['NO_STABLE_REGION', 'Sin región estable'],
    ['EMPTY', 'Región estable vacía'],
    ['GENERATED', 'Planetas generados'],
  ])('traduce la generación circumbinaria %s', (code, expected) => {
    expect(circumbinaryGenerationLabelSTARVIS2(code)).toBe(expected);
  });
  it('traduce los regímenes radiativos y de evolución sin exponer enums', () => {
    expect(circumbinaryRadiativeLabelSTARVIS2('INNER_PAIR_NOT_COMPACT')).toBe('Par interior no compacto');
    expect(circumbinaryRadiativeLabelSTARVIS2('TERTIARY_IRRADIATION_SIGNIFICANT'))
      .toContain('tercera estrella');
    expect(circumbinaryEvolutionLabelSTARVIS2('MAIN_SEQUENCE_PAIR')).toContain('secuencia principal');
    expect(circumbinaryEvolutionLabelSTARVIS2('REFERENCE_ONLY')).toBe('Solo geometría de referencia');
  });
  it('nunca muestra en la ficha un código evolutivo desconocido', () => {
    expect(stellarEvolutionLabelSTARVIS2('UNRECOGNIZED_NEW_STATE')).not.toContain('_');
    expect(circumbinaryGenerationLabelSTARVIS2('UNRECOGNIZED_NEW_STATE')).not.toContain('_');
  });
  it('reutiliza solo los dos remanentes canónicos de laboratorio', () => {
    expect(compactStellarHostKindSTARVIS2('NEUTRON_STAR')).toBe(ExtremeType.NEUTRON_STAR);
    expect(compactStellarHostKindSTARVIS2('STELLAR_BLACK_HOLE')).toBe(ExtremeType.STELLAR_MASS_BLACK_HOLE);
    for (const ordinary of ['MAIN_SEQUENCE','BROWN_DWARF','WHITE_DWARF','GIANT','SUPERGIANT'] as const) {
      expect(compactStellarHostKindSTARVIS2(ordinary)).toBeUndefined();
    }
  });
  it('mantiene enanas blancas pequeñas con destello, y gigantes ampliadas', () => {
    const build = (state: 'WHITE_DWARF' | 'MAIN_SEQUENCE' | 'GIANT', radiusSolar: number) =>
      systemSceneStarvis1Profile({ evolutionState: state, spectralFamily: 'G',
        radiusSolar, effectiveTemperatureKelvin: 5800 });
    const white = build('WHITE_DWARF', 0.012)!;
    const main = build('MAIN_SEQUENCE', 1)!;
    const giant = build('GIANT', 80)!;
    expect(white.requestedRadiusScene / main.requestedRadiusScene).toBeLessThan(0.30);
    expect(giant.requestedRadiusScene / main.requestedRadiusScene).toBeGreaterThan(2.5);
    expect(white.glareScale).toBeGreaterThan(0);
    expect(giant.glareScale).toBeGreaterThan(0);
    expect(white.opticalScale).toBeGreaterThan(0);
  });
  it('respeta el límite geométrico de periapsis, incluso para gigantes', () => {
    const actual = systemSceneStarvis1SafeRadius({requestedRadiusScene: 3,
      planetPeriapsisScene: 0.7,maxRelativeCenterExcursionScene: 0.1,
      planetRadiusScene: 0.07});
    expect(actual + 0.1 + 0.07).toBeLessThan(0.7);
  });
});
