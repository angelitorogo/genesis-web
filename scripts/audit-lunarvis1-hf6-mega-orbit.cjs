'use strict';
// CPU verification of the actual shared planner, sky ruler and view contracts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../src/app/presentation');let checks=0;
function ok(v,msg){assert.ok(v,msg);checks++;}function eq(a,b){assert.deepEqual(a,b);checks++;}
const cache=new Map();
function load(file){file=path.resolve(root,file);if(cache.has(file))return cache.get(file);const source=fs.readFileSync(file,'utf8');const r=ts.transpileModule(source,{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true}});eq(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);const m={exports:{}};cache.set(file,m.exports);new Function('module','exports','require',r.outputText)(m,m.exports,n=>n==='three'?{}:load(path.resolve(path.dirname(file),n+'.ts')));return m.exports;}
const {colonialHubExteriorOrbitHF6:exterior,buildColonialHubPlanHF5:plan}=load('system/system-scene-colonial-hub-plan-hf5.ts');
const {viscorbLocalOrbitLayoutV1:layout,lunarvisNativeOrbit:native,viscorbMoonOrbitPresentationScaleV1:scale}=load('system/viscorb-local-orbit-projection.ts');
const {megaSurfaceOrbitRadiusHF6:sky}=load('infrastructure/colsurf-megastation-hf5.ts');
const manifest={satellites:[],stations:[],rings:[{orbitRadiusPlanetRadii:3}]};const ruler=6371/149597870.7;
for(const style of ['rocky','oceanic','icy','volcanic','gaseous'])for(const host of [.2,1,3,10])for(const hostScene of [.03,.2,1])for(const far of [30,100,300,1200])for(const e of [0,.15,.45]){
 const p={id:'p',radiusScene:hostScene,physicalRadiusEarthCOLVIS1:host,surfaceStyle:style,specialPresentation:{rings:{outerRadiusPlanetRadii:2}}};
 const nativeAxes=[8,far],axes=[3*hostScene,7.245*hostScene];
 const moons=nativeAxes.map((a,i)=>({id:'m'+i,hostPlanetId:'p',orbitId:'m'+i,radiusScene:hostScene*.02*(i+1),visualPresentation:{sourceRadiusEarth:host*.01*(i+1)}}));
 const orbits=axes.map((a,i)=>({id:'m'+i,semiMajorScene:a,focusOffsetScene:a*e,linearScenePerAu:a/(nativeAxes[i]*host*ruler)}));
 const snap={moons,orbits,visualDysonPlans:[{natalPlanetId:'p',tier:'VERY_ADVANCED',founderSpeciesId:'s',design:{style:'HUMANOID',structure:'RING'}}]};
 const old=2*7.245, r=exterior(snap,p,old), actual=plan(snap,p,42,manifest);
 const nativeMoons=orbits.map((o,i)=>native(o.semiMajorScene,o.focusOffsetScene,o.linearScenePerAu,host,moons[i].visualPresentation.sourceRadiusEarth));
 const global=Math.max(...orbits.map((o,i)=>(o.semiMajorScene+o.focusOffsetScene+moons[i].radiusScene)/hostScene));
 const local=layout(nativeMoons,2,style==='gaseous'?undefined:host);
 const visual=orbits.map((o,i)=>({periapsisPlanetRadii:(o.semiMajorScene-o.focusOffsetScene)/hostScene,apoapsisPlanetRadii:(o.semiMajorScene+o.focusOffsetScene)/hostScene,radiusEarth:moons[i].visualPresentation.sourceRadiusEarth}));
 const lv=layout(visual,2);const localOuter=local.solidHostRadiusEarthLunarvis1!==undefined?local.outermostRadiusScene/local.planetRadius:Math.max(...visual.map((m,i)=>m.apoapsisPlanetRadii*Math.max(.12,Math.min(6,scale(lv)))+moons[i].radiusScene/hostScene*5.1));
 const nativeOuter=Math.max(...nativeMoons.map(m=>m.apoapsisPlanetRadii+m.radiusEarth/host));
 ok(r.sceneRadius>=old);ok(r.sceneRadius>=1.5*global-1e-9);ok(r.sceneRadius>=1.5*localOuter-1e-9);ok(r.sceneRadius>=1.5*local.outermostRadiusScene/local.planetRadius-1e-9);
 ok(r.surfaceRadius>=1.5*nativeOuter-1e-9);eq(actual.orbitRadiusPlanetRadii,r.sceneRadius);eq(actual.surfaceOrbitRadiusPlanetRadiiHF6,r.surfaceRadius);eq(actual,plan(snap,p,42,manifest));
 const model=nativeMoons.map(m=>({orbit:{apoapsisPlanetRadii:m.apoapsisPlanetRadii},radiusEarth:m.radiusEarth}));
 ok(sky(actual,model,host)>=1.5*nativeOuter-1e-9);ok(sky(actual,model.slice(0,1),host)>=r.surfaceRadius);ok(sky(actual,[],host)>=r.surfaceRadius);
 const s1=((Math.imul((42^0x51f15e1d)>>>0,0x7feb352d)>>>0)/4294967295),s2=((Math.imul((42^0x12d4a391)>>>0,0x846ca68b)>>>0)/4294967295);
 ok(Math.abs(actual.angularSpeedRadiansPerDay-((s1<.5?-1:1)*(.035+.02*s2))/Math.max(6,old*.75))<1e-12);
}
const p={id:'p',radiusScene:1};eq(exterior({moons:[],orbits:[]},p,10),{sceneRadius:10,surfaceRadius:10,outerRatio:1.5});
const preview=fs.readFileSync(path.join(root,'scientific-body-preview/scientific-body-preview.ts'),'utf8'),scene=fs.readFileSync(path.join(root,'system/system-scene.ts'),'utf8');
ok(preview.includes('const orbitRadius=plan.orbitRadiusPlanetRadii*anchor.radius;'));ok(!preview.includes('Math.min(plan.orbitRadiusPlanetRadii*anchor.radius,4.85)'));ok(preview.includes('megaSurfaceOrbitRadiusHF6(mega.plan,this.lunarModelsHF11R3(),planet.radiusEarth)'));ok(preview.includes('megaOrbitHF5(mega.plan,days,axial,radiusHF6)'));ok(scene.includes('return buildColonialHubPlanHF5(this.currentSnapshot,planet,seed,manifest);'));ok(scene.includes('colonialHubPlanVISCIV7.orbitRadiusPlanetRadii,'));
for(const source of [preview,scene])eq(ts.transpileModule(source,{reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true}}).diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
console.log(`PASS GENESIS LUNARVIS.1-HF6: ${checks} comprobaciones CPU y de contratos; sin WebGL.`);
