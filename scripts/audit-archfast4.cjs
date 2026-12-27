'use strict';
// Executes the production read gate and reader orchestration, with explicit
// in-memory doubles for IndexedDB/Angular. Real transactions are covered by specs.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.join(__dirname,'../src/app/presentation/genesis-archive/38-bis');
const source=(name)=>fs.readFileSync(path.join(dir,name+'.ts'),'utf8');
function methods(file,className,names,dependencies={}){
  const text=source(file),sf=ts.createSourceFile(file+'.ts',text,ts.ScriptTarget.Latest,true);
  const cls=sf.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text===className);
  const parts=names.map(name=>{const m=cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(sf)===name);assert.ok(m,name);return m.getText(sf);});
  const result=ts.transpileModule('export class Harness{'+parts.join('\n')+'}',{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,strict:true},reportDiagnostics:true});
  assert.equal(result.diagnostics.length,0);
  const exports={};new Function('exports',...Object.keys(dependencies),result.outputText)(exports,...Object.values(dependencies));return exports.Harness;
}
const cache=new Map();
function load(file){
  if(cache.has(file))return cache.get(file);
  const code=ts.transpileModule(source(file),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
  const module={exports:{}};cache.set(file,module.exports);
  new Function('module','exports','require',code)(module,module.exports,id=>{assert.ok(id.startsWith('./'));return load(id.slice(2));});return module.exports;
}
const {archiveSortOption38BisB3}=load('genesis-universal-archive-sort-38-bis-b3');
const {universalArchivePage38Bis}=load('genesis-universal-archive-38-bis.model');
const Store=methods('genesis-universal-archive-38-bis.store','GenesisUniversalArchiveStore38Bis',['page'],{archiveSortOption38BisB3,sortRevisionId:(s,c,g,f)=>JSON.stringify([s,c,g,f])});
const Facade=methods('genesis-universal-archive-38-bis.facade','GenesisUniversalArchiveFacade38Bis',['refreshPage']);
let n=0;const check=(actual,expected)=>{assert.deepEqual(actual,expected);n++;};
const scope='test',category='planets';
const base={scope,category,galaxyIndex:null,subtype:null,search:'',descending:false,page:1,pageSize:25,publishedGalaxiesArchfast4:['0','1','2']};
const section=(g,r='R1')=>({scope,category,galaxyIndex:g,sourceRevision:r});
const row=(g,i)=>({id:g+'-'+i,galaxyIndex:g,scope,category,title:g+'-'+i,cells:{life:'Sí'},mass:100-i,sortTitle:g+'-'+i});
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
(async()=>{
  // Exercise the real read method. The terminal range query double records
  // the exact selected galaxies/filter/transaction, not a second read policy.
  for(let published=0;published<8;published++)for(let sorted=0;sorted<8;sorted++)for(const sortKey of ['name','mass'])for(const minimum of [null,0])for(const selected of [null,'0','1','2']){
    const h=new Store(),all=[section('unconfirmed'),...['0','1','2'].filter((_,i)=>published&(1<<i)).map(g=>section(g))];
    let tx=0,reads=0,seen;
    h.open=async()=>{};h.rows={};h.sortRows={};
    h.sections={where:index=>{check(index,'[scope+category]');return {equals:key=>{check(key,[scope,category]);return {toArray:async()=>all};}};}};
    h.sortRevisions={bulkGet:async ids=>ids.map(id=>({sourceRevision:(sorted&(1<<Number(JSON.parse(id)[2])))?'R1':'stale'}))};
    h.transaction=async(mode,tables,fn)=>{check(mode,'r');check(tables,[h.rows,h.sortRows,h.sections,h.sortRevisions]);tx++;return fn();};
    h.pageInTransactionArchfast2=async(filter,allowed)=>{reads++;seen={filter,allowed};const items=all.filter(s=>(filter.galaxyIndex===null||s.galaxyIndex===filter.galaxyIndex)&&(!allowed||allowed.has(s.galaxyIndex))).map(s=>row(s.galaxyIndex,0));return {items,total:items.length,page:universalArchivePage38Bis(filter.page,items.length,filter.pageSize),pageSize:filter.pageSize,totalPages:1};};
    const requested=['0','1','2'].filter(g=>selected===null||selected===g);
    const present=requested.filter(g=>published&(1<<Number(g)));
    const ready=sortKey==='name'?present:present.filter(g=>sorted&(1<<Number(g)));
    const fallback=sortKey==='mass'&&!ready.length&&!!present.length&&minimum===null;
    const eligible=fallback?present:ready;
    const result=await h.page({...base,sortKey,minimum,galaxyIndex:selected});
    check(tx,1);check(reads,eligible.length?1:0);check(result.items.map(r=>r.galaxyIndex),eligible);
    check(result.publishedCoverageArchfast4,{requested:requested.length,published:present.length,sorted:ready.length,fallbackToName:fallback});
    if(seen){check(seen.filter.sortKey,fallback?'name':sortKey);check(seen.filter.minimum,minimum);}
  }
  // A full allowed scope still uses the original indexed fast path.
  const complete=new Store();complete.open=async()=>{};complete.rows={};complete.sortRows={};complete.sections={where:()=>({equals:()=>({toArray:async()=>['0','1','2'].map(g=>section(g))})})};complete.sortRevisions={};
  complete.transaction=async(_m,_t,fn)=>fn();complete.pageInTransactionArchfast2=async(_f,allowed)=>{check(allowed,undefined);return {items:[],total:0,page:1,pageSize:25,totalPages:1};};await complete.page(base);
  // Execute real facade method while enrichment and missing-sort enqueue are
  // deliberately blocked. A navigation to another category fences late reads.
  function facade(sortKey='name'){
    const h=new Facade(),enrich=deferred(),queue=deferred(),old=row('0',0);let result=null,called=0;
    Object.assign(h,{pageRequestSequence:0,state:()=> 'ready',category:()=>category,scopeSignal:()=>scope,generationKey:{},galaxies:()=>[{index:'0',title:'G0'},{index:'1',title:'G1'}],selectedGalaxy:()=>null,sortKey:()=>sortKey,selectedSubtype:()=>null,search:()=>'',direction:()=> 'asc',minimum:()=>null,maximum:()=>null,pageNumber:()=>1,pageSize:()=>25,
      pageSignal:{set:p=>result=p},errorSignal:{set:message=>{throw Error(message);}},progressSnapshotSignal:()=>({sections:[section('0'),section('1')],sortRevisions:[]}),updateJobsSignalArchfast1:()=>[{category,galaxyIndex:'0'}],
      index:{store:{page:async f=>{check(f.publishedGalaxiesArchfast4,['0','1']);return {items:[old],total:1,page:1,pageSize:25,totalPages:1};}},enrichVisibleBiologyB1:async()=>{await enrich.promise;return [old];}},enqueueArchfast2:async()=>{called++;assert.ok(result,'El catálogo debe publicarse antes de encolar');await queue.promise;}});
    return {h,enrich,queue,read:()=>result,called:()=>called};
  }
  for(const sortKey of ['name','mass']){
    const a=facade(sortKey),p=a.h.refreshPage();await Promise.resolve();await Promise.resolve();
    check(a.read().items[0].id,'0-0');check(a.read().items[0].cells.life,'No evaluable');check(a.called(),sortKey==='name'?0:1);
    a.enrich.resolve();a.queue.resolve();await p;check(a.read().items[0].cells.life,'Sí');
  }
  const a=facade(),p=a.h.refreshPage();await Promise.resolve();await Promise.resolve();a.h.pageRequestSequence++;a.h.pageSignal.set(null);a.enrich.resolve();await p;check(a.read(),null);
  console.log(`ARCHFAST.4: ${n} comprobaciones del flujo de lectura con dobles de IndexedDB/Angular superadas. No mide latencia real ni sustituye las pruebas de integración.`);
})().catch(error=>{console.error(error);process.exitCode=1;});
