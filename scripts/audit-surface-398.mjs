import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {Worker} from 'node:worker_threads';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const root='../src/app/presentation/',{terrainPlan398,useCoarse398}=require(root+'infrastructure/surface-chunks-398.ts'),{surfaceTerrainLayout39,surfaceTerrainIndices39}=require(root+'infrastructure/surface-terrain-detail-39.ts'),{SurfaceResourceCache398}=require(root+'infrastructure/surface-resource-cache-398.ts'),{executeEnvironment398}=require(root+'environment/environment-parallel-398-core.ts');
let checks=0;const check=(v,msg)=>{assert.ok(v,msg);checks++;};
const layout=surfaceTerrainLayout39(Array.from({length:90},(_,i)=>(i+1)*2),52,64),positions=new Float32Array(layout.vertexCount*3);
for(const r of layout.rings)for(let j=0;j<r.sectors;j++){const a=j*Math.PI*2/r.sectors,i=(r.offset+j)*3;positions[i]=r.radius*Math.cos(a);positions[i+2]=r.radius*Math.sin(a);positions[i+1]=positions[i]*.05+positions[i+2]*.03;}
const indices=Uint32Array.from(surfaceTerrainIndices39(layout)),input={positions,indices,layout,coarseAllowed:true,attributes:[]};
const plan=terrainPlan398(input);const triples=a=>{const out=[];for(let i=0;i<a.length;i+=3)out.push(`${a[i]},${a[i+1]},${a[i+2]}`);return out.sort();};
assert.deepEqual(triples(indices),plan.bands.flatMap(b=>b.fine.flatMap(c=>triples(c.indices))).sort());checks++;
const boundary=arrays=>{const edges=new Map();for(const a of arrays)for(let i=0;i<a.length;i+=3)for(let j=0;j<3;j++){const x=a[i+j],y=a[i+(j+1)%3],k=x<y?`${x}:${y}`:`${y}:${x}`;edges.set(k,(edges.get(k)||0)+1);}return [...edges].filter(([,n])=>n===1).map(([k])=>k).sort();};
check(plan.bands.some(b=>b.coarse),'coarse band');for(const b of plan.bands)if(b.coarse){assert.deepEqual(boundary(b.fine.map(c=>c.indices)),boundary([b.coarse.indices]));checks++;check(b.error<.001,'planar interpolation');}
check(terrainPlan398({...input,coarseAllowed:false}).bands.every(b=>!b.coarse),'protected geography');
const reversed=Uint32Array.from(indices);reversed.set(indices.slice(3,6),0);reversed.set(indices.slice(0,3),3);const refined=terrainPlan398({...input,indices:reversed});assert.deepEqual(triples(indices),refined.bands.flatMap(b=>b.fine.flatMap(c=>triples(c.indices))).sort());checks++;check(refined.bands.every(b=>!b.coarse),'noncanonical fallback');
check(useCoarse398(false,.3,101,1)&&!useCoarse398(false,.4,101,1)&&useCoarse398(true,.4,80,1)&&!useCoarse398(true,.6,80,1),'hysteresis');
const cache=new SurfaceResourceCache398(16,2),a=new Uint8Array(8);cache.put('a',a,8);cache.put('b',new Uint8Array(8),8);check(cache.get('a')===a,'hit');cache.put('c',new Uint8Array(8),8);check(cache.get('b')===undefined&&cache.stats().retainedBytes===16,'LRU');check(a.byteLength===8,'active reference');check(!cache.put('large',new Uint8Array(17),17),'budget');
const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');const fs=require('node:fs'),ts=require(workerData.ts);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);globalThis.addEventListener=(type,fn)=>parentPort.on('message',data=>fn({data}));globalThis.postMessage=(data,transfer)=>parentPort.postMessage(data,transfer);require(workerData.entry);`,{eval:true,workerData:{ts:require.resolve('typescript'),entry:path.resolve('src/app/presentation/environment/environment-parallel-398.worker.ts')}});
try{let id=0;for(const job of [{kind:'terrain',input},{kind:'material',seed:123,moon:false}]){const expected=await executeEnvironment398(job),actual=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(new Error('Worker timeout')),15000);worker.once('error',reject);worker.once('message',r=>{clearTimeout(timer);resolve(r.result);});worker.postMessage({id:++id,job});});assert.deepEqual(actual,expected);checks++;}}finally{await worker.terminate();}
console.log(`39.8: ${checks} comprobaciones; ${plan.triangles} triángulos canónicos; ${plan.bands.length} bandas; Worker real de Node: paridad de terreno y materiales.`);
