'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const p='src/app/presentation/',sys=p+'system/',infra=p+'infrastructure/',preview=p+'scientific-body-preview/';
let count=0;const eq=(a,b)=>{assert.deepEqual(a,b);count++},ok=(a,m)=>{assert.ok(a,m);count++};
const read=f=>fs.readFileSync(f,'utf8');
function compile(f){const r=ts.transpileModule(read(f),{fileName:f,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true}});eq((r.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return r.outputText;}
function load(f){const mod={exports:{}};new Function('module','exports','require',compile(f))(mod,mod.exports,n=>{if(n==='three')return {};if(n==='./viscorb-local-orbit-projection')return load(sys+'viscorb-local-orbit-projection.ts');throw Error(n)});return mod.exports;}
const {buildColonialHubPlanHF5:plan}=load(sys+'system-scene-colonial-hub-plan-hf5.ts');
const {megaOpticalAngleHF5:angle}=load(infra+'colsurf-megastation-hf5.ts');
const planet={id:'p',radiusScene:2},manifest={satellites:[{orbitRadiusPlanetRadii:3}],stations:[{orbitRadiusPlanetRadii:4}],rings:[{orbitRadiusPlanetRadii:5}]};
const snapshot={visualDysonPlans:[{natalPlanetId:'p',tier:'VERY_ADVANCED',founderSpeciesId:'s',design:{style:'HUMANOID',structure:'RING'}}],moons:[{hostPlanetId:'p',orbitId:'m'}],orbits:[{id:'m',semiMajorScene:30}]};
eq(plan(null,planet,1,manifest),null);eq(plan(snapshot,{...planet,id:'other'},1,manifest),null);eq(plan({...snapshot,visualDysonPlans:[{...snapshot.visualDysonPlans[0],tier:'ADVANCED'}]},planet,1,manifest),null);
for(let seed=0;seed<256;seed++){const h=plan(snapshot,planet,seed,manifest);eq(h,plan(snapshot,planet,seed,manifest));eq(h.id,'p:colonial-hub');eq(h.orbitRadiusPlanetRadii,30);eq(h.stationScaleScene,.48);ok(Number.isFinite(h.angularSpeedRadiansPerDay));eq(plan({...snapshot,moons:[]},planet,seed,manifest).orbitRadiusPlanetRadii,15);}
for(const height of [390,768,900,1440])for(const fov of [30,45,60,90])for(const radius of [.001,.01,.1,1]){let prev=Infinity;for(const distance of [2,5,10,50,100,1000,10000]){const a=angle(radius,distance,fov,height);ok(a<=prev+1e-12);ok(a>=Math.asin(radius/distance));ok(a>=Math.atan(3.5*Math.tan(fov*Math.PI/360)/height));prev=a;}}
eq(angle(1,1,60,720),0);eq(angle(1,NaN,60,720),0);
const fiche=read(preview+'scientific-body-preview.ts'),sky=read(infra+'colsurf-n1-local-night.ts'),html=read(preview+'scientific-body-preview.html'),source=read(preview+'dyson-colony-sky-source.ts');
for(const [s,t] of [[fiche,'buildColonialHubPlanHF5(snapshot,body,seed,manifest)'],[fiche,'megaOrbitHF5(mega.plan,days,axial,radiusHF6)'],[fiche,'this.colonyProjectedMoonsN2=moons;'],[fiche,'colonyMoonFollowLabelHF5'],[fiche,'this.disposeFicheMegaHF5()'],[sky,'hf9BindLunarMaterial(root,false,true)'],[sky,'skyDraws.push({id:megaHF5.id'],[sky,'disposeMegaHF5()'],[html,'CENTRAR EN MEGAESTACIÓN'],[html,'ENCUADRAR MEGAESTACIÓN'],[source,'if(obsolete)return'],[source,'value.context===context()']])ok(s.includes(t),t);
for(const f of [sys+'system-scene.ts',infra+'colsurf-n1-local-night.ts',infra+'colsurf-n2-hf9-lunar-material.ts',preview+'scientific-body-preview.ts',preview+'dyson-colony-sky-source.ts'])compile(f);
console.log(`PASS LUNARVIS.1-HF5: ${count} comprobaciones CPU y de contratos; sin certificación Angular/WebGL.`);
