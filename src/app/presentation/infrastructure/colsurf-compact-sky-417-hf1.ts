import type {CompactPlanetaryHostType} from '../../domain/stellar/compact-planetary-host';

interface CompactSkySource417HF1 {
  readonly sourceStarId?:string;
  readonly sourceCompactKind?:CompactPlanetaryHostType;
  readonly physicallyResolved?:boolean;
  readonly sourceAccretionDiskVisual417HF3?:boolean;
  readonly weight01:number;
  readonly geometry403?:{readonly luminositySolar:number|null};
  readonly angularRadiusRadians?:number;
}

/** A named, resolved compact body is a geometric target even without light. */
export function compactSkyTarget417HF1(source:CompactSkySource417HF1):boolean {
  return source.sourceCompactKind!==undefined&&source.physicallyResolved===true&&!!source.sourceStarId&&
    Number.isFinite(source.weight01)&&source.weight01>=0;
}

/** Compact hosts are points of inspection, not ordinary stellar photospheres.
 * Accretion luminosity is bolometric: a warm point is only a reconstruction.
 * A dark/unresolved black hole is identifiable by its position, never by a
 * fabricated emitting disc. HF3 supplies a separate illustrative disk when
 * SystemScene already discloses one. No optical choice modifies the light field. */
export function compactSkyOptics417HF1(source:CompactSkySource417HF1):{
  readonly drawPoint:boolean;readonly angularRadius:number;readonly floorPx:number;
}|null {
  if(!compactSkyTarget417HF1(source))return null;
  const hole=source.sourceCompactKind==='STELLAR_MASS_BLACK_HOLE';
  const luminosity=source.geometry403?.luminositySolar;
  const emitting=!hole||(typeof luminosity==='number'&&Number.isFinite(luminosity)&&luminosity>0);
  return {drawPoint:source.weight01>0&&emitting,
    angularRadius:typeof source.angularRadiusRadians==='number'&&Number.isFinite(source.angularRadiusRadians)&&source.angularRadiusRadians>0
      ?source.angularRadiusRadians:1e-7,
    floorPx:hole?4:5};
}
