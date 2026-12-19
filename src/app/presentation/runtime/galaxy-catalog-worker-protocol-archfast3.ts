/** Pure message contract, not tied to Angular or the Archive DB. */
import type {GalaxyKnowledgePlanetMoonCatalogSnapshot} from './galaxy-planet-moon-catalog-builder-archfast3';
import type {GalaxyKnowledgeMinorBodyCatalogSnapshot} from './galaxy-minor-body-catalog-builder-archfast3';
export type ArchivePerformanceModeArchfast3='background'|'balanced'|'maximum';
export type ArchiveCatalogKindArchfast3='planet-moon'|'minor-body';
export type ArchiveCatalogSnapshotArchfast3=GalaxyKnowledgePlanetMoonCatalogSnapshot|GalaxyKnowledgeMinorBodyCatalogSnapshot;
export interface ArchiveCatalogDiscoveryArchfast3 {readonly sector:bigint;readonly object:bigint;readonly state:number;readonly body?:bigint}
export interface ArchiveCatalogWorkerRequestArchfast3 {
  readonly id:number;readonly kind:ArchiveCatalogKindArchfast3;readonly seed:string;readonly version:number;
  readonly galaxy:bigint;readonly discoveries:readonly ArchiveCatalogDiscoveryArchfast3[];
}
export type ArchiveCatalogWorkerReplyArchfast3={readonly id:number;readonly value:ArchiveCatalogSnapshotArchfast3}|{readonly id:number;readonly error:string};
export function archivePerformanceModeArchfast3(value:unknown):ArchivePerformanceModeArchfast3{
  return value==='background'||value==='maximum'?value:'balanced';
}
/** Leave cores for rendering and VIDA.9. Browser-reported memory is advisory. */
export function archiveWorkerCountArchfast3(mode:ArchivePerformanceModeArchfast3,cores:number,memoryGiB?:number):number{
  const n=Number.isFinite(cores)?Math.max(1,Math.floor(cores)):2;
  const memoryLimit=typeof memoryGiB==='number'&&Number.isFinite(memoryGiB)?Math.max(1,Math.floor(memoryGiB/2)):4;
  const target=mode==='background'?1:mode==='maximum'?Math.min(6,Math.max(1,n-1)):Math.min(3,Math.max(1,Math.floor(n/2)));
  return Math.min(target,memoryLimit,Math.max(1,n-1));
}
