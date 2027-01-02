import {DestroyRef,Injectable,inject,signal,effect,NgZone} from '@angular/core';
import {DiscoveryState} from '../../domain/discovery/discovery-state';
import type {UniverseGenerationKey} from '../../domain/generation/universe-generation-key';
import {GalaxyScientificProfileEngine} from '../../simulation/exploration/galaxy-scientific-profile-engine';
import {subscribeGenesisKnowledgeCommits38BisB6} from '../../data/local/repository/genesis-knowledge-commits-38-bis-b6';
import {GENESIS_LOCAL_REPOSITORIES} from '../runtime/genesis-local-repositories';
import {UniverseSeedFacade} from '../universe/universe-seed.facade';
import {scientificRouteUniverseRef} from '../scientific/scientific-route-identity';
import {isBulkGalaxyConfirmationActive} from '../codes/bulk-galaxy-confirmation-session';
import {GenesisUniversalArchiveIndex38Bis,archive38BisScope,type KnownArchiveGalaxy38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.index';
import {subscribeArchivePublication4113,type ArchivePublicationDelta4113} from '../genesis-archive/38-bis/genesis-universal-archive-publication-4113-hf1';
import type {UniversalArchiveSection38Bis,UniversalArchiveRow38Bis} from '../genesis-archive/38-bis/genesis-universal-archive-38-bis.model';
import {archiveOnlyBiologyRevisionArchfast3} from '../genesis-archive/38-bis/genesis-universal-archive-archfast3';
import {MILESTONE_REVISION,MILESTONE_SOURCES,DEFINITION_BY_ID,accumulator,canApplyDelta,biologyRevisionChanged,resetBiology,collectBiology,collectGalaxy,collectRow,finishFragment,fragmentId,milestoneSignature,type MilestoneAccumulator} from './scientific-milestones-4113-hf1.model';
import {ScientificMilestonesStore,initialCheckpoint,type MilestoneCheckpoint,type StoredMilestone} from './scientific-milestones-4113-hf1.store';
import {MilestoneExtraReader,publishedMilestoneChunk,sameMilestonePublication,MILESTONE_BATCH} from './scientific-milestones-4113-hf1.reader';

export interface MilestoneProgress {readonly completed:number;readonly published:number;readonly expected:number;readonly examined:number;readonly total:number;readonly partial:number;readonly failed:number;readonly pending:number;readonly current:string;}
const EMPTY_PROGRESS:MilestoneProgress={completed:0,published:0,expected:0,examined:0,total:0,partial:0,failed:0,pending:0,current:''};
const LOCK='genesis-scientific-records-4113';
const delay=(ms:number)=>new Promise<void>(resolve=>setTimeout(resolve,ms));
const galaxySignature=(g:KnownArchiveGalaxy38Bis)=>JSON.stringify([MILESTONE_REVISION,g.stateCode,g.title]);
const sources=new Set(MILESTONE_SOURCES);

@Injectable({providedIn:'root'})
export class ScientificMilestonesService {
  private readonly repositories=inject(GENESIS_LOCAL_REPOSITORIES);
  private readonly seed=inject(UniverseSeedFacade);
  private readonly archive=inject(GenesisUniversalArchiveIndex38Bis);
  private readonly zone=inject(NgZone);
  private readonly db=new ScientificMilestonesStore();
  private readonly extra=new MilestoneExtraReader();
  readonly records=signal<readonly StoredMilestone[]>([]);
  readonly galaxies=signal<readonly KnownArchiveGalaxy38Bis[]>([]);
  readonly universeRef=signal('');
  readonly hasUniverse=signal(false);
  readonly progress=signal<MilestoneProgress>(EMPTY_PROGRESS);
  readonly paused=signal(false);
  readonly busy=signal(false);
  readonly error=signal('');
  private active=false;private working=false;private generation=0;private scope='';
  private timer:ReturnType<typeof setTimeout>|null=null;private due=0;
  private unsubscribeCommit:(()=>void)|null=null;private unsubscribePublish:(()=>void)|null=null;
  private galaxyCheckedAt=0;
  private readonly deltas=new Map<string,ArchivePublicationDelta4113>();
  private readonly restored=new Set<string>();
  constructor(){
    inject(DestroyRef).onDestroy(()=>{this.stop();this.db.close();});
    effect(()=>{this.seed.activeGenerationKey();this.generation++;this.galaxyCheckedAt=0;this.schedule(0);});
  }
  start():void{
    if(this.active)return;this.active=true;
    this.unsubscribeCommit=subscribeGenesisKnowledgeCommits38BisB6(event=>{
      if(event.kind==='GALAXY'||event.kind==='RESTORE')this.galaxyCheckedAt=0;
      if(event.kind==='RESTORE'&&(!this.scope||this.scope.endsWith('|'+event.universeSeed+'|'+event.generatorVersionCode))){
        // Do not display winners of an affected galaxy until the authoritative
        // published fragments have been checked again. No mutation to Archive.
        this.restored.add(JSON.stringify([event.universeSeed,event.generatorVersionCode,event.galaxyIndex]));
        this.records.update(rows=>rows.filter(r=>r.galaxyIndex!==event.galaxyIndex));
        this.generation++;
      }
      this.schedule(1500);
    });
    this.unsubscribePublish=subscribeArchivePublication4113(delta=>{
      if(this.scope&&delta.section.scope!==this.scope)return;
      const id=fragmentId(delta.section.scope,delta.section.category,delta.section.galaxyIndex);
      // Coalesce consecutive additions while a fragment is being processed.
      const prior=this.deltas.get(id);
      if(prior&&milestoneSignature(prior.section)===milestoneSignature(delta.previous)&&prior.before.length===0&&delta.before.length===0&&prior.after.length+delta.after.length<=2048){
        this.deltas.set(id,{previous:prior.previous,section:delta.section,before:[],after:[...prior.after,...delta.after]});
      }else this.deltas.set(id,delta);
      if(this.deltas.size>16)this.deltas.delete(this.deltas.keys().next().value!);
      this.schedule(250);
    });
    this.schedule(1800);
  }
  stop():void{
    this.active=false;this.generation++;this.unsubscribeCommit?.();this.unsubscribeCommit=null;this.unsubscribePublish?.();this.unsubscribePublish=null;
    if(this.timer!==null)clearTimeout(this.timer);this.timer=null;this.due=0;this.extra.stop();this.deltas.clear();
  }
  refresh():void{this.start();this.galaxyCheckedAt=0;this.schedule(0);}
  setPaused(value:boolean):void{this.paused.set(value);if(!value)this.refresh();}
  private schedule(ms:number):void{
    if(!this.active)return;const due=Date.now()+ms;if(this.timer!==null&&this.due<=due)return;
    if(this.timer!==null)clearTimeout(this.timer);this.due=due;
    this.zone.runOutsideAngular(()=>{this.timer=setTimeout(()=>{this.timer=null;this.due=0;void this.tick();},ms);});
  }
  private async tick():Promise<void>{
    if(!this.active)return;if(this.working){this.schedule(1000);return;}
    this.working=true;let worked=false;const generation=this.generation;
    const current=()=>this.active&&generation===this.generation;
    try{
      const keys=await this.repositories.universeRepository.getAll();if(!current())return;
      const key=this.seed.resolvePersistedUniverse(keys);
      if(!key){this.scope='';this.hasUniverse.set(false);this.records.set([]);this.galaxies.set([]);this.progress.set(EMPTY_PROGRESS);return;}
      const scope=archive38BisScope(key);
      if(scope!==this.scope){this.scope=scope;this.records.set([]);this.galaxies.set([]);this.progress.set(EMPTY_PROGRESS);this.galaxyCheckedAt=0;this.extra.stop();this.deltas.clear();}
      this.hasUniverse.set(true);this.universeRef.set(scientificRouteUniverseRef(key.universeSeed.serialize(),key.generatorVersionCode));
      if(Date.now()-this.galaxyCheckedAt>20_000){const galaxies=await this.archive.knownGalaxies(key);if(!current())return;
        this.galaxies.set(galaxies);this.galaxyCheckedAt=Date.now();}
      const galaxies=this.galaxies(),allowed=new Set(galaxies.map(g=>g.index));
      const [sections,jobs]=await Promise.all([this.archive.store.sectionsFor(scope),this.archive.store.knowledgeJobsFor38BisT3(scope)]);if(!current())return;
      const published=sections.filter(s=>s.scope===scope&&allowed.has(s.galaxyIndex)&&sources.has(s.category));
      const valid=new Map(published.map(s=>[fragmentId(scope,s.category,s.galaxyIndex),milestoneSignature(s)]));
      for(const galaxy of galaxies)valid.set(fragmentId(scope,'galaxies',galaxy.index),galaxySignature(galaxy));
      const relevantJobs=jobs.filter(j=>allowed.has(j.galaxyIndex)&&sources.has(j.category));
      const dirty=new Set(relevantJobs.filter(j=>!j.verificationOnly&&j.phase!=='SORTS').map(j=>fragmentId(scope,j.category,j.galaxyIndex)));
      // A restore can remove discoveries even when an old publication is still
      // present. Do not recover it until the existing Archive job has finished.
      const restoring=new Set(galaxies.filter(g=>this.restored.has(JSON.stringify([key.universeSeed.serialize(),key.generatorVersionCode,g.index]))).map(g=>g.index));
      for(const g of restoring){for(const s of published)if(s.galaxyIndex===g&&dirty.has(fragmentId(scope,s.category,g)))valid.delete(fragmentId(scope,s.category,g));}
      const run=async(exclusive:boolean)=>{
        let saved=await this.db.list(scope);if(!current())return;
        const deleted=saved.filter(c=>!allowed.has(c.galaxyIndex)||(!valid.has(c.id)&&!published.some(s=>fragmentId(scope,s.category,s.galaxyIndex)===c.id)));
        if(deleted.length&&exclusive){await this.db.remove(scope,deleted.map(c=>c.id));saved=saved.filter(c=>!deleted.includes(c));}
        const map=new Map(saved.map(c=>[c.id,c]));
        const show=async(keepPendingAdditions=false)=>{if(!current())return;
          const displayValid=new Map(valid);
          if(keepPendingAdditions)for(const c of saved){const delta=this.deltas.get(c.id);
            if(c.complete&&delta&&displayValid.get(c.id)===milestoneSignature(delta.section)&&c.signature===milestoneSignature(delta.previous)&&!biologyRevisionChanged(delta.section.category,delta.previous.sourceRevision,delta.section.sourceRevision)&&canApplyDelta({winners:c.winners,resolved:c.resolved,accepted:c.accepted,aggregates:{}},delta))displayValid.set(c.id,c.signature);}
          const rows=exclusive?await this.db.publishRecords(scope,displayValid):await this.db.readRecords(scope);
          if(current())this.records.set(rows.filter(r=>{
            if(!allowed.has(r.galaxyIndex)||restoring.has(r.galaxyIndex))return false;
            if(exclusive)return true;
            const def=DEFINITION_BY_ID.get(r.definitionId);if(!def)return false;
            const id=fragmentId(scope,def.source,r.galaxyIndex),checkpoint=map.get(id);
            return !!checkpoint?.complete&&checkpoint.signature===displayValid.get(id)&&checkpoint.winners[r.definitionId]?.ownerId===r.ownerId&&checkpoint.winners[r.definitionId]?.value===r.value;
          }));};
        const report=(active?:MilestoneCheckpoint)=>{
          const checkpoints=saved.map(c=>active?.id===c.id?active:c);if(active&&!checkpoints.some(c=>c.id===active.id))checkpoints.push(active);
          const matched=checkpoints.filter(c=>valid.get(c.id)===c.signature);
          const complete=matched.filter(c=>c.complete);
          if(current())this.progress.set({completed:complete.length,published:valid.size,expected:galaxies.length*MILESTONE_SOURCES.length,
            examined:matched.reduce((n,c)=>n+c.examined,0),total:published.reduce((n,s)=>n+s.count,0)+galaxies.length,
            partial:complete.filter(c=>!c.knowledgeComplete).length,failed:matched.reduce((n,c)=>n+c.failed,0),pending:relevantJobs.length,
            current:active?`${galaxies.find(g=>g.index===active.galaxyIndex)?.title??''} · ${active.examined.toLocaleString('es-ES')} / ${active.count.toLocaleString('es-ES')}`:''});
        };
        await show(true);report();
        if(!exclusive||!current()||this.paused()||isBulkGalaxyConfirmationActive())return;
        const missingGalaxy=galaxies.find(g=>{const id=fragmentId(scope,'galaxies',g.index);return map.get(id)?.signature!==valid.get(id)||!map.get(id)?.complete;});
        if(missingGalaxy){
          const g=missingGalaxy,id=fragmentId(scope,'galaxies',g.index),signature=valid.get(id)!;
          const profile=GalaxyScientificProfileEngine.build(key,BigInt(g.index),DiscoveryState.fromCode(g.stateCode));
          const p=profile.physicalProperties,acc=accumulator();
          if(p)collectGalaxy(acc,g.index,g.title,{diameter:p.diameterLightYears,mass:p.totalMassSolarMasses,age:p.ageBillionYears,
            stars:Number(p.stellarPopulation),metallicity:p.metallicitySolarRatio,formation:p.starFormationRateSolarMassesPerYear,smbh:profile.nucleus?.supermassiveBlackHoleMassSolarMasses},p.stellarPopulation);
          const next={...initialCheckpoint(scope,'galaxies',g.index,signature,1,true),examined:1,accepted:1,complete:true,winners:acc.winners,resolved:acc.resolved};
          if(current()&&await this.db.save(next,{},map.get(id))){worked=true;report(next);await show();}return;
        }
        // Prefer a small new publication before continuing a long initial pass.
        const todo=published.filter(s=>{const id=fragmentId(scope,s.category,s.galaxyIndex),c=map.get(id);return valid.has(id)&&(!c?.complete||c.signature!==valid.get(id));});
        todo.sort((a,b)=>{const aid=fragmentId(scope,a.category,a.galaxyIndex),bid=fragmentId(scope,b.category,b.galaxyIndex);
          return Number(this.deltas.has(bid))-Number(this.deltas.has(aid))||Number(!!map.get(bid)&&map.get(bid)?.signature===valid.get(bid))-Number(!!map.get(aid)&&map.get(aid)?.signature===valid.get(aid))||a.count-b.count;});
        const section=todo[0];if(!section){for(const g of restoring)if(!relevantJobs.some(j=>j.galaxyIndex===g))this.restored.delete(JSON.stringify([key.universeSeed.serialize(),key.generatorVersionCode,g]));return;}
        this.busy.set(true);worked=true;
        const id=fragmentId(scope,section.category,section.galaxyIndex),g=galaxies.find(g=>g.index===section.galaxyIndex)!;
        await this.process(key,section,g.title,map.get(id),current,report);
        await show();
      };
      if(typeof navigator!=='undefined'&&navigator.locks){let acquired=false;await navigator.locks.request(LOCK,{ifAvailable:true},async lock=>{if(lock){acquired=true;await run(true);}});if(!acquired)await run(false);}
      else await run(true);
      if(current())this.error.set('');
    }catch(error){if(current()){this.error.set(error instanceof Error&&error.message==='Publicación científica modificada'?'El conocimiento cambió durante el cálculo; se retomará el fragmento.':'No se pudo completar una lectura de hitos científicos. Se conserva el progreso persistido y se volverá a intentar.');worked=false;}}
    finally{this.working=false;this.busy.set(false);this.schedule(worked?80:5000);}
  }
  private async process(key:UniverseGenerationKey,section:UniversalArchiveSection38Bis,title:string,previous:MilestoneCheckpoint|undefined,current:()=>boolean,report:(c:MilestoneCheckpoint)=>void):Promise<void>{
    const signature=milestoneSignature(section),id=fragmentId(section.scope,section.category,section.galaxyIndex);
    const delta=this.deltas.get(id);this.deltas.delete(id);
    let checkpoint=previous?.signature===signature?previous:initialCheckpoint(section.scope,section.category,section.galaxyIndex,signature,section.count,section.knowledgeComplete);
    let expected=previous;
    const restore=async(c:MilestoneCheckpoint):Promise<MilestoneAccumulator>=>({winners:{...c.winners},resolved:{...c.resolved},accepted:c.accepted,aggregates:(await this.db.aggregates.get(c.id))?.values??{}});
    let acc=previous?.signature===signature?await restore(checkpoint):accumulator();
    const read=async(rows:readonly UniversalArchiveRow38Bis[],biologyOnly=false)=>{
      const extras=await this.extra.read(key,rows,biologyOnly),map=new Map(extras.map(x=>[x.id,x]));
      for(const row of rows){const values=map.get(row.id)?.values??{};if(biologyOnly)collectBiology(acc,row,values);else collectRow(acc,row,values);}
      return extras.filter(x=>x.failed).length;
    };
    const persist=async(next:MilestoneCheckpoint)=>{
      if(!current())return false;
      if(!await sameMilestonePublication(this.archive.store,section))throw Error('Publicación científica modificada');
      const saved=await this.db.save(next,acc.aggregates,expected);if(saved){checkpoint=next;expected=next;report(next);}return saved;
    };
    const beginBiology=async(failed:number)=>{resetBiology(acc,section.category);return persist({...checkpoint,phase:'biology',cursor:null,examined:0,accepted:acc.accepted,failed,complete:false,winners:acc.winners,resolved:acc.resolved});};
    if(previous?.complete&&delta&&milestoneSignature(delta.previous)===previous.signature&&milestoneSignature(delta.section)===signature&&
      section.count===previous.count+delta.after.length&&canApplyDelta({winners:previous.winners,resolved:previous.resolved,accepted:previous.accepted,aggregates:{}},delta)){
      acc=await restore(previous);let failed=previous.failed;
      for(let offset=0;offset<delta.after.length;offset+=MILESTONE_BATCH){if(!current()||this.paused()||isBulkGalaxyConfirmationActive())return;
        failed+=await read(delta.after.slice(offset,offset+MILESTONE_BATCH));await delay(20);}
      finishFragment(acc,section,title);
      if(biologyRevisionChanged(section.category,delta.previous.sourceRevision,section.sourceRevision)){
        // New physical candidates are already compared. Reconcile only the
        // biological registry, which may have added records on older bodies.
        if(!await beginBiology(failed))return;
      }else{await persist({...checkpoint,examined:section.count,accepted:acc.accepted,failed,complete:true,winners:acc.winners,resolved:acc.resolved});return;}
    }else if(previous?.complete&&previous.signature!==signature&&previous.count===section.count&&previous.knowledgeComplete===section.knowledgeComplete){
      const oldRevision=(JSON.parse(previous.signature) as unknown[])[1];
      if(typeof oldRevision==='string'&&archiveOnlyBiologyRevisionArchfast3(section.category,oldRevision,section.sourceRevision)){
        acc=await restore(previous);if(!await beginBiology(previous.failed))return;
      }
    }
    // Recover only the affected fragment if the event was missed (reload,
    // replacement, deleted winner, large publication, or header-only revision).
    while(current()&&!this.paused()&&!isBulkGalaxyConfirmationActive()){
      const rows=checkpoint.examined<section.count?await publishedMilestoneChunk(this.archive.store,section,checkpoint.cursor):[];
      if(!current())return;
      if(checkpoint.examined<section.count&&!rows.length||checkpoint.examined+rows.length>section.count)throw Error('Publicación científica modificada');
      const failed=checkpoint.failed+await read(rows,checkpoint.phase==='biology'),examined=checkpoint.examined+rows.length,complete=examined===section.count;
      if(complete)finishFragment(acc,section,title);
      if(!await persist({...checkpoint,examined,accepted:acc.accepted,failed,cursor:rows.at(-1)?.sortTitle??checkpoint.cursor,complete,winners:acc.winners,resolved:acc.resolved}))return;
      if(complete)return;
      await delay(25);
      // Yield after a small number of chunks. The durable cursor permits
      // fair scheduling of newly published fragments and other tabs.
      if(examined% (MILESTONE_BATCH*8)===0)return;
    }
  }
}
