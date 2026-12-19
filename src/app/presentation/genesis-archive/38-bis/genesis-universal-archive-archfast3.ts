import type {UniversalArchiveIndexedCategory38Bis,UniversalArchiveRow38Bis} from './genesis-universal-archive-38-bis.model';
import type {ArchiveDirtyJob38BisB6} from './genesis-universal-archive-dirty-38-bis-b6';
export const ARCHFAST3_BIOLOGY_SORT_FIELDS=new Set(['life','colonies','civilization']);
/** Same version, science, knowledge and projection contract; only VIDA.9 digest/count changed. */
export function archiveOnlyBiologyRevisionArchfast3(category:UniversalArchiveIndexedCategory38Bis,old:string,next:string):boolean{
  if(category!=='planets'&&category!=='moons')return false;
  const a=old.split('|'),b=next.split('|');
  return a.length===7&&b.length===7&&a[0]===b[0]&&a[1]===b[1]&&a[2]===b[2]&&a[5]===b[5]&&a[6]===b[6]&&old!==next;
}
/** Retain persisted jobs, merely choose a neighboring manual job for the hot galaxy. Urgent sorts always win. */
export function archivePickJobArchfast3(jobs:readonly ArchiveDirtyJob38BisB6[],paused:ReadonlySet<string>,preferred?:{scope:string;galaxyIndex:string}):ArchiveDirtyJob38BisB6|undefined{
  const available=jobs.filter(j=>!paused.has(j.scope)).sort((a,b)=>(a.priority??0)-(b.priority??0)||a.updatedAtEpochMs-b.updatedAtEpochMs);
  const first=available[0];
  if(!first||!preferred||!first.manualRequested||(first.priority??0)<0)return first;
  return available.find(j=>j.manualRequested&&(j.priority??0)>=0&&j.scope===preferred.scope&&j.galaxyIndex===preferred.galaxyIndex)??first;
}
export function archiveRowDeltaArchfast3(previous:readonly UniversalArchiveRow38Bis[],next:readonly UniversalArchiveRow38Bis[]):{removed:string[];changed:UniversalArchiveRow38Bis[]} {
  const old=new Map(previous.map(row=>[row.id,row]));const changed:UniversalArchiveRow38Bis[]=[];
  for(const row of next){const prior=old.get(row.id);if(!prior||JSON.stringify(prior)!==JSON.stringify(row))changed.push(row);old.delete(row.id);}
  return {removed:[...old.keys()],changed};
}
export function archiveBatchWriteSizeArchfast3(count:number):number{return count<2000?500:count<20_000?1000:2000;}
export function archiveRateLabelArchfast3(job:ArchiveDirtyJob38BisB6|undefined):string{
  if(!job||job.phase!=='FRAGMENT'||!(job.ratePagesPerSecondArchfast3!>0)||!(job.totalPages!>0))return '';
  const rate=job.ratePagesPerSecondArchfast3!,remaining=Math.max(0,job.totalPages!-(job.completedPages??0))/rate;
  const items=Math.round(rate*100);const duration=remaining<60?`${Math.ceil(remaining)} s`:remaining<3600?`${Math.ceil(remaining/60)} min`:`${(remaining/3600).toFixed(1).replace('.',',')} h`;
  return `Ritmo aproximado: ${items.toLocaleString('es-ES')} objetos/s · fragmento actual: ${duration} restantes`;
}
