import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Worker} from 'node:worker_threads';
import {performance} from 'node:perf_hooks';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
 const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 m._compile(result.outputText,f);
};
const sys='../src/app/presentation/system/';
const {buildSystemSceneGiantAtmospherePresentationV1:present}=require(sys+'system-scene-giant-atmosphere-presentation.ts');
const {buildSystemSceneGiantAtmosphereTextureV1:legacy}=require(sys+'system-scene-giant-atmosphere-texture.ts');
const {buildGasvisNativeAtlasHF3:native,gasvisHighWidthHF3:lod,gasvisNativeKeyHF3:key,gasvisNativeBytesHF3:bytes,validGasvisNativeHF3:valid}=require(sys+'system-scene-giant-atmosphere-native-gasvis1-hf3.ts');
const {GASVIS_HF2_FAMILIES:families}=require(sys+'system-scene-giant-atmosphere-morphology-gasvis1-hf2.ts');
const {gasvisSeedForFamilyHF2:seedFor,gasvisMeasureHF2:measure,gasvisSeamHF2:seam,gasvisRefinementErrorHF2:refError}=require(sys+'system-scene-giant-atmosphere-gasvis1-hf2.test-support.ts');
const {SurfaceResourceCache398}=require('../src/app/presentation/infrastructure/surface-resource-cache-398.ts');
const {executeEnvironment398:execute,resultTransfers398:transfers}=require('../src/app/presentation/environment/environment-parallel-398-core.ts');
const regimes=['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'];
const sample=planetType=>present({planetType,massEarth:planetType==='GAS_GIANT'?220:18,radiusEarth:planetType==='GAS_GIANT'?10.2:4,densityGramsPerCubicCentimeter:1.2,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.65,rotationPeriodHours:12,equilibriumTemperatureKelvin:120,referenceBondAlbedo01:.42,retainedMeanMolarMassGramsPerMole:2.4,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.76},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.06}]});
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const compare=(a,b)=>a===null||b===null?a===b:a.length===b.length&&Buffer.compare(a,b)===0;
for(const [p,previous,max,w] of [[0,0,2048,0],[379,0,2048,0],[380,0,2048,1024],[300,1024,2048,1024],[269,1024,2048,0],[799,1024,2048,1024],[800,1024,2048,2048],[700,2048,2048,2048],[639,2048,2048,1024],[900,0,1024,1024],[900,0,512,0],[NaN,0,2048,0]])equal(lod(p,previous,max),w);
const timings=[];
let nativeDifferences=0;
for(const regime of regimes){
 const atmosphere=sample(regime),snapshot=JSON.stringify(atmosphere);
 for(const family of families){
  const seed=seedFor(atmosphere,family),params={systemIdentity:'audit',planetId:'p',visualSeedUint32:seed,atmosphere};
  const low=legacy(params),same=legacy({...params,nativeSamplingHF3:true});
  ok(compare(low.albedoRgba,same.albedoRgba),'base remains identical');ok(compare(low.upperHazeRgba,same.upperHazeRgba),'haze base');
  const input={seed,atmosphere,width:1024};const start=performance.now(),high=native(input);const ms=performance.now()-start;
  ok(valid(input,high),'valid dimensions');ok(seam(high.albedoRgba,1024),'seam');ok(high.upperHazeRgba===null||seam(high.upperHazeRgba,1024),'haze seam');
  const a=measure(low.albedoRgba,256),b=measure(high.albedoRgba,1024);
  ok(Math.abs(a.zonal-b.zonal)<6,`${regime} ${family}: zonal ${a.zonal}/${b.zonal}`);
  ok(Math.abs(a.longitudinal-b.longitudinal)<6,`${regime} ${family}: longitudinal`);
  ok(Math.abs(a.perturbed-b.perturbed)<.13,`${regime} ${family}: cloud cover`);
  if(family==='SMOOTH'){ok(b.longitudinal<.01&&b.edges===0,'smooth stays smooth');}
  if(family==='STRONG_BANDS'||family==='TURBULENT'||family==='VORTICES'){
   const e=refError(low.albedoRgba,256,high.albedoRgba,1024);ok(e.changed>100,'native evaluation not mere interpolation');nativeDifferences+=e.changed;
  }
  if(['SMOOTH','STRONG_BANDS','TURBULENT','SMOOTH_STORM'].includes(family)){
   const hiInput={...input,width:2048},t0=performance.now(),ultra=native(hiInput),elapsed=performance.now()-t0;
   ok(valid(hiInput,ultra),'2048 data');ok(seam(ultra.albedoRgba,2048),'2048 seam');ok(ultra.upperHazeRgba===null||seam(ultra.upperHazeRgba,2048),'2048 haze seam');
   const c=measure(ultra.albedoRgba,2048);ok(Math.abs(b.zonal-c.zonal)<4&&Math.abs(b.longitudinal-c.longitudinal)<4,'1024/2048 shape');
   ok(elapsed<15000,'same timeout');timings.push({regime,family,ms1024:+ms.toFixed(1),ms2048:+elapsed.toFixed(1),bytes:bytes(ultra)});
  }
 }
 equal(JSON.stringify(atmosphere),snapshot);
}
const atmosphere=sample('GAS_GIANT'),input={seed:seedFor(atmosphere,'STRONG_BANDS'),atmosphere,width:2048};
const expected=await execute({kind:'gasvis',input});ok(expected.kind==='gasvis','actual worker core');
equal(transfers(expected).length,expected.atlas.upperHazeRgba?2:1);
const cache=new SurfaceResourceCache398(32*1024*1024,4);
const cacheKey=key(input);equal(key({...input,atmosphere:{...atmosphere}}),cacheKey);ok(key({...input,width:1024})!==cacheKey,'LOD identity');ok(key({...input,seed:input.seed+1})!==cacheKey,'seed identity');
ok(cache.put(cacheKey,expected.atlas,bytes(expected.atlas)),'cache');ok(cache.get(cacheKey)===expected.atlas,'reuse');ok(cache.stats().retainedBytes<=cache.stats().limitBytes,'budget');
const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');const fs=require('node:fs'),ts=require(workerData.ts);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);globalThis.addEventListener=(type,fn)=>parentPort.on('message',data=>fn({data}));globalThis.postMessage=(data,transfer)=>parentPort.postMessage(data,transfer);require(workerData.entry);`,{eval:true,workerData:{ts:require.resolve('typescript'),entry:path.resolve('src/app/presentation/environment/environment-parallel-398.worker.ts')}});
try{
 const actual=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Worker timeout')),15000);worker.once('error',e=>{clearTimeout(timeout);reject(e);});worker.once('message',r=>{clearTimeout(timeout);resolve(r);});worker.postMessage({id:42,job:{kind:'gasvis',input}});});
 equal(actual.id,42);ok(actual.result?.kind==='gasvis','real Worker entry');ok(valid(input,actual.result.atlas),'valid transfer');ok(compare(actual.result.atlas.albedoRgba,expected.atlas.albedoRgba),'all albedo bytes');ok(compare(actual.result.atlas.upperHazeRgba,expected.atlas.upperHazeRgba),'all haze bytes');
}finally{await worker.terminate();}
console.table(timings);console.log(`GASVIS.1-HF3: ${checks} comprobaciones; 36 combinaciones nativas a 1024, 12 a 2048, ${nativeDifferences} canales distintos de la interpolación, paridad Worker real. No prueba WebGL.`);
