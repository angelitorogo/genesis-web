import {archiveGlobalProgressArchfast3HF1} from './genesis-universal-archive-global-progress-archfast3-hf1';
import {archivePerformanceModeArchfast3,type ArchivePerformanceModeArchfast3} from '../../runtime/galaxy-catalog-worker-protocol-archfast3';
import {archiveRateLabelArchfast3} from './genesis-universal-archive-archfast3';
/** 38.bis · Fast global archive: compact dashboard + lazy indexed lists. */
import {computed,DestroyRef,inject,Injectable,signal} from '@angular/core';
import type {UniverseGenerationKey} from '../../../domain/generation/universe-generation-key';
import {GENESIS_LOCAL_REPOSITORIES} from '../../runtime/genesis-local-repositories';
import {UniverseSeedFacade} from '../../universe/universe-seed.facade';
import {isScientificRouteUniverseRef,scientificRouteUniverseRef} from '../../scientific/scientific-route-identity';
import {GenesisUniversalArchiveIndex38Bis,type KnownArchiveGalaxy38Bis,archive38BisScope} from './genesis-universal-archive-38-bis.index';
import {archiveSortOption38BisB3,archiveSortOptions38BisB3,archiveRangeBoundary38BisB3}
  from './genesis-universal-archive-sort-38-bis-b3';
import {archiveProgressOverview38BisB4,archiveProgressDetails38BisB4,
  EMPTY_ARCHIVE_PROGRESS_38BIS_B4, type ArchiveProgressActive38BisB4,
  type ArchiveProgressSnapshot38BisB4}
  from './genesis-universal-archive-progress-38-bis-b4';
import {combineArchiveColonies38Bis,diagnoseArchiveCivilizationCoverage38Bis} from './genesis-universal-archive-38-bis-colonization-stats';
import {subscribeArchiveQueueArchfast2,wakeArchiveQueueArchfast2,type ArchiveWorkTargetArchfast2} from './genesis-universal-archive-archfast2';
import {archiveIndexPlan38BisT2,archiveIndexTaskKey38BisT2} from './genesis-universal-archive-index-plan-38bis-t2';
import {archiveVisibleFragmentChanged38BisT3b} from './genesis-universal-archive-t3b-update-policy';
import type {ArchiveDirtyJob38BisB6} from './genesis-universal-archive-dirty-38-bis-b6';
import {subscribeGenesisKnowledgeCommits38BisB6} from '../../../data/local/repository/genesis-knowledge-commits-38-bis-b6';
import {type UniversalArchivePage38Bis,type UniversalArchiveCategory38Bis,
  type UniversalArchiveIndexedCategory38Bis,type UniversalArchiveSection38Bis,
  type UniversalArchivePageSize38Bis,universalArchiveCategory38Bis,
  UNIVERSAL_ARCHIVE_CATEGORIES_38BIS} from './genesis-universal-archive-38-bis.model';

export interface ArchiveUniverseOption38Bis {readonly ref:string;readonly label:string}
export type UniversalArchiveState38Bis='loading'|'empty'|'ready'|'error';
export interface UniversalArchiveParameters38Bis {
  readonly category:string|null; readonly universeRef:string|null;
  readonly galaxyIndex:string|null; readonly subtype:string|null;
  readonly search:string|null;readonly direction:string|null;
  readonly page:string|null;readonly size:string|null;
  readonly sort?:string|null;readonly min?:string|null;readonly max?:string|null;
}

export interface ArchiveCategoryCount38Bis {readonly count:number|null;readonly indexed:number;
  readonly totalGalaxies:number;readonly knowledgeComplete:boolean}

@Injectable({providedIn:'root'})
export class GenesisUniversalArchiveFacade38Bis {
  private readonly repositories=inject(GENESIS_LOCAL_REPOSITORIES);
  private readonly destroyRef=inject(DestroyRef);
  private readonly seed=inject(UniverseSeedFacade);
  private readonly index=inject(GenesisUniversalArchiveIndex38Bis);
  private readonly stateSignal=signal<UniversalArchiveState38Bis>('loading');
  private readonly errorSignal=signal('');
  private readonly optionsSignal=signal<readonly ArchiveUniverseOption38Bis[]>([]);
  private readonly galaxiesSignal=signal<readonly KnownArchiveGalaxy38Bis[]>([]);
  private readonly sectionsSignal=signal<readonly UniversalArchiveSection38Bis[]>([]);
  private readonly categorySignal=signal<UniversalArchiveCategory38Bis|null>(null);
  private readonly scopeSignal=signal('');
  private readonly selectedRefSignal=signal('');
  private readonly pageSignal=signal<UniversalArchivePage38Bis|null>(null);
  private readonly busySignal=signal(false);
  private readonly pausedSignalArchfast2=signal(false);
  private readonly modeSignalArchfast3=signal<ArchivePerformanceModeArchfast3>('balanced');
  readonly modeArchfast3=this.modeSignalArchfast3.asReadonly();
  readonly rateLabelArchfast3=computed(()=>archiveRateLabelArchfast3(this.updateJobsSignalArchfast1().find(j=>j.status==='RUNNING')));
  private readonly submittingSignalArchfast2=signal(false);
  readonly submittingArchfast2=this.submittingSignalArchfast2.asReadonly();
  readonly pausedArchfast2=this.pausedSignalArchfast2.asReadonly();
  // Freshness of published fragments, independent of their availability to read.
  private readonly verifiedSectionsSignal=signal<ReadonlySet<string>>(new Set<string>());
  private readonly verifiedStatisticsSignal=signal<ReadonlySet<string>>(new Set<string>());
  private readonly progressSignal=signal('');
  private readonly progressSnapshotSignal=signal<ArchiveProgressSnapshot38BisB4>(EMPTY_ARCHIVE_PROGRESS_38BIS_B4);
  private readonly dirtyJobCountSignal38BisT3=signal(0);
  private readonly updateJobsSignalArchfast1=signal<readonly ArchiveDirtyJob38BisB6[]>([]);
  /** Comprobaciones completadas en esta apertura; no deben confundirse con índices persistidos. */
  private readonly checkedCatalogSignal=signal<ReadonlySet<string>>(new Set<string>());
  private readonly activeProgressSignal=signal<ArchiveProgressActive38BisB4|null>(null);
  private readonly selectedGalaxySignal=signal<string|null>(null);
  private readonly selectedSubtypeSignal=signal<string|null>(null);
  private readonly selectedSearchSignal=signal('');
  private readonly selectedDirectionSignal=signal<'asc'|'desc'>('asc');
  private readonly selectedSortSignal=signal('name');
  private readonly selectedMinimumSignal=signal<number|null>(null);
  private readonly selectedMaximumSignal=signal<number|null>(null);
  private readonly selectedPageSignal=signal(1);
  private readonly selectedSizeSignal=signal<UniversalArchivePageSize38Bis>(25);
  private generationKey:UniverseGenerationKey|null=null;
  private loadSequence=0;
  private viewAttachedArchfast2=false;
  private pageRequestSequence=0;
  private pendingRefreshTimer38BisT3:ReturnType<typeof setTimeout>|null=null;

  constructor(){
    // ARCHFAST.1: a new commit arriving WHILE the Archive is open must become
    // visible even if it was completely idle when the page was first loaded.
    const stop=subscribeGenesisKnowledgeCommits38BisB6(event=>{
      const key=this.generationKey;
      if(!key||this.stateSignal()!=='ready'||
        key.universeSeed.serialize()!==event.universeSeed||
        key.generatorVersionCode!==event.generatorVersionCode)return;
      const scope=this.scopeSignal();
      if(scope)this.schedulePendingRefresh38BisT3(key,scope,this.loadSequence);
    });
    const stopQueue=subscribeArchiveQueueArchfast2(notice=>{
      const key=this.generationKey,scope=this.scopeSignal();
      if(key&&scope&&this.stateSignal()==='ready'&&(!notice.scope||notice.scope===scope))
        this.schedulePendingRefresh38BisT3(key,scope,this.loadSequence);
    });
    this.destroyRef.onDestroy(()=>{
      stop();stopQueue();
      if(this.pendingRefreshTimer38BisT3!==null)clearTimeout(this.pendingRefreshTimer38BisT3);
    });
  }


  readonly state=this.stateSignal.asReadonly();
  readonly error=this.errorSignal.asReadonly();
  readonly universes=this.optionsSignal.asReadonly();
  readonly galaxies=this.galaxiesSignal.asReadonly();
  readonly sections=this.sectionsSignal.asReadonly();
  readonly category=this.categorySignal.asReadonly();
  readonly scope=this.scopeSignal.asReadonly();
  readonly selectedUniverseRef=this.selectedRefSignal.asReadonly();
  readonly page=this.pageSignal.asReadonly();
  readonly busy=this.busySignal.asReadonly();
  readonly progress=this.progressSignal.asReadonly();
  readonly indexProgress=computed(()=>archiveProgressOverview38BisB4(this.galaxies(),
    this.categories.filter(c=>c.id!=='galaxies')
      .map(c=>c.id as UniversalArchiveIndexedCategory38Bis),this.progressSnapshotSignal(),
      this.activeProgressSignal(),this.checkedCatalogSignal()));
  readonly dirtyJobCount38BisT3=this.dirtyJobCountSignal38BisT3.asReadonly();
  readonly manualPlanPendingArchfast2=computed(()=>this.updateJobsSignalArchfast1()
    .some(job=>job.manualRequested&&job.status!=='ERROR'));
  /** The persisted queue is the source of truth for each active maintenance
   * task. No inferred percentages for procedural generation are displayed. */
  readonly updateJobsArchfast1=computed(()=>{
    const names=new Map(this.galaxies().map(g=>[g.index,g.title]));
    const categories=new Map<UniversalArchiveCategory38Bis,string>(
      UNIVERSAL_ARCHIVE_CATEGORIES_38BIS.map(c=>[c.id,c.label]));
    return this.updateJobsSignalArchfast1().map(job=>({
      ...job,galaxyTitle:names.get(job.galaxyIndex)??`Galaxia ${job.galaxyIndex}`,
      categoryTitle:categories.get(job.category)??job.category,
      fieldTitle:job.currentField?
        archiveSortOption38BisB3(job.category,job.currentField).label:null,
    })).sort((a,b)=>a.galaxyTitle.localeCompare(b.galaxyTitle,'es')||
      a.categoryTitle.localeCompare(b.categoryTitle,'es'));
  });
  readonly sortIndexStats38BisT3=computed(()=>{
    const snapshot=this.progressSnapshotSignal();
    const current=new Map(snapshot.sections.map(s=>
      [s.category+'|'+s.galaxyIndex,s.sourceRevision]));
    const valid=snapshot.sortRevisions.filter(r=>
      r.sourceRevision===current.get(r.category+'|'+r.galaxyIndex)).length;
    return {valid,stale:snapshot.sortRevisions.length-valid};
  });
  readonly globalIndexProgressArchfast3HF1=computed(()=>archiveGlobalProgressArchfast3HF1(
    this.galaxies(),this.categories.filter(c=>c.id!=='galaxies')
      .map(c=>c.id as UniversalArchiveIndexedCategory38Bis),this.progressSnapshotSignal(),
    this.updateJobsSignalArchfast1()));
  readonly indexProgressStored=computed(()=>this.indexProgress().reduce((sum,c)=>sum+c.stored,0));
  readonly indexProgressTotal=computed(()=>this.indexProgress().reduce((sum,c)=>sum+c.total,0));
  progressDetails(category:UniversalArchiveIndexedCategory38Bis){
    return archiveProgressDetails38BisB4(this.galaxies(),category,
      this.progressSnapshotSignal(),this.activeProgressSignal());
  }
  /** Metadata-only filtering: never inspect scientific discovery rows to
   * decide whether cached sections may be displayed on an ordinary opening. */
  private adoptProgressSnapshot38BisT3b(scope:string,snapshot:ArchiveProgressSnapshot38BisB4):void{
    if(scope!==this.scopeSignal())return;
    const allowed=new Set(this.galaxies().map(g=>g.index));
    this.progressSnapshotSignal.set({
      sections:snapshot.sections.filter(s=>allowed.has(s.galaxyIndex)),
      sortRevisions:snapshot.sortRevisions.filter(s=>allowed.has(s.galaxyIndex)),
      checkpoints:snapshot.checkpoints.filter(s=>allowed.has(s.galaxyIndex)),
    });
  }
  readonly selectedGalaxy=this.selectedGalaxySignal.asReadonly();
  readonly selectedSubtype=this.selectedSubtypeSignal.asReadonly();
  readonly search=this.selectedSearchSignal.asReadonly();
  readonly direction=this.selectedDirectionSignal.asReadonly();
  readonly sortKey=this.selectedSortSignal.asReadonly();
  readonly minimum=this.selectedMinimumSignal.asReadonly();
  readonly maximum=this.selectedMaximumSignal.asReadonly();
  readonly pageNumber=this.selectedPageSignal.asReadonly();
  readonly pageSize=this.selectedSizeSignal.asReadonly();
  // Sectores permanece como código de lectura histórica, pero no es una categoría visible.
  readonly categories=UNIVERSAL_ARCHIVE_CATEGORIES_38BIS.filter(category=>category.id!=='sectors');
  readonly indexedGalaxies=computed(()=>this.galaxies().length);
  readonly pageNoticeArchfast4=computed(()=>{
    const page=this.page(),category=this.category(),selected=this.selectedGalaxy();
    if(!page||!category||category==='galaxies')return '';
    const coverage=page.publishedCoverageArchfast4;
    const updating=this.updateJobsSignalArchfast1().some(j=>j.category===category&&(selected===null||j.galaxyIndex===selected));
    const required=selected===null?this.galaxies().map(g=>g.index):[selected];
    const stale=required.some(g=>!this.verifiedSectionsSignal().has(g));
    const messages:string[]=[];
    if(coverage?.published===0)messages.push('Todavía no hay fragmentos publicados para esta selección.');
    else if(updating||stale)messages.push('Mostrando la última versión publicada del índice. Los cambios recientes se incorporarán en segundo plano.');
    if(coverage&&coverage.published<coverage.requested)messages.push(`Catálogo disponible: ${coverage.published} de ${coverage.requested} galaxias.`);
    if(coverage?.fallbackToName)messages.push('Ordenación solicitada aún no disponible: mostrando temporalmente por nombre, sin cambiar tus filtros.');
    else if(coverage&&coverage.sorted<coverage.requested&&this.sortKey()!=='name')messages.push(`Ordenación disponible: ${coverage.sorted} de ${coverage.requested} galaxias. Resultados parciales.`);
    return messages.join(' ');
  });
  readonly sortOptions=computed(()=>{
    const category=this.category();
    return category===null||category==='galaxies'?[]:archiveSortOptions38BisB3(category);
  });

  /** Derived from compact section headers, never from a scan of every colony
   * row on the main thread. Its scope follows the selected universe/galaxy. */
  readonly colonizationOverview=computed(()=>{
    if(this.state()!=='ready')return null;
    const all=this.galaxies().map(g=>g.index);
    const selected=this.category()!==null?this.selectedGalaxy():null;
    const indices=selected===null?all:all.filter(id=>id===selected);
    const allowed=new Set(indices);
    const sections=this.sections();
    const verified=this.verifiedStatisticsSignal();
    const colonies=sections.filter(s=>s.category==='colonies'&&allowed.has(s.galaxyIndex) &&
      verified.has('colonies|'+s.galaxyIndex));
    const civilizations=sections.filter(s=>s.category==='civilizations'&&allowed.has(s.galaxyIndex) &&
      verified.has('civilizations|'+s.galaxyIndex));
    const statistics=combineArchiveColonies38Bis(colonies);
    const tierCoverage=diagnoseArchiveCivilizationCoverage38Bis(indices,sections,verified);
    const potentialColonizers=tierCoverage.indexed===0?null:
      tierCoverage.counts.advanced+tierCoverage.counts.veryAdvanced;
    return Object.freeze({statistics,potentialColonizers,
      indexedColonyGalaxies:colonies.length,indexedCivilizationGalaxies:tierCoverage.indexed,
      pendingTierIndexing:tierCoverage.pendingIndexing,
      pendingTierVerification:tierCoverage.pendingVerification,
      missingTierSummaries:tierCoverage.missingTierCounts,
      totalGalaxies:indices.length,
      partial:colonies.length!==indices.length||tierCoverage.indexed!==indices.length||
        colonies.some(s=>!s.knowledgeComplete)||civilizations.some(s=>!s.knowledgeComplete)});
  });

  count(category:UniversalArchiveCategory38Bis):ArchiveCategoryCount38Bis {
    const galaxies=this.galaxies();
    if(category==='galaxies')return {count:galaxies.length,indexed:galaxies.length,
      totalGalaxies:galaxies.length,knowledgeComplete:true};
    const ids=new Set(galaxies.map(g=>g.index));
    const sections=this.sections().filter(s=>s.category===category&&ids.has(s.galaxyIndex));
    return {count:sections.length>0?sections.reduce((n,s)=>n+s.count,0):null,
      indexed:sections.length,totalGalaxies:galaxies.length,
      knowledgeComplete:sections.length===galaxies.length&&sections.every(s=>s.knowledgeComplete)};
  }

  async load(raw:UniversalArchiveParameters38Bis):Promise<void> {
    this.viewAttachedArchfast2=true;
    const call=++this.loadSequence;
    this.busySignal.set(false);
    this.submittingSignalArchfast2.set(false);
    this.pausedSignalArchfast2.set(false);
    ++this.pageRequestSequence;
    if(this.pendingRefreshTimer38BisT3!==null){clearTimeout(this.pendingRefreshTimer38BisT3);this.pendingRefreshTimer38BisT3=null;}
    this.progressSnapshotSignal.set(EMPTY_ARCHIVE_PROGRESS_38BIS_B4);
    this.dirtyJobCountSignal38BisT3.set(0);
    this.updateJobsSignalArchfast1.set([]);
    this.checkedCatalogSignal.set(new Set<string>());
    this.activeProgressSignal.set(null);
    const currentCategory=universalArchiveCategory38Bis(raw.category);
    this.stateSignal.set('loading');this.errorSignal.set('');
    this.progressSignal.set('Leyendo universos persistidos…');
    this.categorySignal.set(currentCategory);
    this.pageSignal.set(null);
    this.verifiedSectionsSignal.set(new Set<string>());
    this.verifiedStatisticsSignal.set(new Set<string>());
    this.selectedSearchSignal.set((raw.search??'').slice(0,120));
    const galaxyIndex=raw.galaxyIndex!==null&&/^(0|[1-9]\d*)$/.test(raw.galaxyIndex)?raw.galaxyIndex:null;
    this.selectedGalaxySignal.set(galaxyIndex);
    this.selectedSubtypeSignal.set(raw.subtype==='PRIMITIVE'||raw.subtype==='ADVANCED'||
      raw.subtype==='VERY_ADVANCED'||raw.subtype==='PLANET'||raw.subtype==='MOON'||
      ['WHITE_DWARF','BROWN_DWARF','MAIN_SEQUENCE','GIANT','SUPERGIANT',
        'NEUTRON_STAR','PULSAR','MILLISECOND_PULSAR','MAGNETAR',
        'STELLAR_BLACK_HOLE','STELLAR_MASS_BLACK_HOLE'].includes(raw.subtype??'')||
      ['BLACK_HOLE','NEUTRON_STAR','GALACTIC_NUCLEUS','SUPERNOVA_REMNANT','COMPACT_BINARY','HIGH_ENERGY_SOURCE'].includes(raw.subtype??'')?raw.subtype:null);
    this.selectedDirectionSignal.set(raw.direction==='desc'?'desc':'asc');
    const sortCategory=currentCategory===null||currentCategory==='galaxies'?'sectors':currentCategory;
    const sortOption=archiveSortOption38BisB3(sortCategory,raw.sort??'name');
    this.selectedSortSignal.set(sortOption.key);
    const minimum=sortOption.kind==='number'?archiveRangeBoundary38BisB3(raw.min):null;
    const maximum=sortOption.kind==='number'?archiveRangeBoundary38BisB3(raw.max):null;
    this.selectedMinimumSignal.set(minimum);
    this.selectedMaximumSignal.set(maximum);
    const p=Number(raw.page??'1');this.selectedPageSignal.set(Number.isSafeInteger(p)&&p>0?p:1);
    const size=Number(raw.size??'25');this.selectedSizeSignal.set(size===50||size===100?size:25);
    try{
      if(raw.category!==null && currentCategory===null)throw new Error('Categoría del archivo desconocida');
      const universeKeys=await this.repositories.universeRepository.getAll();
      if(call!==this.loadSequence)return;
      if(universeKeys.length===0){this.stateSignal.set('empty');return;}
      const options=universeKeys.map(key=>({ref:scientificRouteUniverseRef(
        key.universeSeed.serialize(),key.generatorVersionCode),
        label:`Universo ${key.universeSeed.serialize()} · V${key.generatorVersionCode}`}));
      this.optionsSignal.set(options);
      const key=this.selectUniverse(universeKeys,raw.universeRef);
      if(!key)throw new Error('La referencia de universo no pertenece a una partida persistida');
      const scope=archive38BisScope(key),ref=scientificRouteUniverseRef(
        key.universeSeed.serialize(),key.generatorVersionCode);
      this.progressSignal.set('Comprobando galaxias confirmadas…');
      const galaxies=await this.index.knownGalaxies(key);
      if(call!==this.loadSequence)return;
      this.generationKey=key;
      this.scopeSignal.set(scope);
      this.selectedRefSignal.set(ref);
      this.galaxiesSignal.set(galaxies);
      // B7a: the old revision is a separate namespace. Do not await its
      // potentially enormous deletion while the Archive remains in loading.
      // Run bounded garbage collection only after publishing the ready view.
      // Stale scopes are excluded by the confirmed-galaxy allowlist; explicit
      // restore events or manual maintenance reconcile them later.
      this.progressSignal.set('Leyendo índices persistidos…');
      // T3: no general revision scan, no full cleanup, no forced indexing on entry.
      // Confirmed galaxies are already an authoritative knowledge gate.
      const allowedGalaxies=new Set(galaxies.map(g=>g.index));
      // One read-only transaction for fragment headers AND pending jobs.
      // A background commit cannot interleave to give us stale sections with
      // an already-cleared job queue. No source-science traversal occurs.
      await this.index.store.enqueueNamegen1Migration(Date.now(),scope);
      if(call!==this.loadSequence)return;
      const {progress:snapshot,jobs:dirty,paused,modeArchfast3}=await this.index.store.openingSnapshot38BisT3b(scope);
      if(call!==this.loadSequence)return;
      const sections=snapshot.sections.filter(s=>allowedGalaxies.has(s.galaxyIndex));
      this.adoptQueueArchfast2(dirty,paused);
      this.modeSignalArchfast3.set(archivePerformanceModeArchfast3(modeArchfast3));
      const pendingKeys=new Set(dirty.filter(j=>!j.verificationOnly).map(j=>j.category+'|'+j.galaxyIndex));
      this.sectionsSignal.set(sections);
      // T7b: detectar solo metadatos del índice colonial YA leídos, sin abrir
      // ni escanear VIDA.9. Un índice T7/T7a con población no evaluable debe
      // reconstruirse al abrir la categoría; los otros catálogos no se tocan.
      const colonialCategory38BisT7b=currentCategory==='colonies'||
        currentCategory==='colonized-planets'||currentCategory==='colonized-moons'
          ? currentCategory : null;
      const staleColonialIndices38BisT7b=colonialCategory38BisT7b!==null
        ?galaxies.filter(g=>sections.some(s=>s.category===currentCategory&&
          s.galaxyIndex===g.index&&!s.sourceRevision.includes('population-t7b-v2')))
        :[];
      const staleColonialGalaxies38BisT7b=new Set(staleColonialIndices38BisT7b.map(g=>g.index));
      this.verifiedSectionsSignal.set(new Set(sections.filter(s=>s.category===currentCategory &&
        !pendingKeys.has(s.category+'|'+s.galaxyIndex) &&
        !staleColonialGalaxies38BisT7b.has(s.galaxyIndex)).map(s=>s.galaxyIndex)));
      this.verifiedStatisticsSignal.set(new Set(sections.filter(s=>
        (s.category==='civilizations'||s.category==='colonies')&&
        !pendingKeys.has(s.category+'|'+s.galaxyIndex)).map(s=>s.category+'|'+s.galaxyIndex)));
      this.adoptProgressSnapshot38BisT3b(scope,snapshot);
      if(call!==this.loadSequence)return;
      if(galaxyIndex!==null&&!galaxies.some(g=>g.index===galaxyIndex))throw new Error('La galaxia no pertenece al conocimiento persistido');
      this.stateSignal.set('ready');
      const totalNeeded=galaxies.length*this.categories.filter(c=>c.id!=='galaxies').length;
      const stale=this.sortIndexStats38BisT3().stale;
      this.progressSignal.set(paused?'Indexación pausada. Los fragmentos guardados se conservan.':dirty.length>0
        ?`Actualizaciones en segundo plano: ${dirty.length} fragmento(s) pendiente(s).`
        :sections.length!==totalNeeded?'Catálogos incompletos. Usa «Actualizar índice» para reconciliarlos.'
          :stale>0?`${stale} ordenaciones pendientes de reconstrucción; utiliza «Actualizar índice» si deseas reconciliarlas.`
            :'Índices científicos y ordenaciones actualizados.');
      // Legacy cleanup is maintenance, not an Archive-opening prerequisite.
      if(dirty.length>0||paused)this.schedulePendingRefresh38BisT3(key,scope,call);
      await this.refreshPage();
      if(call!==this.loadSequence)return;
      // Solo la categoría colonial abierta se recupera, y exclusivamente en
      // galaxias sin revisión T7b. Esto evita la reconstrucción universal al entrar.
      if(colonialCategory38BisT7b!==null && staleColonialIndices38BisT7b.length>0){
        await this.enqueueArchfast2(key,staleColonialIndices38BisT7b.map(g=>
          ({category:colonialCategory38BisT7b,galaxyIndex:g.index})));
      }
      // An empty (new) Archive can be indexed by explicit refresh or future
      // confirmation events. Entry itself NEVER starts the 210-fragment pass.
    }catch(error){if(call!==this.loadSequence)return;
      this.errorSignal.set(error instanceof Error?error.message:'No se pudo abrir el archivo');
      this.stateSignal.set('error');
    }
  }

  /** Only watch the small durable queue while an active update is pending.
   * Never compare 210 scientific revisions on the navigation path. */
  private adoptQueueArchfast2(jobs:readonly ArchiveDirtyJob38BisB6[],paused:boolean):void {
    const allowed=new Set(this.galaxies().map(g=>g.index));
    const relevant=jobs.filter(j=>allowed.has(j.galaxyIndex));
    const pendingIds=new Set(relevant.map(job=>job.id));
    const finished=this.updateJobsSignalArchfast1().filter(job=>!pendingIds.has(job.id));
    if(finished.length)this.checkedCatalogSignal.update(old=>new Set([...old,...finished.map(job=>job.category+'|'+job.galaxyIndex)]));
    this.pausedSignalArchfast2.set(paused);
    this.dirtyJobCountSignal38BisT3.set(relevant.length);
    this.updateJobsSignalArchfast1.set(relevant);
    this.busySignal.set(!paused&&relevant.some(j=>j.status!=='ERROR'));
    const active=relevant.find(j=>j.status==='RUNNING');
    this.activeProgressSignal.set(active?{category:active.category,galaxyIndex:active.galaxyIndex,
      field:active.phase==='SORTS'?(active.currentField??'base'):'base'}:null);
  }
  private schedulePendingRefresh38BisT3(key:UniverseGenerationKey,scope:string,call:number,delay=2200):void {
    if(!this.viewAttachedArchfast2||call!==this.loadSequence)return;
    if(this.pendingRefreshTimer38BisT3!==null){
      if(delay!==0)return;
      clearTimeout(this.pendingRefreshTimer38BisT3);
    }
    this.pendingRefreshTimer38BisT3=setTimeout(()=>{
      this.pendingRefreshTimer38BisT3=null;
      void (async()=>{
        if(call!==this.loadSequence||scope!==this.scopeSignal())return;
        const {progress:snapshot,jobs,paused,modeArchfast3}=await this.index.store.openingSnapshot38BisT3b(scope);
        if(call!==this.loadSequence||scope!==this.scopeSignal())return;
        const pending=new Set(jobs.filter(j=>!j.verificationOnly).map(j=>j.category+'|'+j.galaxyIndex));
        this.adoptQueueArchfast2(jobs,paused);
        this.modeSignalArchfast3.set(archivePerformanceModeArchfast3(modeArchfast3));
        const selected=this.category();
        const selectedGalaxy=this.selectedGalaxy();
        const allowed=new Set(this.galaxies().map(g=>g.index));
        const sections=snapshot.sections.filter(s=>allowed.has(s.galaxyIndex));
        const visibleFragmentChanged=archiveVisibleFragmentChanged38BisT3b(
          this.sectionsSignal(),sections,selected,selectedGalaxy);
        this.sectionsSignal.set(sections);
        const previousVerified=this.verifiedSectionsSignal();
        const field=this.sortKey();
        const relevantSorts=(value:ArchiveProgressSnapshot38BisB4)=>value.sortRevisions
          .filter(r=>r.category===selected&&r.field===field&&(selectedGalaxy===null||r.galaxyIndex===selectedGalaxy))
          .map(r=>JSON.stringify([r.galaxyIndex,r.sourceRevision])).sort().join('|');
        const sortChanged=field!=='name'&&relevantSorts(this.progressSnapshotSignal())!==relevantSorts(snapshot);
        this.verifiedSectionsSignal.set(new Set(sections.filter(s=>s.category===selected&&
          !pending.has(s.category+'|'+s.galaxyIndex)&&
          !(selected!==null && ['colonies','colonized-planets','colonized-moons'].includes(selected)&&
            !s.sourceRevision.includes('population-t7b-v2'))).map(s=>s.galaxyIndex)));
        this.verifiedStatisticsSignal.set(new Set(sections.filter(s=>
          (s.category==='civilizations'||s.category==='colonies')&&
          !pending.has(s.category+'|'+s.galaxyIndex)).map(s=>s.category+'|'+s.galaxyIndex)));
        this.adoptProgressSnapshot38BisT3b(scope,snapshot);
        if(call!==this.loadSequence||scope!==this.scopeSignal())return;
        this.progressSignal.set(paused?(jobs.some(j=>j.status==='RUNNING')?
          'Pausa solicitada: guardando la unidad en curso.':'Indexación pausada. Los fragmentos guardados se conservan.'):
          jobs.length>0?`Actualizaciones en segundo plano: ${jobs.length} pendiente(s).`:
          this.indexProgressStored()<this.indexProgressTotal()?'Catálogos incompletos. Usa «Actualizar índice».':
          'Índices científicos y ordenaciones actualizados.');
        // A background job in another galaxy/category must NOT reload the
        // visible page and trigger its (potentially expensive) sort pipeline.
        const verified=this.verifiedSectionsSignal();
        const changed=previousVerified.size!==verified.size||[...previousVerified].some(g=>!verified.has(g));
        if(selected!==null&&selected!=='galaxies' &&
            (visibleFragmentChanged||sortChanged||changed||this.pageSignal()===null))
          await this.refreshPage();
        if(jobs.length||paused)this.schedulePendingRefresh38BisT3(key,scope,call,paused?5000:2200);
      })().catch(error=>{
        if(call!==this.loadSequence||scope!==this.scopeSignal())return;
        this.errorSignal.set(error instanceof Error?error.message:String(error));
        this.schedulePendingRefresh38BisT3(key,scope,call,5000);
      });
    },delay);
  }

  private selectUniverse(keys:readonly UniverseGenerationKey[],ref:string|null):UniverseGenerationKey|null {
    if(ref!==null){
      if(!isScientificRouteUniverseRef(ref))return null;
      return keys.find(k=>scientificRouteUniverseRef(k.universeSeed.serialize(),k.generatorVersionCode)===ref)??null;
    }
    return this.seed.resolvePersistedUniverse(keys);
  }

  async refreshPage():Promise<void> {
    const pageRequest=++this.pageRequestSequence;
    const category=this.category(),scope=this.scopeSignal();
    if(this.state()!=='ready'||category===null||scope===''){this.pageSignal.set(null);return;}
    if(category==='galaxies'){this.pageSignal.set(null);return;}
    if(this.galaxies().length===0){this.pageSignal.set({items:[],total:0,page:1,pageSize:this.pageSize(),totalPages:1});return;}
    const key=this.generationKey!;
    const galaxies=this.galaxies();
    const selectedGalaxy=this.selectedGalaxy();
    const required=selectedGalaxy===null?galaxies.map(g=>g.index):[selectedGalaxy];
    const sortKey=this.sortKey();
    const isCurrent=()=>pageRequest===this.pageRequestSequence&&scope===this.scopeSignal()&&category===this.category();
    // Read before scheduling any missing work. The previous committed rows are
    // available even if a knowledge job is RUNNING, PENDING, ERROR or paused.
    const page=await this.index.store.page({scope,category,galaxyIndex:selectedGalaxy,
      publishedGalaxiesArchfast4:required,
      subtype:this.selectedSubtype(),search:this.search(),descending:this.direction()==='desc',
      sortKey,minimum:this.minimum(),maximum:this.maximum(),
      page:this.pageNumber(),pageSize:this.pageSize()});
    if(!isCurrent())return;
    // Do not wait for live biology reads on the first paint. Cached rows are
    // previously published; biology is shown as unresolved until verified.
    const biological=category==='planets'||category==='moons';
    const titles=new Map(galaxies.map(g=>[g.index,g.title]));
    const withGalaxy=(row:typeof page.items[number])=>({...row,cells:{...row.cells,galaxy:titles.get(row.galaxyIndex)??row.galaxyIndex}});
    const initial=biological?{...page,items:page.items.map(row=>withGalaxy({...row,cells:{...row.cells,
      life:'No evaluable',colonies:'No evaluable',civilization:'No evaluable'}}))}:page;
    this.pageSignal.set(initial);
    // Both follow-ups are independent of publishing the already-readable page.
    const enrich=async()=>{
      if(!biological||!page.items.length)return;
      const items=await this.index.enrichVisibleBiologyB1(key,page.items);
      if(isCurrent())this.pageSignal.set({...page,items:items.map(withGalaxy)});
    };
    const queueMissingSort=async()=>{
      if(sortKey==='name'||!isCurrent())return;
      const snapshot=this.progressSnapshotSignal();
      const current=new Map(snapshot.sections.filter(s=>s.category===category).map(s=>[s.galaxyIndex,s.sourceRevision]));
      const revisions=new Map(snapshot.sortRevisions.filter(s=>s.category===category&&s.field===sortKey)
        .map(s=>[s.galaxyIndex,s.sourceRevision]));
      const missing=required.filter(g=>!current.has(g)||revisions.get(g)!==current.get(g));
      const queued=new Set(this.updateJobsSignalArchfast1().filter(job=>job.category===category).map(job=>job.galaxyIndex));
      const toQueue=missing.filter(g=>!queued.has(g)||!revisions.has(g));
      if(toQueue.length)await this.enqueueArchfast2(key,toQueue.map(g=>({category,galaxyIndex:g})),sortKey);
    };
    // A failed enrichment/queue submission must not erase a published list.
    // No detached UI coroutine writes to a different navigation.
    await Promise.all([enrich(),queueMissingSort()].map(work=>work.catch(error=>{
      if(isCurrent())this.errorSignal.set(error instanceof Error?error.message:String(error));
    })));
  }

  /** Shared persistent producer for the manual plan, targeted diagnostics and
   * user-requested sorts. The root auto-index service is the only consumer. */
  private async enqueueArchfast2(key:UniverseGenerationKey,tasks:readonly ArchiveWorkTargetArchfast2[],
    sortField?:string,fullPlan=false):Promise<void>{
    const scope=archive38BisScope(key),call=this.loadSequence;
    const added=await this.index.store.enqueueManualArchiveArchfast2(scope,key.universeSeed.serialize(),
      key.generatorVersionCode,tasks,sortField,Date.now(),fullPlan);
    if(call===this.loadSequence&&scope===this.scopeSignal())
      this.schedulePendingRefresh38BisT3(key,scope,call,added?0:2200);
    if(added)wakeArchiveQueueArchfast2({scope});
  }

  /** Leaving the Archive only detaches its view; the root queue keeps running. */
  detachArchfast2():void {
    this.viewAttachedArchfast2=false;
    ++this.loadSequence;++this.pageRequestSequence;
    if(this.pendingRefreshTimer38BisT3!==null){clearTimeout(this.pendingRefreshTimer38BisT3);this.pendingRefreshTimer38BisT3=null;}
  }

  async setModeArchfast3(value:string):Promise<void>{
    const scope=this.scopeSignal(),call=this.loadSequence;
    if(!scope||this.state()!=='ready')return;
    const mode=archivePerformanceModeArchfast3(value);
    try{await this.index.store.setArchiveModeArchfast3(scope,mode);
      if(call!==this.loadSequence||scope!==this.scopeSignal())return;
      this.modeSignalArchfast3.set(mode);wakeArchiveQueueArchfast2({scope});
    }catch(error){if(call===this.loadSequence)this.errorSignal.set(error instanceof Error?error.message:String(error));}
  }
  async setPausedArchfast2(paused:boolean):Promise<void>{
    const key=this.generationKey,scope=this.scopeSignal(),call=this.loadSequence;
    if(!key||!scope||this.state()!=='ready')return;
    try{
      await this.index.store.setArchivePausedArchfast2(scope,paused);
      wakeArchiveQueueArchfast2({scope});
      if(call!==this.loadSequence||scope!==this.scopeSignal())return;
      this.pausedSignalArchfast2.set(paused);
      this.busySignal.set(!paused&&this.dirtyJobCount38BisT3()>0);
      this.progressSignal.set(paused?'Pausa solicitada. Se guardará la unidad en curso.':'Reanudando la cola persistida…');
      this.schedulePendingRefresh38BisT3(key,scope,call,0);
    }catch(error){if(call===this.loadSequence)this.errorSignal.set(error instanceof Error?error.message:String(error));}
  }

  async diagnoseColonization():Promise<void>{
    const key=this.generationKey;
    if(!key||this.state()!=='ready'||this.busy())return;
    const galaxies=this.galaxies().filter(g=>this.selectedGalaxy()===null||g.index===this.selectedGalaxy());
    try{
      await this.enqueueArchfast2(key,(['colonies','civilizations'] as const)
        .flatMap(category=>galaxies.map(g=>({category,galaxyIndex:g.index}))));
    }catch(error){this.errorSignal.set(error instanceof Error?error.message:String(error));}
  }

  async refreshIndex():Promise<void>{
    const key=this.generationKey;
    if(!key||this.state()!=='ready'||this.pausedArchfast2()||this.submittingArchfast2()||this.manualPlanPendingArchfast2())return;
    const call=this.loadSequence,scope=this.scopeSignal();
    this.submittingSignalArchfast2.set(true);
    this.errorSignal.set('');
    try{
      const sequence:readonly UniversalArchiveIndexedCategory38Bis[]=[
        'colonized-moons','colonized-planets','colonies','systems','stars','civilizations',
        'extremes','clusters','nebulae','planets','moons','asteroids','comets','tno','captured'];
      const stored=new Set(this.sectionsSignal().map(s=>archiveIndexTaskKey38BisT2(s.category,s.galaxyIndex)));
      const plan=archiveIndexPlan38BisT2(sequence,this.galaxies(),stored);
      const category=this.category(),selected=this.selectedGalaxy();
      const preferred=plan.filter(t=>t.category===category&&(selected===null||selected===t.galaxyIndex));
      await this.enqueueArchfast2(key,[...preferred,...plan],undefined,true);
      if(call===this.loadSequence&&scope===this.scopeSignal())
        this.progressSignal.set('Plan universal guardado. Se retomará automáticamente tras recargar.');
    }catch(error){
      if(call===this.loadSequence)this.errorSignal.set(error instanceof Error?error.message:String(error));
    }finally{
      if(call===this.loadSequence&&scope===this.scopeSignal())this.submittingSignalArchfast2.set(false);
    }
  }
}
