import type {GenesisUniversalArchiveStore38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.store';
import {SCIENCE_CHUNK_SIZE_4113,signature4113,type ScienceScanReader4113} from './scientific-exploration-4113.scan';

/** An explicit, cancellable read through already published fragments. No sort
 * index is required, only the existing name compound index. Each chunk has its
 * own read transaction and yields, so it never holds a writer for a full census. */
export function scienceScanReader4113(store:GenesisUniversalArchiveStore38Bis):ScienceScanReader4113 {
  return {
    sectionsFor:scope=>store.sectionsFor(scope),
    chunk:async(section,after)=>{
      await store.open();
      return store.transaction('r',[store.rows,store.sections],async()=>{
        const prefix:[string,string,string]=[section.scope,section.category,section.galaxyIndex];
        const current=await store.sections.get(prefix);
        if(!current||signature4113(current)!==signature4113(section))throw new Error('Publicación modificada');
        return store.rows.where('[scope+category+galaxyIndex+sortTitle]')
          .between([...prefix,after??''],[...prefix,[]],after===null,false).limit(SCIENCE_CHUNK_SIZE_4113).toArray();
      });
    },
  };
}
