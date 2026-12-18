import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const base='../src/app/presentation/',{surfaceGeologyProfile39,createSurfaceMineralSampler39}=require(base+'infrastructure/surface-global-geology-39.ts');
const {sampleVolsurf1,volsurf1Eligible,volsurf1Province,volsurf1Heat,volsurf1Weight}=require(base+'infrastructure/surface-volcanism-volsurf1.ts');
const {bindVolsurf1}=require(base+'infrastructure/surface-volcanism-material-volsurf1.ts');
const {createEnvironmentWorld396}=require(base+'environment/environment-world-396.ts'),{mapGrid396,mapPixels396,environmentRows396}=require(base+'environment/environment-map-396.ts');
const {surfaceDirection39}=require(base+'surface-scene/surface-coordinates-39.ts');
let checks=0;const check=(x,msg)=>{assert.ok(x,msg);checks++;};
const p=surfaceGeologyProfile39({identity:'volsurf-audit',variant:122,radiusEarth:1,activity01:.9,volcanism01:.95,ice01:0,liquid01:0,temperatureK:400,pressurePa:100,style:'volcanic',moon:false});
const dry={ice:0,desert:0,volcanic:1,liquid:0,relief:.5};
const rocky={...p,volcanicHostVOLSURF1:undefined};
check(volsurf1Eligible(p,new Uint8Array([3,6]),false),'eligible');check(!volsurf1Eligible(rocky,new Uint8Array([3,4]),false),'red is not lava');check(!volsurf1Eligible(p,new Uint8Array([6]),true),'moon unchanged');
check(volsurf1Province(null)===null,'unknown');check(volsurf1Heat({...p,volcanism01:.58})===0,'inactive');
for(const a of [{...dry,volcanic:0},{...dry,ice:1},{...dry,liquid:1}])check(sampleVolsurf1(rocky,a,1,0,0,.2)===null,'excluded');
const start=performance.now();let cones=0,vents=0,max=0;
for(let i=0;i<18000;i++){
 const lat=-.82+i%120*.013,lon=.23+Math.floor(i/120)*.009;
 const d=[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
 const s=sampleVolsurf1(p,dry,...d,.25);
 check(s&&Object.values(s).every(Number.isFinite),'finite');check(s.heightMeters>=0&&s.heightMeters<=2500,'bounded');
 check(s.province===1&&s.heat>0&&s.vent>=0&&s.vent<=1,'active province');
 const same=sampleVolsurf1(p,dry,...d,.25);check(JSON.stringify(s)===JSON.stringify(same),'repeat');
 const old=sampleVolsurf1({...p,volcanism01:.4},dry,...d,.25);check(old.heat===0,'ancient not glowing');
 if(s.heightMeters>20)cones++;if(s.vent>.25)vents++;max=Math.max(max,s.heightMeters);
}
const time=performance.now()-start;
check(cones>100&&vents>20&&max>100,'volcanic edifices and caldera floors');
const s=sampleVolsurf1(p,dry,1,0,0,.2);
for(const [clearance,boundary,dry] of [[0,1,true],[1,0,true],[1,1,false]])check(volsurf1Weight(s,clearance,boundary,dry)===0,'protected');
check(volsurf1Weight(s,1,1,true)===1,'material eligibility');
// Same orbital class mask used by global thematic map and local reconstruction.
const w=17,h=8,mask=Uint8Array.from({length:w*h},(_,i)=>i%w===0||i%w===w-1?6:i%w<7?6:i%w<11?3:2);
const atlas={width:w,height:h,surfaceClassMask:mask},minerals=createSurfaceMineralSampler39(atlas);
const facts={temperatureK:400,referenceInsolationEarth:1,tiltDegrees:0,pressurePa:100,gravity:9.8,radiusEarth:1,redistribution01:.5,eccentricity:0,spinHours:24,seasonalK:0,diurnalK:0,heatCapacity:1005,waterVapor01:0,persistentWater:false,liquidCoverage01:0,tidalHeating01:0,tides:[],rotation:'FREE',sourceCount:1,biology:null,surfaceLife:false,subsurfacePotential:null,pressureBasis:'MODELED'};
const world=createEnvironmentWorld396(facts,p,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas}}),grid=mapGrid396(world,64,32);
for(const g of grid.samples){const a=minerals(...surfaceDirection39(g)),province=volsurf1Province(a);check(g.volcanicProvince01===province,'map parity');check(g.lavaPotential01===province*volsurf1Heat(p),'heat parity');}
const raster=mapPixels396(grid,'volcanism');check(raster.available&&raster.minLabel==='0 %'&&raster.maxLabel==='100 %','map legend');
check(environmentRows396(world.sample(0,0)).some(r=>r.label.includes('Potencial de incandescencia')),'diagnostic');
check(!mapPixels396(mapGrid396(createEnvironmentWorld396(facts,p,null),8,4),'volcanism').available,'missing map unresolved');
// Exercise actual hook composition, no claim of GPU compilation.
const material={onBeforeCompile(shader){shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=nightMask;\n#include <opaque_fragment>');},customProgramCacheKey(){return 'prior';},needsUpdate:false};
bindVolsurf1(material);const first=material.onBeforeCompile;bindVolsurf1(material);check(first===material.onBeforeCompile,'single binding');
const shader={vertexShader:'#include <common>\n#include <begin_vertex>',fragmentShader:'#include <common>\n#include <roughnessmap_fragment>\n#include <emissivemap_fragment>\n#include <opaque_fragment>',uniforms:{}};
material.onBeforeCompile(shader,null);check(shader.fragmentShader.indexOf('outgoingLight*=nightMask')<shader.fragmentShader.indexOf('outgoingLight+=volsurfWeight'),'thermal independent of starlight');check(shader.vertexShader.includes('attribute vec4 volsurfContext'),'actual material binding');check(shader.fragmentShader.includes('totalEmissiveRadiance*=1.0-smoothstep(0.0,.72,volsurfWeight)'),'no double heat');
check(!/\bfloat\s+active\b/.test(shader.fragmentShader),'GLSL reserved identifier active must not be declared');
check(shader.fragmentShader.includes('float volsurfActivityFactor=smoothstep(.0,.24,volsurfHeat);'),'unchanged thermal activation gate');
console.log(`VOLSURF.1: ${checks} comprobaciones; ${cones} muestras con relieve eruptivo, ${vents} en zonas de caldera; máximo ${max.toFixed(1)} m; 18.000 muestras triples en ${time.toFixed(0)} ms (CPU; no WebGL).`);
// Exercise the real map Worker using its existing serializable atlas contract.
const {Worker}=await import('node:worker_threads');
const path=await import('node:path');
const {environmentInput398,restoreEnvironment398}=require(base+'environment/environment-parallel-398-core.ts');
const planet={planetId:'volsurf-worker',surfaceVisualVariantUint32:122,radiusEarth:1,opticalSurfaceGravityMetersPerSecondSquared:9.8,surface:{solidSurfaceAvailable:true,geologicalActivityIndex01:.9,volcanismIndex01:.95,surfaceIceCoverageFraction01:0,surfaceLiquidWaterCoverageFraction01:0,retainedSurfacePressurePascal:100,meanSurfaceTemperatureKelvin:400},giantAtmosphere:null,surfaceStyle:'volcanic'};
const input=environmentInput398(facts,planet,undefined,{userData:{genesisSolidSurfaceSourceVISSURF1:atlas}}),direct=restoreEnvironment398(input);
const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');const fs=require('node:fs'),ts=require(workerData.ts);require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);globalThis.addEventListener=(type,fn)=>parentPort.on('message',data=>fn({data}));globalThis.postMessage=(data,transfer)=>parentPort.postMessage(data,transfer);require(workerData.entry);`,{eval:true,workerData:{ts:require.resolve('typescript'),entry:path.resolve('src/app/presentation/environment/environment-parallel-398.worker.ts')}});
try{
 const result=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(new Error('Worker timeout')),15000);worker.once('error',e=>{clearTimeout(timeout);reject(e);});worker.once('message',r=>{clearTimeout(timeout);resolve(r.result);});worker.postMessage({id:1,job:{kind:'map',input}});});
 check(result?.kind==='map','real map worker');assert.deepEqual(result.rasters.volcanism,mapPixels396(mapGrid396(direct),'volcanism'));checks++;
}finally{await worker.terminate();}
console.log(`VOLSURF.1 total: ${checks} comprobaciones; mapa volcánico 256 × 128 idéntico en Worker real de Node y generación directa.`);
