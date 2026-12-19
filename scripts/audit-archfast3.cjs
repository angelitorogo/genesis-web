/* Audits the real pure ARCHFAST.3 contracts. No browser timing claims. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const Module=require('node:module');
const root=path.join(__dirname,'../src/app');
const original=Module._extensions['.ts'];
Module._extensions['.ts']=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true}}).outputText,file);
const load=p=>require(path.join(root,p+'.ts'));
const {archiveBatchWindowArchfast3:windowFor,archiveBatchBoundsArchfast3:boundsFor,GalaxyArchiveReadArchfast3}=load('presentation/galaxy-knowledge-catalog/galaxy-knowledge-archive-read-archfast3');
const {archiveResumeBatchesArchfast2:resume}=load('presentation/genesis-archive/38-bis/genesis-universal-archive-archfast2');
const {archiveOnlyBiologyRevisionArchfast3:bio,archivePickJobArchfast3:pick,archiveRowDeltaArchfast3:delta}=load('presentation/genesis-archive/38-bis/genesis-universal-archive-archfast3');
const {archiveWorkerCountArchfast3:workers}=load('presentation/runtime/galaxy-catalog-worker-protocol-archfast3');
const {archiveCatalogGroupsArchfast3:groups,mergeArchiveCatalogsArchfast3:merge}=load('presentation/runtime/galaxy-catalog-worker-core-archfast3');
const {SystemLocator,BodyLocator}=load('domain/generation/procedural-locator');
let checks=0;
function check(condition,label){assert.ok(condition,label);checks++;}
const scope='audit',category='planets',galaxyIndex='0',sourceRevision='r1';
function row(i){return {id:String(i),scope,category,galaxyIndex};}
function scan(total,start=1){
  const totalPages=Math.max(1,Math.ceil(total/100));let calls=0,next=start;const batches=[];
  while(next<=totalPages){
    const w=windowFor(next);const items=Array.from({length:Math.min(w.pageSize,Math.max(0,total-(next-1)*100))},(_,i)=>row((next-1)*100+i));
    const b=boundsFor(next,{kind:'page',page:{page:w.page,pageSize:w.pageSize,totalItems:total,totalPages:Math.max(1,Math.ceil(total/w.pageSize)),items}});
    check(b.totalPages===totalPages,'coordenadas ARCHFAST.2');
    check(b.lastPage>=next,'avance');
    if(items.length)batches.push({id:`b${next}`,scope,category,galaxyIndex,sourceRevision,firstPage:next,lastPage:b.lastPage,totalPages,totalItems:total,pageSize:100,complete:true,rows:items});
    next=b.lastPage+1;calls++;
  }
  return {calls,batches};
}
(async()=>{
  for(let n=0;n<100;n++){
    const total=n*133+ n%19,full=scan(total);
    if(total){const result=resume(full.batches,scope,category,galaxyIndex,sourceRevision);
      check(result?.rows.length===total&&result.nextPage===Math.ceil(total/100)+1,'compatibilidad de staging');
      check(result.rows.every((r,i)=>r.id===String(i)),'paridad de filas y orden');
      if(total>1500){const first={...full.batches[0],lastPage:3,rows:full.batches[0].rows.slice(0,300)};
        const recovered=resume([first,...scan(total,4).batches],scope,category,galaxyIndex,sourceRevision);
        check(recovered?.rows.length===total&&recovered.rows.every((r,i)=>r.id===String(i)),'reanudación antigua no alineada');}}
  }
  const large=scan(100000);check(large.calls===84,'100000 objetos: 84 llamadas');
  assert.throws(()=>boundsFor(1,{kind:'page',page:{page:1,pageSize:1200,totalItems:1300,totalPages:2,items:[]}}));checks++;
  for(let c=1;c<=64;c++)for(const mem of [undefined,1,2,4,8,16]){
    const b=workers('background',c,mem),e=workers('balanced',c,mem),m=workers('maximum',c,mem);
    check(b===1&&b<=e&&e<=m&&m<=6&&m<=Math.max(1,c-1),'pool acotado');
  }
  const old='model|18|known|1|hash|contract|-',next='model|18|known|2|other|contract|-';
  check(bio('planets',old,next)&&bio('moons',old,next),'solo cambio VIDA.9');
  check(!bio('colonies',old,next)&&!bio('planets',old,next.replace('known','new'))&&!bio('planets',old,next.replace('18','19')),'no reutilizar ciencia modificada');
  const r=delta([row(1),row(2)],[row(1),row(3)]);check(r.removed.join()==='2'&&r.changed.map(x=>x.id).join()==='3','delta por identidad');
  const job=(id,galaxyIndex,priority=0)=>({id,scope,galaxyIndex,priority,updatedAtEpochMs:0,manualRequested:true});
  const a=job('a','1'),b=job('b','2'),urgent=job('urgent','1',-1);
  check(pick([a,b],new Set(),{scope,galaxyIndex:'2'})===b,'reutiliza galaxia caliente');
  check(pick([a,b,urgent],new Set(),{scope,galaxyIndex:'2'})===urgent,'prioridad urgente');
  check(!pick([a,b],new Set([scope])),'pausa persistente');
  let loads=0;const read=new GalaxyArchiveReadArchfast3([]);const loader=()=>++loads;
  const values=await Promise.all([read.read('same',loader),read.read('same',loader)]);check(loads===1&&values.every(v=>v===1),'lectura única');
  await assert.rejects(read.read('failed',()=>{throw Error('retry');}));check(await read.read('failed',()=>7)===7,'reintento de lectura fallida');
  const key={equals:k=>k===key};
  const known=[{generationKey:key,locator:new SystemLocator(0n,0n,1n),state:{code:5}},
    {generationKey:key,locator:new BodyLocator(0n,0n,1n,0n),state:{code:4}},
    {generationKey:key,locator:new SystemLocator(0n,1n,2n),state:{code:5}}];
  const partition=groups(key,0n,known,'planet-moon',1);check(partition.length===2&&partition[0].length===2,'planeta histórico unido a su sistema');
  check(groups(key,0n,known,'minor-body',1).flat().length===2,'menores no incluyen BodyLocator');
  const part=(loc,id)=>({galaxyIndex:0n,planets:[{id,parentSystemLocator:loc}],moons:[],unmaterializedMinorMoonCount:1n,atmosphereProjectionVersion:1});
  const merged=merge('planet-moon',0n,[part(known[2].locator,'b'),part(known[0].locator,'a')]);
  check(merged.planets.map(r=>r.id).join()==='a,b'&&merged.unmaterializedMinorMoonCount===2n,'orden canónico y agregados');
  console.log(`ARCHFAST.3: ${checks.toLocaleString('es-ES')} comprobaciones de contratos puros superadas.`);
  console.log('100.000 objetos: 1.000 solicitudes de 100 → 84 solicitudes masivas (91,6 % menos). No equivale a una medida temporal en navegador.');
})().catch(error=>{console.error(error);process.exitCode=1;}).finally(()=>{if(original)Module._extensions['.ts']=original;else delete Module._extensions['.ts'];});
