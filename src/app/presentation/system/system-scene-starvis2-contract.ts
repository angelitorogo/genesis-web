/** GENESIS STARVIS.2 — presentation-only labels and canonical compact visual selection.
 * Internal scientific enumerations, saved discoveries and galaxy indices stay unchanged. */
import { ExtremeType } from '../../domain/galactic-object/extreme-object-type';
import type { CompactPlanetaryHostType } from '../../domain/stellar/compact-planetary-host';
import type { StarvisEvolutionState } from './system-scene-star-visual-profile-starvis1';

const EVOLUTION_LABELS: Readonly<Record<StarvisEvolutionState | 'RED_GIANT_BRANCH' | 'ASYMPTOTIC_GIANT_BRANCH', string>> = Object.freeze({
  BROWN_DWARF: 'Enana marrón',
  MAIN_SEQUENCE: 'Secuencia principal',
  GIANT: 'Gigante',
  SUPERGIANT: 'Supergigante',
  WHITE_DWARF: 'Enana blanca',
  NEUTRON_STAR: 'Estrella de neutrones',
  STELLAR_BLACK_HOLE: 'Agujero negro estelar',
  RED_GIANT_BRANCH: 'Gigante roja (RGB)',
  ASYMPTOTIC_GIANT_BRANCH: 'Gigante de rama asintótica (AGB)',
});

/** No untranslated code ever leaks through the card fallback. */
export function stellarEvolutionLabelSTARVIS2(state: string): string {
  return EVOLUTION_LABELS[state as keyof typeof EVOLUTION_LABELS] ?? 'Estado evolutivo no identificado';
}

const GENERATION_LABELS: Readonly<Record<'NO_DISK' | 'NO_STABLE_REGION' | 'EMPTY' | 'GENERATED', string>> = Object.freeze({
  NO_DISK: 'Sin disco protoplanetario',
  NO_STABLE_REGION: 'Sin región estable',
  EMPTY: 'Región estable vacía',
  GENERATED: 'Planetas generados',
});
export function circumbinaryGenerationLabelSTARVIS2(status: string): string {
  return GENERATION_LABELS[status as keyof typeof GENERATION_LABELS] ?? 'Estado de generación no identificado';
}

const RADIATIVE_LABELS = Object.freeze({
  APPLICABLE_COMPACT_SOURCE: 'Referencia radiativa aplicable',
  INNER_PAIR_NOT_COMPACT: 'Par interior no compacto',
  TERTIARY_IRRADIATION_SIGNIFICANT: 'Irradiación de la tercera estrella significativa',
});
export function circumbinaryRadiativeLabelSTARVIS2(regime: string): string {
  return RADIATIVE_LABELS[regime as keyof typeof RADIATIVE_LABELS] ?? 'Régimen radiativo no identificado';
}

const EVOLUTION_REGIME_LABELS = Object.freeze({
  MAIN_SEQUENCE_PAIR: 'Par A+B en secuencia principal',
  REFERENCE_ONLY: 'Solo geometría de referencia',
});
export function circumbinaryEvolutionLabelSTARVIS2(regime: string): string {
  return EVOLUTION_REGIME_LABELS[regime as keyof typeof EVOLUTION_REGIME_LABELS] ?? 'Régimen evolutivo no identificado';
}

/** Route evolved compact remnants through the same laboratory mesh factories as compact-host systems.
 * Only called when the evolutionary classification actually denotes a compact remnant.
 * Does not infer pulsar/magnetar subtype from rotation or color. */
export function compactStellarHostKindSTARVIS2(state: StarvisEvolutionState): CompactPlanetaryHostType | undefined {
  switch (state) {
    case 'NEUTRON_STAR': return ExtremeType.NEUTRON_STAR;
    case 'STELLAR_BLACK_HOLE': return ExtremeType.STELLAR_MASS_BLACK_HOLE;
    default: return undefined;
  }
}
