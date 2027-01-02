import {hasArchivePublicationListeners4113,notifyArchivePublication4113,type ArchivePublicationDelta4113} from './genesis-universal-archive-publication-4113-hf1';
import {archivePickJobArchfast3,archiveOnlyBiologyRevisionArchfast3,ARCHFAST3_BIOLOGY_SORT_FIELDS,archiveRowDeltaArchfast3,archiveBatchWriteSizeArchfast3} from './genesis-universal-archive-archfast3';
import {archivePerformanceModeArchfast3,type ArchivePerformanceModeArchfast3} from '../../runtime/galaxy-catalog-worker-protocol-archfast3';
import { namegen1HistoricalAlias } from '../../../domain/nomenclature/namegen1';
/** 38.bis · Separate, disposable IndexedDB read model: never write into GENESIS CT-0. */
import Dexie, {type Table} from 'dexie';
import {archiveDirtyCategories38BisB6,archiveDirtyJob38BisB6,
  type ArchiveDirtyJob38BisB6} from './genesis-universal-archive-dirty-38-bis-b6';
import {archiveClaimTokenArchfast2,type ArchiveQueueControlArchfast2,type ArchiveWorkTargetArchfast2,type ArchivePageBatchArchfast2} from './genesis-universal-archive-archfast2';
import type {GenesisKnowledgeCommit38BisB6} from '../../../data/local/repository/genesis-knowledge-commits-38-bis-b6';
import {archiveProgressCheckpointId38BisB4, type ArchiveProgressCheckpoint38BisB4,
  type ArchiveProgressSnapshot38BisB4, type ArchiveProgressPhase38BisB4}
  from './genesis-universal-archive-progress-38-bis-b4';
import {archiveSortOption38BisB3,archiveSortValue38BisB3}
  from './genesis-universal-archive-sort-38-bis-b3';
import {
  type UniversalArchiveFilter38Bis, type UniversalArchivePage38Bis,
  type UniversalArchiveRow38Bis, type UniversalArchiveSection38Bis,
  type UniversalArchiveIndexedCategory38Bis,
  universalArchiveFilterKey38Bis, universalArchivePage38Bis, universalArchiveSearchKey38Bis, GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS,
} from './genesis-universal-archive-38-bis.model';

/** Índice derivado, construido solo al solicitar una nueva columna de ordenación. */
interface ArchiveSortRow38BisB3 {
  readonly id:string;
  readonly rowId:string;
  readonly scope:string;
  readonly category:UniversalArchiveIndexedCategory38Bis;
  readonly galaxyIndex:string;
  readonly subtype:string;
  readonly field:string;
  readonly available:0|1;
  readonly value:string|number;
  readonly sortTitle:string;
  readonly historicalTitle?:string;
}
export interface ArchiveSortRevision38BisB3 {
  readonly id:string;
  readonly scope:string;
  readonly category:UniversalArchiveIndexedCategory38Bis;
  readonly galaxyIndex:string;
  readonly field:string;
  readonly sourceRevision:string;
}
/** Only these revisions differ in name presentation, not in scientific fields. */
const NAMEGEN_PREVIOUS_MODELS=[
  ['GENESIS/38.bis/scientific-confirmed/v3-namegen1','17'],
  ['GENESIS/38.bis/scientific-confirmed/v2','16'],
] as const;
export function namegen1PreviousRevisionHF3(current:string,oldScope:string):string|null {
  const model=NAMEGEN_PREVIOUS_MODELS.find(([rev])=>oldScope.startsWith(rev+'|'));
  const parts=current.split('|');
  if(!model || parts.length!==7 || parts[0]!==GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS || parts[1]!=='18')return null;
  return [model[0],model[1],...parts.slice(2)].join('|');
}
const sortRevisionId=(scope:string,category:string,galaxy:string,field:string):string=>
  JSON.stringify([scope,category,galaxy,field]);

export class GenesisUniversalArchiveStore38Bis extends Dexie {
  readonly rows!:Table<UniversalArchiveRow38Bis,string>;
  readonly sections!:Table<UniversalArchiveSection38Bis,readonly [string,string,string]>;
  readonly sortRows!:Table<ArchiveSortRow38BisB3,string>;
  readonly sortRevisions!:Table<ArchiveSortRevision38BisB3,string>;
  readonly progressCheckpoints!:Table<ArchiveProgressCheckpoint38BisB4,string>;
  readonly dirtyJobs!:Table<ArchiveDirtyJob38BisB6,string>;
  readonly queueControlsArchfast2!:Table<ArchiveQueueControlArchfast2,string>;
  readonly pageBatchesArchfast2!:Table<ArchivePageBatchArchfast2,string>;

  /** Permite inyectar IndexedDB en tests sin depender de globales del worker.
   * En producción no se proporciona: se utiliza el IndexedDB real del navegador. */
  constructor(name='genesis-web-archive-38bis',
    dependencies?: Readonly<{indexedDB: IDBFactory; IDBKeyRange: typeof IDBKeyRange}>) {
    super(name,{autoOpen:false,...dependencies});
    this.version(1).stores({
      rows:'id, [scope+category], [scope+category+galaxyIndex], [scope+category+sortTitle], [scope+category+galaxyIndex+sortTitle], [scope+category+subtype+sortTitle], [scope+category+galaxyIndex+subtype+sortTitle]',
      sections:'[scope+category+galaxyIndex], [scope+category], scope',
    });
    this.version(2).stores({
      sortRows:'id, [scope+category+galaxyIndex], [scope+category+galaxyIndex+field], [scope+category+field+available+value+rowId], [scope+category+galaxyIndex+field+available+value+rowId], [scope+category+subtype+field+available+value+rowId], [scope+category+galaxyIndex+subtype+field+available+value+rowId]',
      sortRevisions:'id, [scope+category+galaxyIndex]',
    });
    // Non-destructive migration: the v1/v2 scientific cache is preserved.
    this.version(3).stores({
      progressCheckpoints:'id, scope, [scope+category+galaxyIndex]',
      sortRevisions:'id, scope, [scope+category+galaxyIndex]',
    });
    // B6: only a small durable queue in the disposable Archive DB.
    // Existing catalogue rows, revisions and sort caches are untouched.
    this.version(4).stores({
      dirtyJobs:'id, scope, status, [scope+category+galaxyIndex]',
    });
    // HF1: index only historical aliases in the disposable read model.
    this.version(5).stores({
      rows:'id, [scope+category], [scope+category+galaxyIndex], [scope+category+sortTitle], [scope+category+galaxyIndex+sortTitle], [scope+category+subtype+sortTitle], [scope+category+galaxyIndex+subtype+sortTitle], [scope+category+historicalTitle]',
    });
    // ARCHFAST.2: additive schema only; never change scope or invalidate existing rows.
    this.version(6).stores({
      queueControlsArchfast2:'scope',
      pageBatchesArchfast2:'id, [scope+category+galaxyIndex]',
    });
  }

  /** HF3: recover the durable sort intents as well as previous fragment jobs.
   * Source science is never touched here. The verified indexer tries a cheap
   * nominal migration before falling back to rebuilding a missing fragment. */
  async enqueueNamegen1Migration(now=Date.now(), onlyScope?:string):Promise<number>{
    const revision=GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS;
    if(onlyScope && !onlyScope.startsWith(revision+'|'))return 0;
    const oldRevisions=['GENESIS/38.bis/scientific-confirmed/v2','GENESIS/38.bis/scientific-confirmed/v3-namegen1'];
    const oldScopes=onlyScope ? oldRevisions.map(old=>old+onlyScope.slice(revision.length)) : null;
    const isPrevious=(scope:string)=>oldRevisions.some(old=>scope.startsWith(old+'|'));
    await this.open();
    return this.transaction('rw',this.sections,this.dirtyJobs,this.sortRevisions,this.progressCheckpoints,async()=>{
      const previousSections=oldScopes ? await this.sections.where('scope').anyOf(oldScopes).toArray()
        : (await this.sections.toArray()).filter(s=>isPrevious(s.scope));
      const previousJobs=oldScopes ? await this.dirtyJobs.where('scope').anyOf(oldScopes).toArray()
        : (await this.dirtyJobs.toArray()).filter(s=>isPrevious(s.scope));
      const previousSorts=oldScopes ? await this.sortRevisions.where('scope').anyOf(oldScopes).toArray()
        : (await this.sortRevisions.toArray()).filter(s=>isPrevious(s.scope));
      const previousCheckpoints=oldScopes ? await this.progressCheckpoints.where('scope').anyOf(oldScopes).toArray()
        : (await this.progressCheckpoints.toArray()).filter(s=>isPrevious(s.scope));
      // A partially interrupted legacy cleanup may have removed the sort
      // revision but left its checkpoint. This is a usage intent, NOT proof
      // that the materialized sort is valid.
      const previousIntents=[...previousSorts,...previousCheckpoints.filter(r=>r.field!=='base').map(r=>({
        id:sortRevisionId(r.scope,r.category,r.galaxyIndex,r.field),scope:r.scope,
        category:r.category,galaxyIndex:r.galaxyIndex,field:r.field,sourceRevision:'namegen-hf3-checkpoint',
      }))];
      // Opening the Archive must remain metadata-only; batch lookups/writes
      // rather than one IndexedDB request per historical sort or fragment.
      const destination=(entry:{scope:string;galaxyIndex:string}):string|null=>{
        const parts=entry.scope.split('|');
        if(parts.length!==3 || !oldRevisions.includes(parts[0]!) || !/^[0-9A-F]{4}(?:-[0-9A-F]{4}){7}$/iu.test(parts[1]!) ||
            !/^[123]$/.test(parts[2]!) || !/^(0|[1-9]\d*)$/.test(entry.galaxyIndex))return null;
        return revision+'|'+parts[1]+'|'+parts[2];
      };
      const entries=[...previousSections,...previousJobs,...previousIntents];
      const scopes=[...new Set(entries.map(destination).filter((x):x is string=>x!==null))];
      if(scopes.length===0)return 0;
      const [currentSections,currentJobs,currentSorts]=await Promise.all([
        this.sections.where('scope').anyOf(scopes).toArray(),
        this.dirtyJobs.where('scope').anyOf(scopes).toArray(),
        this.sortRevisions.where('scope').anyOf(scopes).toArray(),
      ]);
      const fragmentId=(scope:string,galaxy:string,category:string)=>JSON.stringify([scope,galaxy,category]);
      const existingSections=new Set(currentSections.map(r=>fragmentId(r.scope,r.galaxyIndex,r.category)));
      const existingJobs=new Set(currentJobs.map(r=>r.id));
      const existingSorts=new Set(currentSorts.map(r=>r.id));
      const restored=new Set<string>(),sorts:ArchiveSortRevision38BisB3[]=[];
      for(const entry of previousIntents){
        const scope=destination(entry);
        if(!scope||entry.field==='name'||archiveSortOption38BisB3(entry.category,entry.field).key!==entry.field)continue;
        const id=sortRevisionId(scope,entry.category,entry.galaxyIndex,entry.field);
        if(existingSorts.has(id))continue;
        existingSorts.add(id);
        sorts.push({...entry,id,scope,sourceRevision:'stale|'+entry.sourceRevision});
        restored.add(fragmentId(scope,entry.galaxyIndex,entry.category));
      }
      if(sorts.length)await this.sortRevisions.bulkPut(sorts);
      const jobs:ArchiveDirtyJob38BisB6[]=[];
      for(const entry of entries){
        const scope=destination(entry);if(!scope)continue;
        const id=fragmentId(scope,entry.galaxyIndex,entry.category);
        if(existingJobs.has(id)||(!restored.has(id)&&existingSections.has(id)))continue;
        const parts=scope.split('|');
        const event:GenesisKnowledgeCommit38BisB6={kind:'SYSTEM',universeSeed:parts[1]!,
          generatorVersionCode:Number(parts[2]),galaxyIndex:entry.galaxyIndex};
        jobs.push(archiveDirtyJob38BisB6(event,scope,entry.category,undefined,now));
        existingJobs.add(id);
      }
      if(jobs.length)await this.dirtyJobs.bulkPut(jobs);
      return jobs.length;
    });
  }

  /** Reuse only a complete confirmed fragment with the EXACT current knowledge
   * and biological fingerprints and a known name-only model revision. Copy its
   * scientific rows and already-materialized sort values atomically, retaining
   * the original scope as a recovery source. Called only after the authoritative
   * indexer has checked current galaxy confirmation and computed the revision. */
  async recoverNamegen1FragmentHF3(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string,revision:string,galaxyTitle:string,
    project:(row:UniversalArchiveRow38Bis)=>UniversalArchiveRow38Bis|null,
    claim?:ArchiveDirtyJob38BisB6):Promise<UniversalArchiveSection38Bis|null>{
    if(!scope.startsWith(GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+'|'))return null;
    await this.open();
    return this.transaction('rw',[this.rows,this.sections,this.sortRows,this.sortRevisions,this.progressCheckpoints,this.dirtyJobs],async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      let current=await this.sections.get([scope,category,galaxyIndex]);
      const currentSelector:[string,string,string]=[scope,category,galaxyIndex];
      const currentIntents=await this.sortRevisions.where('[scope+category+galaxyIndex]').equals(currentSelector).toArray();
      if(current?.sourceRevision===revision && currentIntents.every(r=>r.sourceRevision===revision))return current;
      for(const [oldRevision] of NAMEGEN_PREVIOUS_MODELS){
        const oldScope=oldRevision+scope.slice(GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS.length);
        const old=await this.sections.get([oldScope,category,galaxyIndex]);
        const expected=namegen1PreviousRevisionHF3(revision,oldScope);
        if(!old||!expected||old.sourceRevision!==expected)continue;
        const selector:[string,string,string]=[oldScope,category,galaxyIndex];
        const sourceRows=await this.rows.where('[scope+category+galaxyIndex]').equals(selector).toArray();
        if(sourceRows.length!==old.count)continue; // old cleanup may have been interrupted
        const existing=current?.sourceRevision===revision;
        const freshRows=existing?await this.rows.where('[scope+category+galaxyIndex]').equals(currentSelector).toArray():null;
        if(freshRows && freshRows.length!==old.count)continue;
        const byNewId=new Map(freshRows?.map(r=>[r.id,r])??[]);
        const mapped=new Map<string,UniversalArchiveRow38Bis>();
        let invalid=false;
        for(const row of sourceRows){
          let id:string;
          try{
            const parts:unknown=JSON.parse(row.id);
            if(!Array.isArray(parts)||parts.length!==4||parts[0]!==oldScope||parts[1]!==category||parts[2]!==galaxyIndex||typeof parts[3]!=='string'){invalid=true;break;}
            id=JSON.stringify([scope,category,galaxyIndex,parts[3]]);
          }catch{invalid=true;break;}
          const renamed=existing?byNewId.get(id):project(row);
          if(!renamed){invalid=true;break;}
          // wrapRow uses the original catalogue row id as a deterministic tie breaker.
          const suffix=category==='colonies'||category==='colonized-planets'||category==='colonized-moons'?id:JSON.parse(id)[3] as string;
          mapped.set(row.id,{...renamed,id,scope,sortTitle:universalArchiveSearchKey38Bis(renamed.title)+'\u0000'+suffix});
        }
        if(invalid||new Set([...mapped.values()].map(r=>r.id)).size!==old.count)continue;
        const section:UniversalArchiveSection38Bis=existing?current!:{...old,scope,sourceRevision:revision};
        if(!existing){
          await this.rows.where('[scope+category+galaxyIndex]').equals(currentSelector).delete();
          await this.sortRows.where('[scope+category+galaxyIndex]').equals(currentSelector).delete();
          for(const intent of currentIntents)if(intent.sourceRevision===revision)
            await this.sortRevisions.put({...intent,sourceRevision:'stale|'+intent.sourceRevision});
          const rows=[...mapped.values()];
          for(let offset=0;offset<rows.length;offset+=500)await this.rows.bulkPut(rows.slice(offset,offset+500));
          await this.sections.put(section);
          current=section;
          await this.progressCheckpoints.put({id:archiveProgressCheckpointId38BisB4(scope,category,galaxyIndex,'base'),
            scope,category,galaxyIndex,field:'base',phase:'DONE',updatedAtEpochMs:Date.now()});
        }
        const intents=await this.sortRevisions.where('[scope+category+galaxyIndex]').equals(selector).toArray();
        for(const intent of intents){
          const field=intent.field, option=archiveSortOption38BisB3(category,field);
          if(option.key!==field||option.kind==='name')continue;
          const id=sortRevisionId(scope,category,galaxyIndex,field);
          if((await this.sortRevisions.get(id))?.sourceRevision===revision)continue;
          if(intent.sourceRevision!==old.sourceRevision)continue;
          const oldKeys=await this.sortRows.where('[scope+category+galaxyIndex+field]').equals([...selector,field]).toArray();
          if(oldKeys.length!==old.count||new Set(oldKeys.map(r=>r.rowId)).size!==old.count||oldKeys.some(r=>!mapped.has(r.rowId)))continue;
          const keys:ArchiveSortRow38BisB3[]=oldKeys.map(previous=>{
            const row=mapped.get(previous.rowId)!;
            // Numerical, boolean (including persisted VIDA.9 projection) and
            // non-name values are already certified; only nominal text changes.
            const nominal=option.kind==='text'&&['system','galaxy','planet','species','originPlanet'].includes(field);
            const value=nominal?archiveSortValue38BisB3(field==='galaxy'?{...row,cells:{...row.cells,galaxy:galaxyTitle}}:row,option):previous.available===1?previous.value:null;
            return {id:id+'|'+row.id,rowId:row.id,scope,category,galaxyIndex,subtype:row.subtype,field,
              available:value===null?0:1,value:value??(option.kind==='text'?'':0),sortTitle:row.sortTitle,
              ...(row.historicalTitle?{historicalTitle:row.historicalTitle}:{})};
          });
          await this.sortRows.where('[scope+category+galaxyIndex+field]').equals([...currentSelector,field]).delete();
          for(let offset=0;offset<keys.length;offset+=500)await this.sortRows.bulkPut(keys.slice(offset,offset+500));
          await this.sortRevisions.put({id,scope,category,galaxyIndex,field,sourceRevision:revision});
          await this.progressCheckpoints.put({id:archiveProgressCheckpointId38BisB4(scope,category,galaxyIndex,field),
            scope,category,galaxyIndex,field,phase:'DONE',updatedAtEpochMs:Date.now()});
        }
        // Other historical revision may contain a different valid sort field.
        // Never reconstruct a scientific sort whose complete keys still exist.
        const remaining=await this.sortRevisions.where('[scope+category+galaxyIndex]').equals(currentSelector).toArray();
        if(remaining.every(r=>r.sourceRevision===revision))return section;
      }
      return current?.sourceRevision===revision?current:null;
    });
  }

  /** STARCAT.1 migration: prime only the missing star fragments for already
   * indexed, confirmed galaxies. This is metadata-only (no universe scan),
   * idempotent and preserves the retry state of existing dirty jobs. */
  async enqueueMissingStarsStarcat1(now=Date.now()):Promise<number>{
    await this.open();
    const existing=await this.sections.toArray();
    const galaxySystems=existing.filter(section=>section.category==='systems' &&
      section.scope.startsWith(GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+'|'));
    // STARVIS.2R1: existing STARCAT.1 rows contain false WHITE_DWARF entries
    // for compact-host addresses. Queue ONLY obsolete star fragments, not the
    // remaining 15 categories; no discovery state is modified.
    const stars=new Set(existing.filter(section=>section.category==='stars' &&
      section.sourceRevision.includes('compact-identity-starvis2r1-v2'))
      .map(section=>section.scope+'|'+section.galaxyIndex));
    let added=0;
    await this.transaction('rw',this.dirtyJobs,async()=>{
      for(const section of galaxySystems){
        if(stars.has(section.scope+'|'+section.galaxyIndex))continue;
        const pieces=section.scope.split('|');
        if(pieces.length!==3)continue;
        const version=Number(pieces[2]);
        if(!Number.isInteger(version)||version<1||version>3)continue;
        const id=JSON.stringify([section.scope,section.galaxyIndex,'stars']);
        if(await this.dirtyJobs.get(id))continue;
        const event:GenesisKnowledgeCommit38BisB6={kind:'SYSTEM',universeSeed:pieces[1]!,
          generatorVersionCode:version,galaxyIndex:section.galaxyIndex};
        await this.dirtyJobs.put(archiveDirtyJob38BisB6(event,section.scope,'stars',undefined,now));
        added++;
      }
    });
    return added;
  }

  /** Persisted/coalesced after a knowledge transaction commits. Repeated body
   * discoveries do not create duplicate work for the same galaxy/category. */
  async enqueueKnowledgeChange38BisB6(event:GenesisKnowledgeCommit38BisB6,scope:string,
    now=Date.now()):Promise<number>{
    const categories=archiveDirtyCategories38BisB6(event.kind);
    if(categories.length===0)return 0;
    await this.open();
    await this.transaction('rw',this.dirtyJobs,async()=>{
      for(const category of categories){
        const id=JSON.stringify([scope,event.galaxyIndex,category]);
        const old=await this.dirtyJobs.get(id);
        await this.dirtyJobs.put(archiveDirtyJob38BisB6(event,scope,category,old,now));
      }
    });
    return categories.length;
  }

  /** Persist the entire manual plan in ONE transaction, including all requested
   * sort intents. A reload can never leave only the first galaxy queued. */
  async enqueueManualArchiveArchfast2(scope:string,universeSeed:string,generatorVersionCode:number,
    tasks:readonly ArchiveWorkTargetArchfast2[],sortField?:string,now=Date.now(),fullPlan=false):Promise<number>{
    await this.open();
    return this.transaction('rw',this.dirtyJobs,this.sortRevisions,this.sections,async()=>{
      const existing=await this.dirtyJobs.where('scope').equals(scope).toArray();
      const byId=new Map(existing.map(job=>[job.id,job]));
      const writes:ArchiveDirtyJob38BisB6[]=[];
      const seen=new Set<string>();
      for(let position=0;position<tasks.length;position++){
        const task=tasks[position]!;
        const id=JSON.stringify([scope,task.galaxyIndex,task.category]);
        if(seen.has(id))continue;seen.add(id);
        const old=byId.get(id);
        let newIntent=false;
        if(sortField!==undefined){
          if(sortField==='name'||archiveSortOption38BisB3(task.category,sortField).key!==sortField)continue;
          const sid=sortRevisionId(scope,task.category,task.galaxyIndex,sortField);
          const [source,intent]=await Promise.all([
            this.sections.get([scope,task.category,task.galaxyIndex]),this.sortRevisions.get(sid),
          ]);
          if(source && intent?.sourceRevision===source.sourceRevision)continue;
          if(!intent){
            await this.sortRevisions.put({id:sid,scope,category:task.category,galaxyIndex:task.galaxyIndex,
              field:sortField,sourceRevision:'archfast2-pending'});
            newIntent=true;
          }
        }
        if(old && !newIntent && (old.status!=='ERROR'||sortField!==undefined)){
          // Polling a visible sort must never reset the bounded error retry.
          if(fullPlan&&!old.manualRequested)writes.push({...old,manualRequested:true,priority:position});
          continue;
        }
        const event:GenesisKnowledgeCommit38BisB6={kind:'SYSTEM',universeSeed,generatorVersionCode,
          galaxyIndex:task.galaxyIndex};
        const job=archiveDirtyJob38BisB6(event,scope,task.category,old,now);
        writes.push({...job,verificationOnly:old?old.verificationOnly===true:true,
          priority:sortField!==undefined?-1:position,manualRequested:fullPlan||old?.manualRequested,claimEpoch:old?.claimEpoch});
      }
      if(writes.length)await this.dirtyJobs.bulkPut(writes);
      return writes.length;
    });
  }

  async setArchivePausedArchfast2(scope:string,paused:boolean):Promise<void>{
    await this.open();
    await this.transaction('rw',this.queueControlsArchfast2,async()=>{
      const current=await this.queueControlsArchfast2.get(scope);
      await this.queueControlsArchfast2.put({...current,scope,paused});
    });
  }

  async archiveModeArchfast3(scope:string):Promise<ArchivePerformanceModeArchfast3>{
    await this.open();return archivePerformanceModeArchfast3((await this.queueControlsArchfast2.get(scope))?.modeArchfast3);
  }
  async setArchiveModeArchfast3(scope:string,mode:ArchivePerformanceModeArchfast3):Promise<void>{
    await this.open();
    await this.transaction('rw',this.queueControlsArchfast2,async()=>{
      const current=await this.queueControlsArchfast2.get(scope);
      await this.queueControlsArchfast2.put({scope,paused:current?.paused===true,modeArchfast3:mode});
    });
  }
  async archivePausedArchfast2(scope:string):Promise<boolean>{
    await this.open();
    return (await this.queueControlsArchfast2.get(scope))?.paused===true;
  }

  /** Fencing protects publication even if a browser without Web Locks has
   * suspended a tab beyond its heartbeat lease and another tab reclaimed it. */
  private async assertArchiveClaimArchfast2(claim?:ArchiveDirtyJob38BisB6):Promise<void>{
    if(!claim)return;
    const current=await this.dirtyJobs.get(claim.id);
    if(!current||current.status!=='RUNNING'||current.serial!==claim.serial||
      (current.claimEpoch!==claim.claimEpoch||current.claimToken!==claim.claimToken))
      throw new Error('El trabajo ha sido reemplazado por una revisión o ejecución posterior.');
  }
  async saveArchiveBatchArchfast2(batch:ArchivePageBatchArchfast2,claim?:ArchiveDirtyJob38BisB6):Promise<void>{
    await this.open();
    await this.transaction('rw',this.pageBatchesArchfast2,this.dirtyJobs,async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      await this.pageBatchesArchfast2.put(batch);
    });
  }
  async archiveBatchesArchfast2(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string):Promise<ArchivePageBatchArchfast2[]>{
    await this.open();return this.pageBatchesArchfast2.where('[scope+category+galaxyIndex]')
      .equals([scope,category,galaxyIndex]).toArray();
  }
  async clearArchiveBatchesArchfast2(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string,claim?:ArchiveDirtyJob38BisB6):Promise<void>{
    await this.open();
    await this.transaction('rw',this.pageBatchesArchfast2,this.dirtyJobs,async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      await this.pageBatchesArchfast2.where('[scope+category+galaxyIndex]')
        .equals([scope,category,galaxyIndex]).delete();
    });
  }

  /** Claim in a transaction. Paused scopes never acquire a new job. */
  async claimKnowledgeChange38BisB6(now=Date.now(),preferred?:{scope:string;galaxyIndex:string}):Promise<ArchiveDirtyJob38BisB6|null>{
    await this.open();
    return this.transaction('rw',this.dirtyJobs,this.queueControlsArchfast2,async()=>{
      // Also serialize fallback workers on browsers without Web Locks.
      if(await this.dirtyJobs.where('status').equals('RUNNING').count())return null;
      const paused=new Set((await this.queueControlsArchfast2.toArray()).filter(c=>c.paused).map(c=>c.scope));
      const jobs=await this.dirtyJobs.where('status').equals('PENDING').toArray();
      const job=archivePickJobArchfast3(jobs,paused,preferred);
      if(!job)return null;
      const claimed:ArchiveDirtyJob38BisB6={...job,status:'RUNNING',
        startedAtEpochMs:now,updatedAtEpochMs:now,claimEpoch:(job.claimEpoch??0)+1,claimToken:archiveClaimTokenArchfast2(),phase:'FRAGMENT',
        currentField:undefined,completedSorts:0,totalSorts:0,
        completedPages:0,totalPages:0,ratePagesPerSecondArchfast3:undefined,pageSampleAtArchfast3:undefined};
      await this.dirtyJobs.put(claimed);
      return claimed;
    });
  }

  /** ARCHFAST.1: status-only updates, serial-checked. A new knowledge commit
   * wins over a stale worker; progress never creates scientific discoveries. */
  async setKnowledgeChangeProgressArchfast1(claimed:ArchiveDirtyJob38BisB6,
    phase:'FRAGMENT'|'SORTS',currentField:string|undefined,
    completedSorts:number,totalSorts:number,
    completedPages?:number,totalPages?:number):Promise<void>{
    await this.open();
    await this.transaction('rw',this.dirtyJobs,async()=>{
      const current=await this.dirtyJobs.get(claimed.id);
      if(!current||current.serial!==claimed.serial||(current.claimEpoch!==claimed.claimEpoch||current.claimToken!==claimed.claimToken)||current.status!=='RUNNING')return;
      const now=Date.now();
      const elapsed=current.pageSampleAtArchfast3===undefined?0:(now-current.pageSampleAtArchfast3)/1000;
      const delta=completedPages===undefined?0:completedPages-(current.completedPages??0);
      // The first sample may be restored progress; never count it as work done in this claim.
      const rate=elapsed>0&&delta>0?delta/elapsed:current.ratePagesPerSecondArchfast3;
      await this.dirtyJobs.put({...current,phase,currentField,completedSorts,totalSorts,
        completedPages:completedPages??current.completedPages,
        totalPages:totalPages??current.totalPages,ratePagesPerSecondArchfast3:rate,
        pageSampleAtArchfast3:completedPages===undefined?current.pageSampleAtArchfast3:now,
        updatedAtEpochMs:now});
    });
  }

  /** On restart only stale jobs may be recovered: an active tab might own the
   * others. Never delete a committed section due to an abandoned queue job. */
  async recoverKnowledgeChanges38BisB6(now=Date.now(),leaseMs=120_000):Promise<number>{
    await this.open();
    const interrupted=await this.dirtyJobs.where('status').equals('RUNNING')
      .filter(job=>leaseMs===0||job.startedAtEpochMs===null||now-(job.updatedAtEpochMs??job.startedAtEpochMs)>=leaseMs)
      .modify({status:'PENDING',startedAtEpochMs:null,updatedAtEpochMs:now});
    // Bounded automatic retry for transient source/index errors. Permanent
    // errors remain visible and never cause an unbounded CPU retry loop.
    const retried=await this.dirtyJobs.where('status').equals('ERROR')
      .filter(job=>job.attempts<3 && now-job.updatedAtEpochMs>=30_000*Math.pow(2,Math.max(0,job.attempts-1)))
      .modify({status:'PENDING',startedAtEpochMs:null,updatedAtEpochMs:now});
    return interrupted+retried;
  }

  /** A new notification may arrive during indexing. Then its serial changes
   * and completion must leave a pending job instead of dropping the event. */
  async finishKnowledgeChange38BisB6(claimed:ArchiveDirtyJob38BisB6,
    error?:string,now=Date.now()):Promise<void>{
    await this.open();
    await this.transaction('rw',this.dirtyJobs,async()=>{
      const current=await this.dirtyJobs.get(claimed.id);
      if(!current||(current.claimEpoch!==claimed.claimEpoch||current.claimToken!==claimed.claimToken)||current.status!=='RUNNING')return;
      if(current.serial!==claimed.serial){
        await this.dirtyJobs.put({...current,status:'PENDING',startedAtEpochMs:null,updatedAtEpochMs:now});
        return;
      }
      if(!error){await this.dirtyJobs.delete(claimed.id);return;}
      await this.dirtyJobs.put({...current,status:'ERROR',attempts:current.attempts+1,
        startedAtEpochMs:null,error:error.slice(0,220),updatedAtEpochMs:now});
    });
  }

  async heartbeatArchiveJobArchfast2(claimed:ArchiveDirtyJob38BisB6,now=Date.now()):Promise<void>{
    await this.open();
    await this.transaction('rw',this.dirtyJobs,async()=>{
      const current=await this.dirtyJobs.get(claimed.id);
      if(current?.status==='RUNNING'&&current.claimEpoch===claimed.claimEpoch&&current.claimToken===claimed.claimToken)
        await this.dirtyJobs.put({...current,updatedAtEpochMs:now});
    });
  }
  async deferArchiveJobArchfast2(claimed:ArchiveDirtyJob38BisB6):Promise<void>{
    await this.open();
    await this.transaction('rw',this.dirtyJobs,async()=>{
      const current=await this.dirtyJobs.get(claimed.id);
      if(current?.status==='RUNNING'&&current.claimEpoch===claimed.claimEpoch&&current.claimToken===claimed.claimToken)
        await this.dirtyJobs.put({...current,status:'PENDING',startedAtEpochMs:null,updatedAtEpochMs:Date.now()});
    });
  }

  async pendingKnowledgeChangeCount38BisB6():Promise<number>{
    await this.open();return this.dirtyJobs.where('status').equals('PENDING').count();
  }

  /** Existing sections/sort revisions are authoritative completed checkpoints.
   * In-progress metadata is only a hint; never treat it as a published index. */
  /** T3b: coherent metadata snapshot for a fast Archive opening. Sections,
   * secondary revisions, checkpoints and pending jobs share one read-only
   * IndexedDB transaction. An update cannot complete between reading a stale
   * section and reading an already-cleared queue. No scientific rows are read. */
  async openingSnapshot38BisT3b(scope:string):Promise<Readonly<{
    progress:ArchiveProgressSnapshot38BisB4;
    jobs:readonly ArchiveDirtyJob38BisB6[];
    paused:boolean;
    modeArchfast3?:ArchivePerformanceModeArchfast3;
  }>>{
    await this.open();
    return this.transaction('r',[this.sections,this.sortRevisions,this.progressCheckpoints,this.dirtyJobs,this.queueControlsArchfast2],
      async()=>{
        const [sections,sortRevisions,checkpoints,jobs,control]=await Promise.all([
          this.sections.where('scope').equals(scope).toArray(),
          this.sortRevisions.where('scope').equals(scope).toArray(),
          this.progressCheckpoints.where('scope').equals(scope).toArray(),
          this.dirtyJobs.where('scope').equals(scope).toArray(),
          this.queueControlsArchfast2.get(scope),
        ]);
        return {progress:{sections,sortRevisions,checkpoints},jobs,paused:control?.paused===true,modeArchfast3:archivePerformanceModeArchfast3(control?.modeArchfast3)};
      });
  }

  async progressFor(scope:string):Promise<ArchiveProgressSnapshot38BisB4> {
    await this.open();
    const [sections,sortRevisions,checkpoints]=await Promise.all([
      this.sections.where('scope').equals(scope).toArray(),
      this.sortRevisions.where('scope').equals(scope).toArray(),
      this.progressCheckpoints.where('scope').equals(scope).toArray(),
    ]);
    return {sections,sortRevisions,checkpoints};
  }

  async checkpoint(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string,field:string,phase:ArchiveProgressPhase38BisB4,claim?:ArchiveDirtyJob38BisB6):Promise<void> {
    await this.open();
    await this.transaction('rw',this.progressCheckpoints,this.dirtyJobs,async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      await this.progressCheckpoints.put({id:archiveProgressCheckpointId38BisB4(scope,category,galaxyIndex,field),
        scope,category,galaxyIndex,field,phase,updatedAtEpochMs:Date.now()});
    });
  }

  async sectionsFor(scope:string):Promise<readonly UniversalArchiveSection38Bis[]> {
    await this.open();
    return this.sections.where('scope').equals(scope).toArray();
  }

  /** Remove derived rows for galaxies that are no longer in observed knowledge.
   * Do not trust an old cache after a discovery reset or universe restore. */
  async pruneUnknownGalaxies(scope:string,known:ReadonlySet<string>):Promise<void> {
    await this.open();
    const sections=await this.sections.where('scope').equals(scope).toArray();
    const stale=sections.filter(section=>!known.has(section.galaxyIndex));
    if(stale.length===0)return;
    await this.transaction('rw',this.rows,this.sections,this.sortRows,this.sortRevisions,this.progressCheckpoints,async()=>{
      for(const section of stale){
        await this.sortRows.where('[scope+category+galaxyIndex]')
          .equals([scope,section.category,section.galaxyIndex]).delete();
        const revisions=await this.sortRevisions.where('[scope+category+galaxyIndex]')
          .equals([scope,section.category,section.galaxyIndex]).toArray();
        if(revisions.length)await this.sortRevisions.bulkDelete(revisions.map(r=>r.id));
        await this.rows.where('[scope+category+galaxyIndex]')
          .equals([scope,section.category,section.galaxyIndex]).delete();
        await this.sections.delete([scope,section.category,section.galaxyIndex]);
        await this.progressCheckpoints.where('[scope+category+galaxyIndex]')
          .equals([scope,section.category,section.galaxyIndex]).delete();
      }
    });
  }

  /** 38.bis-b7: remove a former confirmed galaxy after restore/downgrade.
   * Only the disposable archive cache is touched; CT-0 discoveries stay intact. */
  async removeGalaxyFragment38BisB7(scope:string,galaxyIndex:string,claim?:ArchiveDirtyJob38BisB6):Promise<void> {
    await this.open();
    await this.transaction('rw',[this.rows,this.sections,this.sortRows,this.sortRevisions,
      this.progressCheckpoints,this.pageBatchesArchfast2,this.dirtyJobs],async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      const categories=(await this.sections.where('scope').equals(scope).toArray())
        .filter(section=>section.galaxyIndex===galaxyIndex).map(section=>section.category);
      // Staging/sort intents may exist before the first published fragment.
      const matches=(row:{scope:string;galaxyIndex:string})=>row.scope===scope&&row.galaxyIndex===galaxyIndex;
      for(const category of categories){
        const selector:[string,string,string]=[scope,category,galaxyIndex];
        await this.rows.where('[scope+category+galaxyIndex]').equals(selector).delete();
        await this.sortRows.where('[scope+category+galaxyIndex]').equals(selector).delete();
        await this.sections.delete(selector);
      }
      await this.sortRevisions.where('scope').equals(scope).filter(matches).delete();
      await this.progressCheckpoints.where('scope').equals(scope).filter(matches).delete();
      await this.pageBatchesArchfast2.filter(matches).delete();
    });
  }

  /** 38.bis-b7a — v2 is isolated from v1 by its scope, so deleting a large
   * v1 cache is never a prerequisite for rendering the Archive. Each tick
   * removes at most 250 entries from ONE derived table and yields to the UI.
   * Never touch GenesisIndexedDb or the exploration/source repositories. */
  private readonly deferredCleanup38BisB7a=new Set<string>();
  private readonly legacyRevision38BisB7='GENESIS/38.bis/observed-index/v1';
  private readonly confirmedRevision38BisB7='GENESIS/38.bis/scientific-confirmed/v2';
  private legacyScope38BisB7(currentScope:string):string|null {
    // NAMEGEN HF3: v2/v3 confirmed scopes are recovery sources, NOT garbage.
    if(currentScope.startsWith(GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS+'|'))
      return this.legacyRevision38BisB7+currentScope.slice(GENESIS_UNIVERSAL_ARCHIVE_REVISION_38BIS.length);
    if(!currentScope.startsWith(this.confirmedRevision38BisB7+'|'))return null;
    return this.legacyRevision38BisB7+currentScope.slice(this.confirmedRevision38BisB7.length);
  }

  /** A single small unit of legacy GC; true means more cleanup may remain. */
  async discardLegacyScopeSlice38BisB7a(currentScope:string,limit=250):Promise<boolean>{
    const legacyScope=this.legacyScope38BisB7(currentScope);
    if(!legacyScope)return false;
    await this.open();
    const section=await this.sections.where('scope').equals(legacyScope).first();
    if(section){
      const selector:[string,string,string]=[legacyScope,section.category,section.galaxyIndex];
      if(await this.sortRows.where('[scope+category+galaxyIndex]').equals(selector).limit(limit).delete())return true;
      if(await this.sortRevisions.where('[scope+category+galaxyIndex]').equals(selector).limit(limit).delete())return true;
      if(await this.rows.where('[scope+category+galaxyIndex]').equals(selector).limit(limit).delete())return true;
      if(await this.progressCheckpoints.where('[scope+category+galaxyIndex]').equals(selector).limit(limit).delete())return true;
      await this.sections.delete(selector);
      return true;
    }
    // Incomplete jobs/checkpoints may exist without a published section.
    if(await this.dirtyJobs.where('scope').equals(legacyScope).limit(limit).delete())return true;
    if(await this.progressCheckpoints.where('scope').equals(legacyScope).limit(limit).delete())return true;
    if(await this.sortRevisions.where('scope').equals(legacyScope).limit(limit).delete())return true;
    return false;
  }

  /** Explicit maintenance API, retained for tests and administrative repair.
   * It does not execute one enormous Dexie transaction. */
  async discardLegacyScope38BisB7(currentScope:string):Promise<void>{
    while(await this.discardLegacyScopeSlice38BisB7a(currentScope)) {
      await new Promise<void>(resolve=>setTimeout(resolve,0));
    }
  }

  /** Fire-and-forget maintenance AFTER the view has reached ready.
   * No IndexedDB operation is started from this synchronous method. */
  scheduleLegacyCleanup38BisB7a(currentScope:string):void {
    if(!this.legacyScope38BisB7(currentScope) || this.deferredCleanup38BisB7a.has(currentScope))return;
    this.deferredCleanup38BisB7a.add(currentScope);
    const step=async():Promise<void>=>{
      try{
        const more=await this.discardLegacyScopeSlice38BisB7a(currentScope);
        if(more){setTimeout(()=>{void step();},40);return;}
      }catch(error){
        console.warn('GENESIS 38.bis-b7a: limpieza diferida del índice antiguo',error);
      }
      this.deferredCleanup38BisB7a.delete(currentScope);
    };
    setTimeout(()=>{void step();},1500);
  }

  /** VIDA.9 changes never alter the base rows of planet/moon catalogues. The
   * complete physical projection is already guarded by the other revision fields. */
  async advanceBiologyRevisionArchfast3(scope:string,category:UniversalArchiveIndexedCategory38Bis,galaxyIndex:string,
    revision:string,claim?:ArchiveDirtyJob38BisB6):Promise<UniversalArchiveSection38Bis|null>{
    await this.open();
    return this.transaction('rw',[this.rows,this.sections,this.sortRows,this.sortRevisions,this.progressCheckpoints,this.pageBatchesArchfast2,this.dirtyJobs],async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      const selector:[string,string,string]=[scope,category,galaxyIndex];
      const previous=await this.sections.get(selector);
      if(!previous||!previous.knowledgeComplete||!archiveOnlyBiologyRevisionArchfast3(category,previous.sourceRevision,revision))return null;
      if(await this.rows.where('[scope+category+galaxyIndex]').equals(selector).count()!==previous.count)return null;
      const intents=await this.sortRevisions.where('[scope+category+galaxyIndex]').equals(selector).toArray();
      const updated:ArchiveSortRevision38BisB3[]=[];
      for(const intent of intents){
        const sort=this.sortRows.where('[scope+category+galaxyIndex+field]').equals([...selector,intent.field]);
        if(intent.sourceRevision===previous.sourceRevision&&!ARCHFAST3_BIOLOGY_SORT_FIELDS.has(intent.field)&&await sort.count()===previous.count){
          updated.push({...intent,sourceRevision:revision});
        }else{
          // Do not expose old biological or incomplete sort keys under a new revision.
          await sort.delete();
        }
      }
      if(updated.length)await this.sortRevisions.bulkPut(updated);
      const section={...previous,sourceRevision:revision,indexedAtEpochMs:Date.now()};
      await this.sections.put(section);
      await this.pageBatchesArchfast2.where('[scope+category+galaxyIndex]').equals(selector).delete();
      await this.progressCheckpoints.put({id:archiveProgressCheckpointId38BisB4(scope,category,galaxyIndex,'base'),scope,category,galaxyIndex,
        field:'base',phase:'DONE',updatedAtEpochMs:Date.now()});
      return section;
    });
  }

  /** Atomic publish: a crash never exposes a half-built galactic fragment. */
  async publish(section:UniversalArchiveSection38Bis,rows:readonly UniversalArchiveRow38Bis[],
    claim?:ArchiveDirtyJob38BisB6):Promise<void> {
    if(rows.length!==section.count || rows.some(row=>row.scope!==section.scope ||
      row.category!==section.category || row.galaxyIndex!==section.galaxyIndex) ||
      new Set(rows.map(row=>row.id)).size!==rows.length) {
      throw new Error('38.bis: fragmento de índice incoherente; no publicar');
    }
    await this.open();
    const notice:{value?:ArchivePublicationDelta4113}={};
    await this.transaction('rw',[this.rows,this.sections,this.sortRows,this.sortRevisions,this.progressCheckpoints,this.pageBatchesArchfast2,this.dirtyJobs],async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      // Toda reconstrucción de un fragmento invalida sus claves derivadas.
      await this.sortRows.where('[scope+category+galaxyIndex]')
        .equals([section.scope,section.category,section.galaxyIndex]).delete();
      // T3: retain revision headers as durable usage intents. If a manual
      // rebuild reuses the same scientific revision, mark it stale explicitly.
      const intents=await this.sortRevisions.where('[scope+category+galaxyIndex]')
        .equals([section.scope,section.category,section.galaxyIndex]).toArray();
      for(const intent of intents){
        if(intent.sourceRevision===section.sourceRevision)
          await this.sortRevisions.put({...intent,sourceRevision:'stale|'+intent.sourceRevision});
      }
      const selector:[string,string,string]=[section.scope,section.category,section.galaxyIndex];
      const previous=claim?await this.sections.get(selector):undefined;
      if(previous){
        const existing=await this.rows.where('[scope+category+galaxyIndex]').equals(selector).toArray();
        const delta=archiveRowDeltaArchfast3(existing,rows);
        // Reuse the already computed delta; keep large publications off the
        // notification path. Recovery only reads the affected fragment.
        if(hasArchivePublicationListeners4113()&&delta.removed.length+delta.changed.length<=2048){
          const ids=new Set([...delta.removed,...delta.changed.map(row=>row.id)]);
          notice.value={previous,section,before:existing.filter(row=>ids.has(row.id)),after:delta.changed};
        }
        const size=archiveBatchWriteSizeArchfast3(Math.max(delta.removed.length,delta.changed.length));
        for(let i=0;i<delta.removed.length;i+=size)await this.rows.bulkDelete(delta.removed.slice(i,i+size));
        for(let i=0;i<delta.changed.length;i+=size)await this.rows.bulkPut(delta.changed.slice(i,i+size));
      }else{
        await this.rows.where('[scope+category+galaxyIndex]').equals(selector).delete();
        const size=archiveBatchWriteSizeArchfast3(rows.length);
        for(let i=0;i<rows.length;i+=size)await this.rows.bulkPut(rows.slice(i,i+size));
      }
      await this.sections.put(section);
      await this.pageBatchesArchfast2.where('[scope+category+galaxyIndex]')
        .equals([section.scope,section.category,section.galaxyIndex]).delete();
      // Same atomic transaction as the published base fragment.
      await this.progressCheckpoints.where('[scope+category+galaxyIndex]')
        .equals([section.scope,section.category,section.galaxyIndex]).delete();
      await this.progressCheckpoints.put({
        id:archiveProgressCheckpointId38BisB4(section.scope,section.category,section.galaxyIndex,'base'),
        scope:section.scope,category:section.category,galaxyIndex:section.galaxyIndex,field:'base',
        phase:'DONE',updatedAtEpochMs:Date.now(),
      });
    });
    if(notice.value)notifyArchivePublication4113(notice.value);
  }

  /** Durable sort intents: a previously used field stays discoverable even
   * when its fragment was atomically replaced. New galaxies inherit only
   * category fields actually used somewhere in this universe. */
  async usedSortFields38BisT3(scope:string,category:UniversalArchiveIndexedCategory38Bis):Promise<readonly string[]> {
    await this.open();
    const revisions=await this.sortRevisions.where('scope').equals(scope)
      .filter(row=>row.category===category).toArray();
    return [...new Set(revisions.map(r=>r.field))]
      .filter(field=>archiveSortOption38BisB3(category,field).key===field && field!=='name');
  }

  /** ARCHFAST.1: decide which previously requested sort columns genuinely need
   * regeneration, without reading the potentially huge scientific row table. */
  async outdatedSortFieldsArchfast1(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string,fields:readonly string[]):Promise<readonly string[]> {
    await this.open();
    const section=await this.sections.get([scope,category,galaxyIndex]);
    if(!section)throw new Error('ARCHFAST.1: catálogo científico todavía no publicado');
    const valid=fields.filter(field=>field!=='name'&&
      archiveSortOption38BisB3(category,field).key===field);
    const revisions=await this.sortRevisions.bulkGet(valid.map(field=>
      sortRevisionId(scope,category,galaxyIndex,field)));
    return valid.filter((field,i)=>revisions[i]?.sourceRevision!==section.sourceRevision);
  }

  /** The shared data buffer is ephemeral, local to one updated fragment; it
   * never becomes part of a second cache or leaks across universes/galaxies. */
  async sortSourceRowsArchfast1(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string):Promise<readonly UniversalArchiveRow38Bis[]> {
    await this.open();
    return this.rows.where('[scope+category+galaxyIndex]')
      .equals([scope,category,galaxyIndex]).toArray();
  }

  /** A small scoped queue lookup; it does not examine scientific records. */
  async knowledgeJobsFor38BisT3(scope:string):Promise<readonly ArchiveDirtyJob38BisB6[]> {
    await this.open();return this.dirtyJobs.where('scope').equals(scope).toArray();
  }

  /** Construye únicamente la columna solicitada, reutilizando las filas observadas.
   * No toca datos científicos ni requiere releer los catálogos galácticos. */
  async ensureSortField(scope:string,category:UniversalArchiveIndexedCategory38Bis,
    galaxyIndex:string,field:string,
    project?:(rows:readonly UniversalArchiveRow38Bis[])=>Promise<readonly UniversalArchiveRow38Bis[]>,
    sharedRows?:readonly UniversalArchiveRow38Bis[],claim?:ArchiveDirtyJob38BisB6):Promise<void> {
    const option=archiveSortOption38BisB3(category,field);
    if(option.kind==='name')return;
    await this.open();
    const source=await this.sections.get([scope,category,galaxyIndex]);
    if(!source)throw new Error('38.bis-b3: falta el fragmento de conocimiento verificado');
    const id=sortRevisionId(scope,category,galaxyIndex,option.key);
    if((await this.sortRevisions.get(id))?.sourceRevision===source.sourceRevision)return;
    await this.checkpoint(scope,category,galaxyIndex,option.key,'RUNNING',claim);
    try {
    const rows=sharedRows??await this.rows.where('[scope+category+galaxyIndex]')
      .equals([scope,category,galaxyIndex]).toArray();
    if(rows.length!==source.count || rows.some(row=>row.scope!==scope ||
      row.category!==category || row.galaxyIndex!==galaxyIndex))
      throw new Error('38.bis-b3: fragmento de ordenación incompleto');
    // Biology / galaxy projection stays outside the generic disposable store.
    // Values come only from the confirmed VIDA.9 view, never Ground Truth.
    const projected=project?await project(rows):rows;
    if(projected.length!==rows.length)throw new Error('38.bis-T3: proyección de ordenación incompleta');
    const prepared:ArchiveSortRow38BisB3[]=projected.map(row=>{
      const v=archiveSortValue38BisB3(row,option);
      const available=v===null?0:1;
      return Object.freeze({id:sortRevisionId(scope,category,galaxyIndex,option.key)+'|'+row.id,
        rowId:row.id,scope,category,galaxyIndex,subtype:row.subtype,field:option.key,
        available,value:v??(option.kind==='text'?'':0),sortTitle:row.sortTitle,
        ...(row.historicalTitle?{historicalTitle:row.historicalTitle}:{})});
    });
    await this.transaction('rw',[this.sortRows,this.sortRevisions,this.sections,this.progressCheckpoints,this.dirtyJobs],async()=>{
      await this.assertArchiveClaimArchfast2(claim);
      const current=await this.sections.get([scope,category,galaxyIndex]);
      if(current?.sourceRevision!==source.sourceRevision)
        throw new Error('38.bis-b3: conocimiento actualizado durante la ordenación');
      await this.sortRows.where('[scope+category+galaxyIndex+field]')
        .equals([scope,category,galaxyIndex,option.key]).delete();
      const batchSize=archiveBatchWriteSizeArchfast3(prepared.length);
      for(let start=0;start<prepared.length;start+=batchSize){
        await this.sortRows.bulkPut(prepared.slice(start,start+batchSize));
      }
      await this.sortRevisions.put({id,scope,category,galaxyIndex,field:option.key,sourceRevision:source.sourceRevision});
      await this.progressCheckpoints.put({id:archiveProgressCheckpointId38BisB4(scope,category,galaxyIndex,option.key),
        scope,category,galaxyIndex,field:option.key,phase:'DONE',updatedAtEpochMs:Date.now()});
    });
    } catch(error) {
      try {await this.checkpoint(scope,category,galaxyIndex,option.key,'ERROR',claim);}
      catch { /* Conservar el fallo original de indexación. */ }
      throw error;
    }
  }

  /** Ordenación global REAL antes de paginar. Los valores ausentes siempre al final.
   * El índice compuesto evita cargar todos los objetos en el componente Angular. */
  private async sortedPage(filter:UniversalArchiveFilter38Bis,allowed?:ReadonlySet<string>):Promise<UniversalArchivePage38Bis>{
    const field=filter.sortKey??'name';
    const option=archiveSortOption38BisB3(filter.category,field);
    const {scope,category,galaxyIndex,subtype}=filter;
    const index=galaxyIndex!==null&&subtype!==null
      ?'[scope+category+galaxyIndex+subtype+field+available+value+rowId]'
      :galaxyIndex!==null?'[scope+category+galaxyIndex+field+available+value+rowId]'
      :subtype!==null?'[scope+category+subtype+field+available+value+rowId]'
      :'[scope+category+field+available+value+rowId]';
    const head=[scope,category,...(galaxyIndex===null?[]:[galaxyIndex]),
      ...(subtype===null?[]:[subtype]),option.key];
    const searchPrefix=universalArchiveFilterKey38Bis(filter.search);
    const numericRange=option.kind==='number' &&
      (filter.minimum!==null && filter.minimum!==undefined ||
        filter.maximum!==null && filter.maximum!==undefined);
    const select=(available:0|1)=>{
      const prefix=[...head,available];
      let cursor=this.sortRows.where(index).between(prefix,[...prefix,[]],false,true);
      if(allowed || searchPrefix || numericRange)cursor=cursor.filter(row=>
        (!allowed || allowed.has(row.galaxyIndex)) &&
        (!searchPrefix || namegen1ArchiveTitleMatches(row.sortTitle,searchPrefix,row.historicalTitle)) &&
        (!numericRange || available===1 && typeof row.value==='number' &&
          (filter.minimum===null||filter.minimum===undefined||row.value>=filter.minimum) &&
          (filter.maximum===null||filter.maximum===undefined||row.value<=filter.maximum)));
      return filter.descending?cursor.reverse():cursor;
    };
    const known=select(1);
    const unknown=numericRange?null:select(0);
    const knownCount=await known.count(),missingCount=unknown?await unknown.count():0;
    const total=knownCount+missingCount;
    const page=universalArchivePage38Bis(filter.page,total,filter.pageSize);
    const offset=(page-1)*filter.pageSize;
    const fromKnown=offset<knownCount?await known.offset(offset).limit(filter.pageSize).toArray():[];
    const remaining=filter.pageSize-fromKnown.length;
    const fromUnknown=remaining>0 && unknown
      ?await unknown.offset(Math.max(0,offset-knownCount)).limit(remaining).toArray():[];
    const keys=[...fromKnown,...fromUnknown].map(row=>row.rowId);
    const retrieved=await this.rows.bulkGet(keys);
    if(retrieved.some(value=>value===undefined))throw new Error('38.bis-b3: índice de ordenación desactualizado');
    return Object.freeze({items:retrieved.filter((row):row is UniversalArchiveRow38Bis=>row!==undefined),
      total,page,pageSize:filter.pageSize,totalPages:Math.max(1,Math.ceil(total/filter.pageSize))});
  }

  async page(filter:UniversalArchiveFilter38Bis):Promise<UniversalArchivePage38Bis> {
    await this.open();
    if(filter.publishedGalaxiesArchfast4===undefined)
      return this.transaction('r',this.rows,this.sortRows,()=>this.pageInTransactionArchfast2(filter));
    // Metadata and the selected page must see the SAME committed revision.
    // Staging batches and queue completion are never prerequisites for reading.
    return this.transaction('r',[this.rows,this.sortRows,this.sections,this.sortRevisions],async()=>{
      const {scope,category,galaxyIndex}=filter;
      const requested=new Set(filter.publishedGalaxiesArchfast4!.filter(g=>galaxyIndex===null||g===galaxyIndex));
      const all=await this.sections.where('[scope+category]').equals([scope,category]).toArray();
      const sections=all.filter(s=>requested.has(s.galaxyIndex));
      const field=archiveSortOption38BisB3(category,filter.sortKey??'name').key;
      const revisions=field==='name'?[]:await this.sortRevisions.bulkGet(sections.map(s=>
        sortRevisionId(scope,category,s.galaxyIndex,field)));
      const sorted=field==='name'?sections:sections.filter((s,i)=>revisions[i]?.sourceRevision===s.sourceRevision);
      // A new/temporarily unavailable sort may fall back to the published
      // alphabetical list, but NEVER ignore an active numeric range.
      const fallbackToName=field!=='name'&&sorted.length===0&&sections.length>0&&
        filter.minimum==null&&filter.maximum==null;
      const eligible=fallbackToName?sections:sorted;
      const coverage={requested:requested.size,published:sections.length,sorted:sorted.length,fallbackToName};
      if(!eligible.length)return {items:[],total:0,page:1,pageSize:filter.pageSize,totalPages:1,publishedCoverageArchfast4:coverage};
      // Fast path: no per-row predicates for the usual fully published scope.
      const relevant=all.filter(s=>galaxyIndex===null||s.galaxyIndex===galaxyIndex);
      const allowed=eligible.length===relevant.length?undefined:new Set(eligible.map(s=>s.galaxyIndex));
      const result=await this.pageInTransactionArchfast2(fallbackToName?{...filter,sortKey:'name'}:filter,allowed);
      return {...result,publishedCoverageArchfast4:coverage};
    });
  }
  private async pageInTransactionArchfast2(filter:UniversalArchiveFilter38Bis,allowed?:ReadonlySet<string>):Promise<UniversalArchivePage38Bis> {
    if(filter.sortKey && filter.sortKey!=='name' &&
      archiveSortOption38BisB3(filter.category,filter.sortKey).kind!=='name')
      return this.sortedPage(filter,allowed);
    const {scope,category,galaxyIndex,subtype}=filter;
    const prefix=universalArchiveFilterKey38Bis(filter.search);
    const indexedPrefix=namegen1ArchiveIndexPrefix(prefix);
    const low=[scope,category,...(galaxyIndex===null?[]:[galaxyIndex]),
      ...(subtype===null?[]:[subtype]),indexedPrefix];
    const high=[...low.slice(0,-1),indexedPrefix+'\uffff'];
    const index=galaxyIndex!==null&&subtype!==null?'[scope+category+galaxyIndex+subtype+sortTitle]':
      galaxyIndex!==null?'[scope+category+galaxyIndex+sortTitle]':
      subtype!==null?'[scope+category+subtype+sortTitle]':'[scope+category+sortTitle]';
    const indexedRange=this.rows.where(index).between(low,high,true,true);
    const range=allowed?indexedRange.filter(row=>allowed.has(row.galaxyIndex)):indexedRange;
    if(prefix){
      // Historic titles can have a completely different prefix. Use the two
      // indexes, deduplicate by canonical row ID, then order before pagination.
      // No regeneration of objects, no scan of unrelated categories.
      const [current,historical]=await Promise.all([
        range.filter(row=>namegen1ArchiveTitleMatches(row.sortTitle,prefix,row.historicalTitle)).toArray(),
        this.rows.where('[scope+category+historicalTitle]')
          .between([scope,category,prefix],[scope,category,prefix+'\uffff'],true,true)
          .filter(row=>(!allowed||allowed.has(row.galaxyIndex))&&(galaxyIndex===null||row.galaxyIndex===galaxyIndex)&&(subtype===null||row.subtype===subtype)).toArray(),
      ]);
      const rows=[...new Map([...current,...historical].map(row=>[row.id,row] as const)).values()];
      rows.sort((a,b)=>{const order=a.sortTitle<b.sortTitle?-1:a.sortTitle>b.sortTitle?1:a.id<b.id?-1:a.id>b.id?1:0;return filter.descending?-order:order;});
      const total=rows.length,page=universalArchivePage38Bis(filter.page,total,filter.pageSize);
      return Object.freeze({items:rows.slice((page-1)*filter.pageSize,page*filter.pageSize),total,page,pageSize:filter.pageSize,
        totalPages:Math.max(1,Math.ceil(total/filter.pageSize))});
    }
    const total=await range.count();
    const page=universalArchivePage38Bis(filter.page,total,filter.pageSize);
    const ordered=filter.descending?range.reverse():range;
    const items=await ordered.offset((page-1)*filter.pageSize).limit(filter.pageSize).toArray();
    return Object.freeze({items,total,page,pageSize:filter.pageSize,
      totalPages:Math.max(1,Math.ceil(total/filter.pageSize))});
  }
}

/** Search alias is never an ID. A historic body designation such as “Gliaroria b”
 * is looked up through the indexed stem, then checked against the exact alias. */
export function namegen1ArchiveIndexPrefix(prefix:string):string{
  const match=/^([a-z]+)\s/u.exec(prefix);
  return match?.[1]??prefix;
}
export function namegen1ArchiveTitleMatches(sortTitle:string,prefix:string,historicalTitle?:string):boolean{
  return sortTitle.startsWith(prefix)||historicalTitle?.startsWith(prefix)===true||namegen1HistoricalAlias(sortTitle).startsWith(prefix);
}
