import {namegen1DecodeIdentity,namegen1CompactAddressFromRank,namegen1GalaxyFromRank,namegen1HistoricalAlias} from '../../domain/nomenclature/namegen1';
import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {frozenPhysicalSourceKey} from '../../domain/generation/frozen-physical-source-key';
import {SystemLocator,GalacticObjectLocator} from '../../domain/generation/procedural-locator';
import {StellarDesignationGenerator} from '../stellar/stellar-designation-generator';
import {GalaxyDesignationGenerator} from '../universe/galaxy-designation-generator';
import {GalacticObjectDesignationGenerator} from '../galactic-object/galactic-object-designation-generator';

// A bounded, derived cache only avoids recomputing SHA-256 for every planet or
// moon of the same host during indexing. It cannot affect name assignment.
const roots=new Map<string,string>();
const MAX_ALIAS_CACHE=8192;

/** Resolves the historical astronomical root from the full reversible name.
 * Preserves all existing component/body suffixes. No global mutable registry,
 * no discovery lookup, no changes to scientific generation or route identity.
 * Non-astronomical names and historical text are left as-is. */
export function namegen1HistoricalPublicAlias(key:UniverseGenerationKey,name:string):string {
 const legacy=namegen1HistoricalAlias(name);
 if(legacy!==name)return legacy;
 const match=/^([a-z]+)(?=\s|$)/iu.exec(name);if(!match)return name;
 const cacheKey=key.universeSeed.normalizedValue+'|'+key.generatorVersionCode+'|'+match[1]!.toLowerCase();
 const cached=roots.get(cacheKey);if(cached!==undefined)return cached+name.slice(match[1]!.length);
 const decoded=namegen1DecodeIdentity(match[1]!);if(!decoded)return name;
 let root:string;
 try {
  if(decoded.family==='galaxy')root=GalaxyDesignationGenerator.historicalName(key,namegen1GalaxyFromRank(decoded.rank));
  else if(decoded.family==='system'||decoded.family==='galactic-object'){
   const a=namegen1CompactAddressFromRank(decoded.rank);
   root=decoded.family==='system'?StellarDesignationGenerator.historicalName(frozenPhysicalSourceKey(key),new SystemLocator(a.galaxyIndex,a.sectorKey,a.galacticObjectIndex)):
    GalacticObjectDesignationGenerator.historicalName(key,new GalacticObjectLocator(a.galaxyIndex,a.sectorKey,a.galacticObjectIndex));
  }else return name;
 }catch{return name;}
 if(roots.size>=MAX_ALIAS_CACHE){const oldest=roots.keys().next().value;if(oldest!==undefined)roots.delete(oldest);}
 roots.set(cacheKey,root);
 return root+name.slice(match[1]!.length);
}
