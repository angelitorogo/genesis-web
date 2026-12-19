import { VIDA4_GROUPS } from '../life/procedural-ecology-vida4';
import type { Vida6Species } from '../life/vida6-ecosystems-species';
import { namegen1CompactAddressRank, namegen1EncodeRank, type Namegen1Family } from './namegen1';

/** Presentation only. Never change VIDA.6/7/8 names, digests, IDs or rolls.
 * The canonical storage key includes the complete physical body locator. */
export function namegen1BodyLocalRank(bodyStorageKey: string, ordinal: bigint): bigint | null {
  const m=/^(0|[1-9]\d*):(-?(?:0|[1-9]\d*)):(0|[1-9]\d*):(0|[1-9]\d*):(PLANET|MOON):(-|0|[1-9]\d*)$/u.exec(bodyStorageKey);
  if(!m || (m[5]==='PLANET')!==(m[6]==='-'))return null;
  const max=(1n<<63n)-1n, body=BigInt(m[4]!), moon=m[6]==='-'?0n:BigInt(m[6]!)+1n;
  if(body>max || moon>max+1n || ordinal<0n || ordinal>max)return null;
  let base:bigint;
  try {base=namegen1CompactAddressRank({galaxyIndex:BigInt(m[1]!),sectorKey:BigInt(m[2]!),galacticObjectIndex:BigInt(m[3]!)});}
  catch {return null;}
  // Disjoint compact and full branches. Every component has its own field.
  // Six disjoint branches, short common planet/moon coordinates first.
  const dense=base%5n===0n?base/5n:null;
  if(dense!==null&&moon===0n&&body<16n&&ordinal<64n)
    return 7n*((dense<<10n)|(body<<6n)|ordinal);
  if(dense!==null&&body<8n&&moon>0n&&moon<=8n&&ordinal<64n)
    return 7n*((dense<<12n)|(body<<9n)|((moon-1n)<<6n)|ordinal)+1n;
  if(body<16n&&moon<16n&&ordinal<256n){
    const local=(body<<12n)|(moon<<8n)|ordinal;
    if(dense!==null)return 7n*((dense<<16n)|local)+2n;
    return 7n*((base<<16n)|local)+3n;
  }
  if(body<64n&&moon<128n&&ordinal<256n)return 7n*((base<<21n)|(body<<15n)|(moon<<8n)|ordinal)+4n;
  return 7n*((base<<190n)|(body<<127n)|(moon<<63n)|ordinal)+5n;
}

/** The group and ordinal are the actual VIDA.6 generation coordinates. They
 * are not inferred from a truncated hash or from the current display order. */
export function namegen1SpeciesName(bodyStorageKey:string,species:Pick<Vida6Species,'group'|'proceduralName'>):string {
  const group=VIDA4_GROUPS.indexOf(species.group), match=/([1-9]\d*)$/u.exec(species.proceduralName);
  // Historical/external records without a canonical coordinate remain visibly
  // historical rather than receiving an invented identity. Production VIDA.6
  // always provides both fields; its immutable name remains in the scientific record.
  if(group<0||!match)return species.proceduralName;
  const rank=namegen1BodyLocalRank(bodyStorageKey,(BigInt(match[1]!)-1n)*8n+BigInt(group));
  return rank===null?species.proceduralName:namegen1EncodeRank(rank,'species');
}

export function namegen1LocalBiologicalName(bodyStorageKey:string,ordinal:number,family:Extract<Namegen1Family,'civilization'|'colony'|'settlement'>):string|null {
  if(!Number.isSafeInteger(ordinal)||ordinal<0)return null;
  const rank=namegen1BodyLocalRank(bodyStorageKey,BigInt(ordinal));
  if(rank===null)return null;
  return namegen1EncodeRank(rank,family);
}
