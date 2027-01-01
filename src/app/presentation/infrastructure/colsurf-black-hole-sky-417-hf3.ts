import {compactSkyTarget417HF1} from './colsurf-compact-sky-417-hf1';

type Source417HF3=Parameters<typeof compactSkyTarget417HF1>[0];
/** The visual disk is inherited from the disclosed compact scene. It is not
 * a new emitting body, luminosity, photosphere or physical accretion claim. */
export function compactSkyDisk417HF3(source:Source417HF3):boolean {
  return compactSkyTarget417HF1(source)&&source.sourceCompactKind==='STELLAR_MASS_BLACK_HOLE'&&
    source.sourceAccretionDiskVisual417HF3===true;
}
/** Reference footprint at unzoomed 720p. Independent of physical radius and eclipse masks. */
export const COMPACT_DISK_FLOOR_PX_417HF3=48;
/** Width of the canonical laboratory disk (outer radius 3.55 units).
 * The root is constructed at the canonical horizon radius 0.82. Scale only
 * the inspection projection, not the physical angular radius or radiometry. */
export const COMPACT_DISK_CANONICAL_WIDTH_417HF4=7.10;
