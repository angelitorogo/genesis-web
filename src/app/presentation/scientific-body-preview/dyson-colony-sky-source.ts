import {effect,inject,signal,computed} from '@angular/core';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import {ArchiveDiscoveryLocatorKind,type ArchiveDiscoveryDetailModel} from '../genesis-archive/archive-discovery-detail.facade';
import {ArchiveStellarSystemKnowledgeLevel} from '../genesis-archive/archive-stellar-system-card';
import {SystemSceneCivilizationVisualsDataSource} from '../system/system-scene-civilization-visuals.data-source';
import {decorateSystemSceneSnapshotWithCivilizationTiers} from '../system/system-scene-civilization-visuals';
import {SystemSceneSnapshotBuilder,type SystemSceneSnapshot} from '../system/system-scene-snapshot';
import {expandSystemSceneOrbitalSpacingORBVIS1} from '../system/system-scene-orbital-spacing-orbvis1';
import {colsurfDysonSky,EMPTY_COLSURF_DYSON_SKY,type ColsurfDysonSky} from '../infrastructure/colsurf-dyson-stellar-visual';

/** Same verified system-wide source as SystemPage, not the biology of the
 * inspected colony. Keep the async result separate from the preview model,
 * so loading it cannot rebuild the camera or close the colony inspection. */
export function injectDysonColonySky(model:()=>ArchiveDiscoveryDetailModel|null,scene:()=>SystemSceneSnapshot|null){
  const source=inject(SystemSceneCivilizationVisualsDataSource);
  const context=computed(()=>{
    const m=model();
    if(!m||m.generatorVersionCode!==3||m.locatorKind!==ArchiveDiscoveryLocatorKind.SYSTEM||
      m.discoveryState.code<DiscoveryState.CONFIRMED.code||m.stellarSystemCard?.knowledgeLevel!==ArchiveStellarSystemKnowledgeLevel.CONFIRMED)return null;
    let s:SystemSceneSnapshot|null;
    try{s=scene()??SystemSceneSnapshotBuilder.build(m);}catch{return null;}
    if(!s||(s.multiplicityName!=='BINARY'&&s.multiplicityName!=='TRIPLE'))return null;
    return {snapshot:s,request:{universeSeed:m.universeSeed,generatorVersionCode:m.generatorVersionCode,
      galaxyIndex:m.galaxyIndex,sectorKey:m.sectorKey,galacticObjectIndex:m.galacticObjectIndex,confirmed:true}};
  });
  const loaded=signal<{context:NonNullable<ReturnType<typeof context>>;sky:ColsurfDysonSky;snapshot: SystemSceneSnapshot|null}|null>(null);
  effect(onCleanup=>{
    const current=context();if(!current)return;
    let obsolete=false;onCleanup(()=>{obsolete=true;});
    void source.read(current.request).then(records=>{
      if(obsolete)return;
      const disclosed=decorateSystemSceneSnapshotWithCivilizationTiers(current.snapshot,records);
      // Match the system page's visual envelope (not the colonial geometry).
      const snapshot=disclosed.visualDysonPlans?.length?expandSystemSceneOrbitalSpacingORBVIS1(disclosed):null;
      const sky=snapshot?colsurfDysonSky(snapshot):EMPTY_COLSURF_DYSON_SKY;
      loaded.set({context:current,sky,snapshot});
    }).catch(error=>{if(!obsolete){
      console.warn('[GENESIS DYSON.6-HF5] Inventario colonial no disponible',error);
      loaded.set({context:current,sky:EMPTY_COLSURF_DYSON_SKY,snapshot:null});
    }});
  });
  const sky=computed(()=>{const value=loaded();return value&&value.context===context()?value.sky:EMPTY_COLSURF_DYSON_SKY;});
  const snapshotHF5=computed(()=>{const value=loaded();return value&&value.context===context()?value.snapshot:null;});
  return Object.assign(sky,{snapshotHF5});
}
