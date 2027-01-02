import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis} from './genesis-universal-archive-38-bis.model';

/** Optional, volatile optimization. The persisted publication headers remain
 * the recovery authority; no consumer can block the original transaction. */
export interface ArchivePublicationDelta4113 {
  readonly previous:UniversalArchiveSection38Bis;
  readonly section:UniversalArchiveSection38Bis;
  readonly before:readonly UniversalArchiveRow38Bis[];
  readonly after:readonly UniversalArchiveRow38Bis[];
}
const listeners=new Set<(delta:ArchivePublicationDelta4113)=>void>();
export function subscribeArchivePublication4113(listener:(delta:ArchivePublicationDelta4113)=>void):()=>void {
  listeners.add(listener);return ()=>{listeners.delete(listener);};
}
export function hasArchivePublicationListeners4113():boolean{return listeners.size>0;}
export function notifyArchivePublication4113(delta:ArchivePublicationDelta4113):void {
  for(const listener of listeners){try{listener(delta);}catch{/* Derived records must never interrupt Archive publication. */}}
}
