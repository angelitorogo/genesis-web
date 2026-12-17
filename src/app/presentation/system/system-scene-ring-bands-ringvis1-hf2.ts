import type { SystemScenePlanetRingPresentationV1 } from './system-scene-planet-special-presentation';

export interface SystemSceneRingBandSpecV1 {
  readonly innerRadiusPlanetRadii: number;
  readonly outerRadiusPlanetRadii: number;
  readonly colorHex: string;
  readonly opacity01: number;
}

/**
 * Expands the compact point-25.9 ring proxy into deterministic non-overlapping
 * radial bands. Gaps are visual structure only; no particle/moon resonances are
 * asserted by this renderer.
 */
export function buildSystemSceneRingBandSpecsV1(
  rings: SystemScenePlanetRingPresentationV1,
): readonly SystemSceneRingBandSpecV1[] {
  validateRingPresentation(rings);

  const totalWidth =
    rings.outerRadiusPlanetRadii - rings.innerRadiusPlanetRadii;
  const slotCount = rings.bandCount + rings.gapCount;
  const slotWidth = totalWidth / slotCount;
  const gapSlots = new Set<number>();
  let mixed = mixUint32(rings.presentationSeedUint32 ^ 0xa341316c);

  while (gapSlots.size < rings.gapCount) {
    mixed = mixUint32(mixed + 0x9e3779b9);
    const candidate = 1 + (mixed % Math.max(1, slotCount - 2));
    gapSlots.add(candidate);
  }

  // RINGVIS.1-HF2: reserve the same gaps (including the outer margin)
  // and redistribute only the occupied width. Each rank occurs once, so
  // no two bands have the same nominal width. Seed controls their ordering
  // and spread, independently of colour, opacity and gap selection.
  const ranks = Array.from({length: rings.bandCount}, (_, index) => index);
  let widthSeed = mixUint32(rings.presentationSeedUint32 ^ 0x6ac690c5);
  const spread = 0.48 + 0.12 * uint32Unit(widthSeed);
  for (let i = ranks.length - 1; i > 0; i -= 1) {
    widthSeed = mixUint32(widthSeed + 0x9e3779b9);
    const j = widthSeed % (i + 1);
    const rank = ranks[i]!;
    ranks[i] = ranks[j]!;
    ranks[j] = rank;
  }
  const nominalWidth = slotWidth * 0.88;
  const separatorWidth = slotWidth * 0.12;
  let cursor = rings.innerRadiusPlanetRadii;
  const bands: SystemSceneRingBandSpecV1[] = [];
  let bandOrdinal = 0;

  for (let slot = 0; slot < slotCount; slot += 1) {
    if (gapSlots.has(slot)) {
      cursor += slotWidth;
      continue;
    }

    const inner = cursor;
    const rank = ranks[bandOrdinal]!;
    const factor = rings.bandCount === 1 ? 1
      : 1 + spread * (2 * rank / (rings.bandCount - 1) - 1);
    // The final occupied edge is exactly the legacy edge, including its
    // original 12% slot margin. Earlier widths sum to the same budget.
    const outer = slot === slotCount - 1
      ? rings.innerRadiusPlanetRadii + (slotCount - 1) * slotWidth + nominalWidth
      : inner + nominalWidth * factor;
    cursor = outer + separatorWidth;
    const alternating = bandOrdinal % 2 === 0;
    const microVariation =
      0.72 +
      0.46 *
        uint32Unit(
          mixUint32(
            rings.presentationSeedUint32 + bandOrdinal * 0x85ebca6b,
          ),
        );
    const illuminatedOpacity = clamp(
      rings.opticalDepth01 * microVariation + 0.05,
      0.10,
      0.96,
    );

    bands.push(
      Object.freeze({
        innerRadiusPlanetRadii: inner,
        outerRadiusPlanetRadii: outer,
        colorHex: alternating
          ? rings.presentationBaseColorHex
          : rings.presentationAccentColorHex,
        opacity01: illuminatedOpacity,
      }),
    );
    bandOrdinal += 1;
  }

  return Object.freeze(bands);
}

function validateRingPresentation(
  rings: SystemScenePlanetRingPresentationV1,
): void {
  if (
    rings.source !== 'GIANT_RING_PRESENTATION_PROXY_25_9' ||
    rings.presenceAuthoritative !== false
  ) {
    throw new RangeError('Unsupported point-25.9 ring source contract.');
  }
  if (
    !Number.isFinite(rings.innerRadiusPlanetRadii) ||
    !Number.isFinite(rings.outerRadiusPlanetRadii) ||
    rings.innerRadiusPlanetRadii <= 1 ||
    rings.outerRadiusPlanetRadii <= rings.innerRadiusPlanetRadii
  ) {
    throw new RangeError('Ring radii must form a finite annulus outside the planet.');
  }
  if (!Number.isInteger(rings.bandCount) || rings.bandCount < 1) {
    throw new RangeError('bandCount must be a positive integer.');
  }
  if (
    !Number.isInteger(rings.gapCount) ||
    rings.gapCount < 0 ||
    (rings.gapCount > 0 && rings.bandCount < 2)
  ) {
    throw new RangeError('gapCount must be a valid non-negative integer.');
  }
  if (!Number.isFinite(rings.opticalDepth01) || rings.opticalDepth01 <= 0 || rings.opticalDepth01 > 1) {
    throw new RangeError('opticalDepth01 must be finite in (0, 1].');
  }
}

function mixUint32(value: number): number {
  let x = value >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d);
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b);
  x ^= x >>> 16;
  return x >>> 0;
}

function uint32Unit(value: number): number {
  return (value >>> 0) / 0xffffffff;
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}
