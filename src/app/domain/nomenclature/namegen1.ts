import { NAMEGEN1_HISTORICAL_OWNERS, NAMEGEN1_HISTORICAL_SEED, NAMEGEN1_ANDROID_OWNERS, NAMEGEN1_ANDROID_SEED } from './namegen1-historical-reservations';

import {NAMEGEN1_HF1_COMPACT_GALAXIES,NAMEGEN1_HF1_EXTRA_OWNERS} from './namegen1-hf1-reservations';
import {NAMEGEN1_HF1_DENSE_CENSUS} from './namegen1-hf1-census';
import {namegen1EncodeRank,namegen1IsGeneratedNamespace} from './namegen1-hf1-language';
export {namegen1EncodeRank,namegen1DecodeRank,namegen1DecodeIdentity,NAMEGEN1_PHONETIC_FAMILIES,namegen1IsGeneratedNamespace} from './namegen1-hf1-language';
export type {Namegen1Family} from './namegen1-hf1-language';

/** Independent nomenclature revision. Never use as a physical generator version. */
export const NAMEGEN1_REVISION = 'NAMEGEN.1-HF1';
export interface Namegen1Address {
  readonly galaxyIndex: bigint;
  readonly sectorKey: bigint;
  readonly galacticObjectIndex: bigint;
}
const MAX_INDEX = (1n << 63n) - 1n;
const MIN_SECTOR = -(1n << 63n);
const COMPACT_GALAXY_ORDINAL = new Map(NAMEGEN1_HF1_COMPACT_GALAXIES.map((g,i)=>[g,BigInt(i)] as const));
interface DenseGalaxy {readonly galaxy:string;readonly offset:number;readonly values:readonly number[];}
let totalDense=0;
const DENSE_GALAXIES:readonly DenseGalaxy[]=Object.freeze(NAMEGEN1_HF1_DENSE_CENSUS.map(([galaxy,values])=>{
 const entry={galaxy,offset:totalDense,values};totalDense+=values.length;return Object.freeze(entry);
}));
const DENSE_BY_GALAXY=new Map(DENSE_GALAXIES.map(e=>[e.galaxy,e] as const));
function densePosition(values:readonly number[],value:number):number {
 let lo=0,hi=values.length;
 while(lo<hi){const mid=(lo+hi)>>>1;if(values[mid]!<value)lo=mid+1;else hi=mid;}
 return values[lo]===value?lo:-1;
}

function index(value: bigint): bigint {
  if(typeof value !== 'bigint' || value < 0n || value > MAX_INDEX) {
    throw new RangeError('Índice fuera del dominio de nomenclatura.');
  }
  return value;
}
function signedSector(value: bigint): bigint {
  if(typeof value !== 'bigint' || value < MIN_SECTOR || value > MAX_INDEX) {
    throw new RangeError('Sector fuera del dominio de nomenclatura.');
  }
  return value;
}
function zigzag(value: bigint): bigint { return value < 0n ? -2n*value-1n : 2n*value; }
function unzigzag(value: bigint): bigint { return (value & 1n) === 0n ? value/2n : -(value+1n)/2n; }

/** Full 190-bit locator domain. Even ranks encode a short, commonly used subset;
 * odd ranks encode ALL remaining legal locators. No hash/truncation, no probing.
 * Sector packing is the canonical signed int32 x/y codec. */
export function namegen1AddressRank(address: Namegen1Address): bigint {
  const g=index(address.galaxyIndex), s=signedSector(address.sectorKey), o=index(address.galacticObjectIndex);
  const x=zigzag(BigInt.asIntN(32,s >> 32n)), y=zigzag(BigInt.asIntN(32,s));
  if(x < 1024n && y < 1024n && o < 32n) {
    return (((g << 25n) | (x << 15n) | (y << 5n) | o) << 1n);
  }
  return (((g << 127n) | (BigInt.asUintN(64,s) << 63n) | o) << 1n) | 1n;
}

/** Inverse rejects out-of-domain and noncanonical alternative encodings. */
export function namegen1AddressFromRank(rank: bigint): Namegen1Address {
  if(typeof rank !== 'bigint' || rank < 0n) throw new RangeError('Rango de nombre inválido.');
  const packed=rank >> 1n;
  let address: Namegen1Address;
  if((rank&1n)===0n) {
    const x=unzigzag((packed >> 15n)&1023n), y=unzigzag((packed >> 5n)&1023n);
    address={galaxyIndex:packed >> 25n,sectorKey:BigInt.asIntN(64,(x<<32n)|BigInt.asUintN(32,y)),galacticObjectIndex:packed&31n};
  } else {
    address={galaxyIndex:packed>>127n,sectorKey:BigInt.asIntN(64,(packed>>63n)&((1n<<64n)-1n)),galacticObjectIndex:packed&MAX_INDEX};
  }
  if(namegen1AddressRank(address)!==rank) throw new RangeError('Codificación de nombre no canónica.');
  return address;
}

/** Compact namespace for real exploration candidates; a disjoint fallback keeps every
 * other possible signed-Long index distinct. The list is frozen, not populated
 * by the player. This compression never changes the astronomical locator. */
export function namegen1GalaxyRank(galaxyIndex:bigint):bigint {
 const g=index(galaxyIndex), ordinal=COMPACT_GALAXY_ORDINAL.get(g.toString());
 return ordinal===undefined?5n*g+1n:5n*ordinal;
}
export function namegen1GalaxyFromRank(rank:bigint):bigint {
 if(rank<0n)throw new RangeError('Rango de galaxia inválido.');
 const tag=rank%5n,p=rank/5n;
 if(tag!==0n&&tag!==1n)throw new RangeError('Rango de galaxia inválido.');
 const g=tag===0n?BigInt(NAMEGEN1_HF1_COMPACT_GALAXIES[Number(p)]??'-1'):p;
 if(namegen1GalaxyRank(g)!==rank)throw new RangeError('Rango no canónico.');return g;
}
/** The frozen reference census provides dense ranks for actual astronomical
 * locators, not names. Other compact candidates use fixed-width grid packing;
 * the full-domain branch is never truncated. Tags 0,1,2 modulo 5 are disjoint
 * and retain access to all twelve linguistic families for adjacent objects. */
export function namegen1CompactAddressRank(address:Namegen1Address):bigint {
 const g=index(address.galaxyIndex),s=signedSector(address.sectorKey),o=index(address.galacticObjectIndex);
 const ordinal=COMPACT_GALAXY_ORDINAL.get(g.toString());
 const x=zigzag(BigInt.asIntN(32,s>>32n)),y=zigzag(BigInt.asIntN(32,s));
 if(ordinal!==undefined&&x<256n&&y<256n&&o<8n){
  const local=(x<<11n)|(y<<3n)|o;
  const dense=DENSE_BY_GALAXY.get(g.toString());
  if(dense){const position=densePosition(dense.values,Number(local));if(position>=0)return 5n*BigInt(dense.offset+position);}
  return 5n*((ordinal<<19n)|local)+1n;
 }
 return 5n*namegen1AddressRank(address)+2n;
}
function addressFromLocal(galaxyIndex:bigint,local:bigint):Namegen1Address {
 const x=unzigzag((local>>11n)&255n),y=unzigzag((local>>3n)&255n);
 return {galaxyIndex,sectorKey:BigInt.asIntN(64,(x<<32n)|BigInt.asUintN(32,y)),galacticObjectIndex:local&7n};
}
export function namegen1CompactAddressFromRank(rank:bigint):Namegen1Address {
 if(rank<0n)throw new RangeError('Rango de sistema inválido.');
 const p=rank/5n,tag=rank%5n;
 let address:Namegen1Address;
 if(tag===2n)address=namegen1AddressFromRank(p);
 else if(tag===0n){
  if(p>=BigInt(totalDense))throw new RangeError('Rango denso inválido.');
  const dense=DENSE_GALAXIES.find(e=>p>=BigInt(e.offset)&&p<BigInt(e.offset+e.values.length));
  if(!dense)throw new RangeError('Rango denso inválido.');
  address=addressFromLocal(BigInt(dense.galaxy),BigInt(dense.values[Number(p)-dense.offset]!));
 }else if(tag===1n){
  const ordinal=p>>19n;
  if(ordinal>=BigInt(NAMEGEN1_HF1_COMPACT_GALAXIES.length))throw new RangeError('Galaxia compacta inválida.');
  address=addressFromLocal(BigInt(NAMEGEN1_HF1_COMPACT_GALAXIES[Number(ordinal)]!),p&((1n<<19n)-1n));
 }else throw new RangeError('Rango de sistema inválido.');
 if(namegen1CompactAddressRank(address)!==rank)throw new RangeError('Rango no canónico.');
 return address;
}

function historicalOwner(seed: string, root: string): string | undefined {
  const key=root.toLowerCase();
  if(seed===NAMEGEN1_HISTORICAL_SEED&&Object.hasOwn(NAMEGEN1_HF1_EXTRA_OWNERS,key))return NAMEGEN1_HF1_EXTRA_OWNERS[key];
  const owners=seed===NAMEGEN1_HISTORICAL_SEED?NAMEGEN1_HISTORICAL_OWNERS:
    seed===NAMEGEN1_ANDROID_SEED?NAMEGEN1_ANDROID_OWNERS:undefined;
  return owners&&Object.hasOwn(owners,key) ? owners[key] : undefined;
}
function assertRoot(root:string):void {
  if(!/^[A-Z][a-z]+$/u.test(root)) throw new RangeError('Raíz lingüística inválida.');
}

/** Uniqueness scope: one universe seed, across the physical V1/V2/V3 projection.
 * Names do not identify a different game/seed; persistent identities still do.
 * Historical roots are disjoint from the natural generated endings. */
export function namegen1GalaxyName(seed: string, root: string, galaxyIndex: bigint): string {
  assertRoot(root);index(galaxyIndex);
  if((galaxyIndex===0n&&!namegen1IsGeneratedNamespace(root)) || historicalOwner(seed,root)===`g:${galaxyIndex}`) return root;
  return namegen1EncodeRank(namegen1GalaxyRank(galaxyIndex),'galaxy');
}
export function namegen1SystemName(seed: string, root: string, address: Namegen1Address): string {
  assertRoot(root);
  const rank=namegen1CompactAddressRank(address);
  if(historicalOwner(seed,root)===`s:${address.galaxyIndex}:${address.sectorKey}:${address.galacticObjectIndex}`) return root;
  return namegen1EncodeRank(rank,'system');
}
export function namegen1GalacticObjectName(root:string,address:Namegen1Address):string {
  assertRoot(root);
  return namegen1EncodeRank(namegen1CompactAddressRank(address),'galactic-object');
}

/** Recover the historical root of a legacy NAMEGEN.1 compound label.
 * This is ONLY a search alias, never a locator or an equality criterion. */
export function namegen1HistoricalAlias(name:string):string {
  return name.replace(/^([a-z]+)-(?:ga|sa|na)(?:[bdfghjklmnprstvz][aeiou])+(?=\s|\u0000|$)/iu,'$1');
}
