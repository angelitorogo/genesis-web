/** ARCHFAST.3-HF1: read-only progress over the existing atomic metadata snapshot. */
import type {UniversalArchiveIndexedCategory38Bis} from './genesis-universal-archive-38-bis.model';
import type {ArchiveProgressSnapshot38BisB4} from './genesis-universal-archive-progress-38-bis-b4';
import {archiveSortOption38BisB3} from './genesis-universal-archive-sort-38-bis-b3';

interface ProgressJobArchfast3HF1 {
  readonly category:UniversalArchiveIndexedCategory38Bis;
  readonly galaxyIndex:string;
  readonly verificationOnly?:boolean;
  readonly phase?:'FRAGMENT'|'SORTS';
  readonly status:'PENDING'|'RUNNING'|'ERROR';
}

export interface ArchiveGlobalProgressArchfast3HF1 {
  readonly completed:number;
  readonly total:number;
  readonly percent:number;
  readonly label:string;
}

/** A unit is one confirmed galaxy/category fragment or one registered sort intent.
 * Name sorting belongs to the base fragment. Queued fragments inherit previously
 * used fields in the category, exactly as ensureUsedSortsArchfast1 does.
 * A queued fragment counts as unfinished until its durable job disappears, even
 * when an older published section remains visible. Dirty science invalidates the
 * displayed sort credit until the job has published/verified its new base.
 * No partial pages or runtime-only counters are counted as committed work.
 */
export function archiveGlobalProgressArchfast3HF1(
  galaxies:readonly {readonly index:string}[],
  categories:readonly UniversalArchiveIndexedCategory38Bis[],
  snapshot:Pick<ArchiveProgressSnapshot38BisB4,'sections'|'sortRevisions'>,
  jobs:readonly ProgressJobArchfast3HF1[],
):ArchiveGlobalProgressArchfast3HF1 {
  const key=(category:string,galaxy:string)=>JSON.stringify([category,galaxy]);
  const expected=new Set(categories.flatMap(category=>galaxies.map(g=>key(category,g.index))));
  const sections=new Map(snapshot.sections.filter(s=>expected.has(key(s.category,s.galaxyIndex)))
    .map(s=>[key(s.category,s.galaxyIndex),s]));
  const pending=new Map(jobs.filter(j=>expected.has(key(j.category,j.galaxyIndex)))
    .map(j=>[key(j.category,j.galaxyIndex),j]));
  let completed=0;
  for(const id of expected)if(sections.has(id)&&!pending.has(id))completed++;
  const sortKey=(category:string,galaxy:string,field:string)=>JSON.stringify([category,galaxy,field]);
  const revisions=snapshot.sortRevisions.filter(s=>s.field!=='name'&&
    expected.has(key(s.category,s.galaxyIndex))&&archiveSortOption38BisB3(s.category,s.field).key===s.field);
  const sorts=new Map(revisions.map(s=>[sortKey(s.category,s.galaxyIndex,s.field),s]));
  const usedFields=new Map<UniversalArchiveIndexedCategory38Bis,Set<string>>();
  for(const sort of revisions){
    let fields=usedFields.get(sort.category);
    if(!fields){fields=new Set();usedFields.set(sort.category,fields);}
    fields.add(sort.field);
  }
  // Include not-yet-materialized sort intents of queued fragments so the total
  // does not grow merely because the worker starts writing their revisions.
  const sortUnits=new Set(sorts.keys());
  for(const job of pending.values())for(const field of usedFields.get(job.category)??[])
    sortUnits.add(sortKey(job.category,job.galaxyIndex,field));
  for(const sort of sorts.values()){
    const id=key(sort.category,sort.galaxyIndex),section=sections.get(id),job=pending.get(id);
    const baseUnverified=job&&!job.verificationOnly&&job.phase!=='SORTS';
    if(section&&!baseUnverified&&sort.sourceRevision===section.sourceRevision)completed++;
  }
  const total=expected.size+sortUnits.size;
  // Truncate instead of rounding up to 100 while a single unit is outstanding.
  const percent=total?Math.floor(completed*1000/total)/10:0;
  const label=percent.toLocaleString('es-ES',{maximumFractionDigits:1})+' %';
  return {completed,total,percent,label};
}
