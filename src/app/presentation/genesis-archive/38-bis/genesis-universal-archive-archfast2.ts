/** ARCHFAST.2 — durable queue coordination; no scientific identity changes. */
import type {UniversalArchiveIndexedCategory38Bis,UniversalArchiveRow38Bis} from './genesis-universal-archive-38-bis.model';

export interface ArchiveWorkTargetArchfast2 {
  readonly category:UniversalArchiveIndexedCategory38Bis;
  readonly galaxyIndex:string;
}
export interface ArchiveQueueControlArchfast2 {
  readonly scope:string;
  readonly paused:boolean;
  readonly modeArchfast3?:import('../../runtime/galaxy-catalog-worker-protocol-archfast3').ArchivePerformanceModeArchfast3;
}
export interface ArchivePageBatchArchfast2 extends ArchiveWorkTargetArchfast2 {
  readonly id:string;
  readonly scope:string;
  readonly sourceRevision:string;
  readonly firstPage:number;
  readonly lastPage:number;
  readonly totalPages:number;
  readonly totalItems:number;
  readonly pageSize:number;
  readonly complete:boolean;
  readonly rows:readonly UniversalArchiveRow38Bis[];
}
export const ARCHFAST2_LOCK='genesis-archive-38bis-b6';
/** Cooperative interruption at a committed page/column boundary, not failure. */
export class ArchiveWorkPausedArchfast2 extends Error {
  constructor(){super('Indexación pausada en un punto de control.');}
}
export function archiveClaimTokenArchfast2():string {
  if(typeof crypto!=='undefined'&&typeof crypto.getRandomValues==='function'){
    const bytes=crypto.getRandomValues(new Uint32Array(4));
    return [...bytes].map(value=>value.toString(16).padStart(8,'0')).join('');
  }
  return `${Date.now()}-${Math.random()}-${Math.random()}`;
}
export interface ArchiveQueueNoticeArchfast2 {
  readonly scope?:string;
  readonly galaxyIndex?:string;
}
const listeners=new Set<(notice:ArchiveQueueNoticeArchfast2)=>void>();
let channel:BroadcastChannel|null=null;
function deliver(notice:ArchiveQueueNoticeArchfast2):void {
  for(const listener of listeners)listener(notice);
}
export function subscribeArchiveQueueArchfast2(listener:(notice:ArchiveQueueNoticeArchfast2)=>void):()=>void {
  listeners.add(listener);
  if(!channel && typeof BroadcastChannel!=='undefined'){
    try{
      channel=new BroadcastChannel('genesis-archive-archfast2');
      channel.onmessage=event=>{
        const notice=event.data as ArchiveQueueNoticeArchfast2|null;
        if(notice && typeof notice==='object')deliver(notice);
      };
    }catch{channel=null;}
  }
  return ()=>{
    listeners.delete(listener);
    if(!listeners.size){channel?.close();channel=null;}
  };
}
export function wakeArchiveQueueArchfast2(notice:ArchiveQueueNoticeArchfast2={}):void {
  deliver(notice);
  try{channel?.postMessage(notice);}catch{ /* The durable queue remains authoritative. */ }
}
/** Only contiguous, revision-matched, unpublished batches can be resumed. */
export function archiveResumeBatchesArchfast2(batches:readonly ArchivePageBatchArchfast2[],
  scope:string,category:UniversalArchiveIndexedCategory38Bis,galaxyIndex:string,sourceRevision:string):
  {rows:UniversalArchiveRow38Bis[];nextPage:number;totalPages:number;totalItems:number;pageSize:number;complete:boolean}|null {
  if(!batches.length)return null;
  const ordered=[...batches].sort((a,b)=>a.firstPage-b.firstPage);
  const {totalPages,totalItems,pageSize}=ordered[0]!;
  if(!Number.isSafeInteger(totalItems)||totalItems<1||!Number.isSafeInteger(pageSize)||pageSize<1||
    Math.ceil(totalItems/pageSize)!==totalPages)return null;
  const rows:UniversalArchiveRow38Bis[]=[];
  const ids=new Set<string>();
  let nextPage=1,complete=true;
  for(const batch of ordered){
    if(batch.scope!==scope||batch.category!==category||batch.galaxyIndex!==galaxyIndex||
      batch.sourceRevision!==sourceRevision||batch.totalPages!==totalPages||
      batch.totalItems!==totalItems||batch.pageSize!==pageSize||
      !Number.isSafeInteger(totalPages)||totalPages<1||batch.firstPage!==nextPage||
      !Number.isSafeInteger(batch.lastPage)||batch.lastPage<batch.firstPage||batch.lastPage>totalPages||
      batch.rows.length!==Math.min(totalItems,batch.lastPage*pageSize)-(batch.firstPage-1)*pageSize)return null;
    for(const row of batch.rows){
      if(row.scope!==scope||row.category!==category||row.galaxyIndex!==galaxyIndex||ids.has(row.id))return null;
      ids.add(row.id);rows.push(row);
    }
    complete=complete&&batch.complete;
    nextPage=batch.lastPage+1;
  }
  return {rows,nextPage,totalPages,totalItems,pageSize,complete};
}
