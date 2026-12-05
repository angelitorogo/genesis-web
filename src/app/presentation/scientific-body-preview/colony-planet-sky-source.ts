import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {ArchiveDiscoveryLocatorKind,type ArchiveDiscoveryDetailModel} from '../genesis-archive/archive-discovery-detail.facade';
import {ArchiveStellarSystemKnowledgeLevel} from '../genesis-archive/archive-stellar-system-card';
import {SystemSceneSnapshotBuilder,type SystemSceneSnapshot} from '../system/system-scene-snapshot';

/** No hidden procedural worlds: reuse the same confirmed scene source as the fiche. */
export function colonyPlanetSkySourceHF14(model:ArchiveDiscoveryDetailModel|null,scene:()=>SystemSceneSnapshot|null):SystemSceneSnapshot|null {
  if(!model||model.locatorKind!==ArchiveDiscoveryLocatorKind.SYSTEM||model.discoveryState.code<DiscoveryState.CONFIRMED.code||
    model.stellarSystemCard?.knowledgeLevel!==ArchiveStellarSystemKnowledgeLevel.CONFIRMED)return null;
  try{return scene()??SystemSceneSnapshotBuilder.build(model);}catch{return null;}
}
