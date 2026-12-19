/* Standalone audit of pure ARCHFAST.2 contracts. No browser/IndexedDB mock;
 * the actual Dexie integration is covered by genesis-universal-archive-archfast2.spec.ts. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const Module=require('node:module');
const directory=path.join(__dirname,'../src/app/presentation/genesis-archive/38-bis');
function load(name){
  const file=path.join(directory,name+'.ts');
  const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{
    target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,strict:true}}).outputText;
  const mod=new Module(file,module);mod.filename=file;mod.paths=module.paths;mod._compile(js,file);return mod.exports;
}
const {archiveResumeBatchesArchfast2,archiveClaimTokenArchfast2}=load('genesis-universal-archive-archfast2');
const {archiveDirtyJob38BisB6}=load('genesis-universal-archive-dirty-38-bis-b6');
const {archiveIndexPlan38BisT2}=load('genesis-universal-archive-index-plan-38bis-t2');
const scope='scope-a',category='planets',galaxyIndex='19',revision='r1';
let checks=0;
function check(condition,label){assert.ok(condition,label);checks++;}
function batch(first,last,totalItems,pageSize){
  const totalPages=Math.ceil(totalItems/pageSize);
  return {id:`batch-${first}`,scope,category,galaxyIndex,sourceRevision:revision,
    firstPage:first,lastPage:last,totalPages,totalItems,pageSize,complete:true,
    rows:Array.from({length:Math.min(totalItems,last*pageSize)-(first-1)*pageSize},(_,i)=>({
      id:`row-${(first-1)*pageSize+i}`,scope,category,galaxyIndex}))};
}
const resume=(batches,rev=revision)=>archiveResumeBatchesArchfast2(batches,scope,category,galaxyIndex,rev);
for(let sample=1;sample<=1000;sample++){
  const pageSize=2+sample%23,totalItems=pageSize*(15+sample%30)+(sample%pageSize),totalPages=Math.ceil(totalItems/pageSize);
  const groups=[];for(let start=1;start<=totalPages;start+=12)groups.push(batch(start,Math.min(start+11,totalPages),totalItems,pageSize));
  const partial=groups.slice(0,-1),resumed=resume(partial);
  check(resumed.nextPage===partial.at(-1).lastPage+1,'continuidad de páginas');
  check(resumed.rows.length===Math.min(totalItems,(resumed.nextPage-1)*pageSize),'conteo parcial exacto');
  const finished=resume([...groups].reverse());
  check(finished.rows.length===totalItems&&finished.nextPage===totalPages+1,'reanudación completa');
  check(new Set(finished.rows.map(r=>r.id)).size===totalItems,'filas únicas');
  check(resume(groups,'r2')===null,'rechazo de otra revisión');
  check(resume(groups.slice(1))===null,'rechazo de huecos');
  check(resume([{...groups[0],rows:groups[0].rows.slice(1)},...groups.slice(1)])===null,'rechazo de truncamiento');
  check(resume([{...groups[0],scope:'scope-b'},...groups.slice(1)])===null,'aislamiento de universos');
  const duplicate={...groups[1],rows:[groups[0].rows[0],...groups[1].rows.slice(1)]};
  check(resume([groups[0],duplicate,...groups.slice(2)])===null,'rechazo de filas duplicadas');
  check(resume([{...groups[0],complete:false},...groups.slice(1)]).complete===false,'conocimiento parcial conservado');
}
const categories=['systems','stars','planets','moons','clusters','nebulae','extremes','asteroids','comets','tno','captured','civilizations','colonies','colonized-planets','colonized-moons'];
const galaxies=Array.from({length:21},(_,i)=>({index:String(i)}));
const plan=archiveIndexPlan38BisT2(categories,galaxies,new Set(['systems|0','planets|3']));
check(plan.length===315,'plan de 21 galaxias');
check(new Set(plan.map(t=>`${t.category}|${t.galaxyIndex}`)).size===315,'plan sin duplicados');
check(plan.slice(-2).every(t=>['systems|0','planets|3'].includes(`${t.category}|${t.galaxyIndex}`)),'faltantes primero');
const event={kind:'BODY',universeSeed:'seed',generatorVersionCode:3,galaxyIndex};
const old=archiveDirtyJob38BisB6(event,scope,category,undefined,1);
const running={...old,status:'RUNNING',claimEpoch:1,claimToken:'claim-a',startedAtEpochMs:2,manualRequested:true,verificationOnly:true};
const next=archiveDirtyJob38BisB6(event,scope,category,running,3);
check(next.status==='RUNNING'&&next.serial===2&&next.claimToken==='claim-a','nuevo conocimiento no libera al propietario prematuramente');
check(next.manualRequested===true&&next.verificationOnly!==true,'conocimiento invalida, plan manual conservado');
const tokens=new Set(Array.from({length:10000},()=>archiveClaimTokenArchfast2()));
check(tokens.size===10000,'tokens de ejecución en muestra');
console.log(`ARCHFAST.2: ${checks.toLocaleString('es-ES')} comprobaciones de contratos puros superadas.`);
console.log('La ejecución de IndexedDB real/fake-indexeddb y Angular requiere las dependencias del proyecto.');
