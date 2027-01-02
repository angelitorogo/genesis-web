import type {UniversalArchiveRow38Bis,UniversalArchiveSection38Bis,UniversalArchiveIndexedCategory38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {authorizedRow4113,bodyAction4113,recordNumber4113,type ExplorationContext4113,type RecordDefinition4113,type RecordResult4113} from './scientific-exploration-4113.model';

export const SCIENCE_CHUNK_SIZE_4113=100;
export interface ScienceScanProgress4113 {readonly examined:number;readonly total:number;}
export function signature4113(s:UniversalArchiveSection38Bis):string {
  return JSON.stringify([s.scope,s.category,s.galaxyIndex,s.sourceRevision,s.indexedAtEpochMs,s.count]);
}
function eligible4113(sections:readonly UniversalArchiveSection38Bis[],ctx:ExplorationContext4113,category:UniversalArchiveIndexedCategory38Bis):readonly UniversalArchiveSection38Bis[] {
  return sections.filter(s=>s.scope===ctx.scope&&s.category===category&&ctx.galaxies.includes(s.galaxyIndex)&&
    (ctx.galaxyIndex===null||ctx.galaxyIndex===s.galaxyIndex));
}
export interface ScienceScanReader4113 {
  sectionsFor(scope:string):Promise<readonly UniversalArchiveSection38Bis[]>;
  chunk(section:UniversalArchiveSection38Bis,after:string|null):Promise<readonly UniversalArchiveRow38Bis[]>;
}
/** No unbounded read transaction. Consumers receive only one chunk at a time. */
export async function walkPublished4113(reader:ScienceScanReader4113,ctx:ExplorationContext4113,category:UniversalArchiveIndexedCategory38Bis,
  current:()=>boolean,progress:(value:ScienceScanProgress4113)=>void,consume:(rows:readonly UniversalArchiveRow38Bis[])=>void|Promise<void>,
  yieldRead:()=>Promise<void>=()=>new Promise(resolve=>setTimeout(resolve,8))):Promise<{examined:number;published:number;requested:number}|null> {
  const sections=eligible4113(await reader.sectionsFor(ctx.scope),ctx,category);
  if(!current())return null;
  const total=sections.reduce((sum,s)=>sum+s.count,0);
  let examined=0;
  progress({examined,total});
  for(const section of sections){
    let cursor:string|null=null,read=0;
    while(read<section.count){
      if(!current())return null;
      const rows=await reader.chunk(section,cursor);
      if(!current())return null;
      if(!rows.length||rows.length>SCIENCE_CHUNK_SIZE_4113||read+rows.length>section.count)throw new Error('Fragmento publicado incoherente');
      for(const row of rows){
        if(!authorizedRow4113(row,ctx,category)||row.galaxyIndex!==section.galaxyIndex||
          (cursor!==null&&row.sortTitle<=cursor))throw new Error('Lote publicado incoherente');
        cursor=row.sortTitle;read++;examined++;
      }
      await consume(rows);
      if(!current())return null;
      progress({examined,total});await yieldRead();
    }
  }
  if(!current())return null;
  const after=eligible4113(await reader.sectionsFor(ctx.scope),ctx,category);
  if(!current())return null;
  if(JSON.stringify(sections.map(signature4113).sort())!==JSON.stringify(after.map(signature4113).sort()))throw new Error('Publicación modificada');
  return {examined,published:sections.length,requested:ctx.galaxies.filter(g=>ctx.galaxyIndex===null||g===ctx.galaxyIndex).length};
}
export async function scanRecord4113(reader:ScienceScanReader4113,ctx:ExplorationContext4113,definition:RecordDefinition4113,
  current:()=>boolean,progress:(value:ScienceScanProgress4113)=>void,yieldRead?:()=>Promise<void>):Promise<RecordResult4113|null> {
  let resolved=0,best:UniversalArchiveRow38Bis|null=null,bestNumber:number|null=null;
  const scan=await walkPublished4113(reader,ctx,definition.category,current,progress,rows=>{
    for(const row of rows){
      if(!bodyAction4113(row))continue;
      const n=recordNumber4113(row,definition.field);
      if(n===null)continue;resolved++;
      if(bestNumber===null||(definition.descending?n>bestNumber:n<bestNumber)||
        (n===bestNumber&&best!==null&&(row.sortTitle<best.sortTitle||(row.sortTitle===best.sortTitle&&row.id<best.id)))){
        best=row;bestNumber=n;
      }
    }
  },yieldRead);
  if(!scan)return null;
  return {page:null,row:best,reason:best?'':'No hay magnitudes comparables en los fragmentos publicados.',scan:{...scan,resolved}};
}
