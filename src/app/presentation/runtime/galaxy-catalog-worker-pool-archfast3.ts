/** Scoped pool for cold scientific read-model generation. Workers never write to IndexedDB.
 * One fragment owner remains authoritative; the results are merged before original publication. */
import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import type {KnownDiscovery} from '../../domain/discovery/known-discovery';
import {archiveWorkerCountArchfast3,type ArchivePerformanceModeArchfast3,type ArchiveCatalogKindArchfast3,
  type ArchiveCatalogSnapshotArchfast3,type ArchiveCatalogWorkerReplyArchfast3,
  type ArchiveCatalogWorkerRequestArchfast3} from './galaxy-catalog-worker-protocol-archfast3';

import {archiveCatalogGroupsArchfast3,mergeArchiveCatalogsArchfast3} from './galaxy-catalog-worker-core-archfast3';

export async function buildArchiveCatalogInWorkersArchfast3(kind:ArchiveCatalogKindArchfast3,key:UniverseGenerationKey,galaxy:bigint,
  known:readonly KnownDiscovery[],mode:ArchivePerformanceModeArchfast3):Promise<ArchiveCatalogSnapshotArchfast3|null>{
  if(typeof Worker!=='function'||typeof navigator==='undefined')return null;
  const groups=archiveCatalogGroupsArchfast3(key,galaxy,known,kind);
  if(groups.length===0)return null;
  const memory=(navigator as typeof navigator&{deviceMemory?:number}).deviceMemory;
  const concurrency=Math.min(groups.length,archiveWorkerCountArchfast3(mode,navigator.hardwareConcurrency,memory));
  const workers:Worker[]=[],parts:ArchiveCatalogSnapshotArchfast3[]=[];
  const timers=new Set<ReturnType<typeof setTimeout>>();
  let cursor=0,cancelled=false;
  try{
    for(let i=0;i<concurrency;i++)workers.push(new Worker(new URL('./galaxy-catalog-archfast3.worker',import.meta.url),{type:'module'}));
    await Promise.all(workers.map(async worker=>{
      while(!cancelled&&cursor<groups.length){
        const id=cursor++;
        const value=await new Promise<ArchiveCatalogSnapshotArchfast3>((resolve,reject)=>{
          const timer=setTimeout(()=>fail(Error('Worker científico sin respuesta')),300_000);
          timers.add(timer);
          const clear=()=>{clearTimeout(timer);timers.delete(timer);};
          const fail=(error:Error)=>{clear();reject(error);};
          worker.onmessage=(event:MessageEvent<ArchiveCatalogWorkerReplyArchfast3>)=>{
            const reply=event.data;if(reply.id!==id){fail(Error('Respuesta de Worker fuera de orden'));return;}
            clear();if('error' in reply)fail(Error(reply.error));else resolve(reply.value);
          };
          worker.onerror=event=>fail(Error(event.message||'Worker científico no disponible'));
          worker.onmessageerror=()=>fail(Error('Respuesta científica no deserializable'));
          const request:ArchiveCatalogWorkerRequestArchfast3={id,kind,seed:key.universeSeed.serialize(),version:key.generatorVersionCode,galaxy,discoveries:groups[id]!};
          try{worker.postMessage(request);}catch(error){fail(error instanceof Error?error:Error(String(error)));}
        });
        parts[id]=value;
        if(mode==='background')await new Promise<void>(resolve=>setTimeout(resolve,25));
      }
    }));
    if(parts.length!==groups.length||parts.some(p=>!p))throw Error('Catálogo paralelo incompleto');
    return mergeArchiveCatalogsArchfast3(kind,galaxy,parts);
  }catch(error){
    cancelled=true;console.warn('ARCHFAST.3: se conserva la generación canónica sin Workers.',error);return null;
  }finally{cancelled=true;for(const timer of timers)clearTimeout(timer);for(const worker of workers)worker.terminate();}
}
