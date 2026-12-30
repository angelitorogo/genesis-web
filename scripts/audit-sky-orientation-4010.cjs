'use strict';
/** Executes the production calendar + geometry without Angular or WebGL. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0,file);new Function('module','exports','require',out.outputText)(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const C=load('src/app/presentation/scientific-body-preview/sky-calendar-409.ts');
const S=load('src/app/presentation/scientific-body-preview/sky-events-surface-407.ts');
const E=load('src/app/simulation/astronomy/sky-events-407.ts');
const K=load('src/app/simulation/astronomy/sky-clock-407.ts');
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
let n=0;const ok=(x,m)=>{assert.ok(x,m);n++};const eq=(a,b)=>{assert.deepEqual(a,b);n++};const close=(a,b,tol=1e-6)=>ok(Number.isFinite(a)&&Math.abs(a-b)<tol,`${a} != ${b}`);
const spin={source:'PLANET_19_3',rotationPeriodHours:24,axialTiltDegrees:23,isRetrograde:false,isSynchronized:false,epochPhaseDegrees:0};
const motion={id:'orbit',semiMajorAxisAu:1,eccentricity:.1,periodDays:365,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const inner={...motion,id:'inner',semiMajorAxisAu:.42,eccentricity:0,periodDays:100};
const host={id:'host',kind:'planet',title:'Anfitrión',orbitId:'planet-orbit',orbitalHomeStarIds:['A'],motionContributions:[{motionId:'orbit',scale:1,presentationTimeScale:24}],physicalRadiusEarthCOLVIS1:1,surfaceStyle:'rocky',colorHex:'#777777'};
const target={...host,id:'inner',title:'Interior',motionContributions:[{motionId:'inner',scale:1}],physicalRadiusEarthCOLVIS1:1};
const star={id:'A',kind:'star',title:'Estrella A',sourceLuminositySolar:1,sourceRadiusSolar:.8,motionContributions:[]};
const basis={x:{x:1,y:0,z:0},y:{x:0,y:1,z:0},z:{x:0,y:0,z:1}};
const m1={moonOrdinal:1,radiusEarth:.25,orbit:{semiMajorAxisPlanetRadii:20,orbitalPeriodDays:10,eccentricity:.05,rotationDegrees:0,inclinationDegrees:0,epochMeanAnomalyDegrees:0},spin:{...spin,source:'MOON_21_4',rotationPeriodHours:12,axialTiltDegrees:null,isRetrograde:null,isSynchronized:false}};
const m2={...m1,moonOrdinal:2,orbit:{...m1.orbit,semiMajorAxisPlanetRadii:40,orbitalPeriodDays:23,epochMeanAnomalyDegrees:73}};
const fixture={snapshot:{stars:[star],planets:[host,target],motions:[motion,inner],orbits:[{id:'planet-orbit',kind:'planetary',motionId:'orbit'}]},planet:{planetId:'host',radiusEarth:1,spin},moon:null,moons:[m1,m2],day:.1,starId:'A',moonId:'1',secondMoonId409:'2',planetId409:'inner',references:[{x:-1,y:0,z:0,weight01:1,sourceStarId:'A'}],orientation:basis,bodyBasis:basis,observerBody:{x:1,y:0,z:0},observerUp:{x:1,y:0,z:0}};

const A=load('src/app/presentation/scientific-body-preview/sky-orientation-4010.ts');
for(const lat of [-90,-80,-45,0,45,80,90])for(const lon of [-180,-90,0,90,179]){
 const f=G.skyFrame402(lat,lon);close(A.compass4010(f.up,f).elevation,90);eq(A.compass4010(f.up,f).azimuth,null);
 if(f.north){close(A.compass4010(f.north,f).azimuth,0);close(A.compass4010(f.east,f).azimuth,90);close(A.compass4010(G.skyScale402(f.north,-1),f).azimuth,180);close(A.compass4010(G.skyScale402(f.east,-1),f).azimuth,270);}else eq(A.compass4010({x:1,y:0,z:0},f).azimuth,null);
}
const a={key:'a',name:'Estrella A',x:50,y:50},b={...a,key:'b'};eq(A.layoutLabels4010([a,b],900,600,'b'),[b]);eq(A.layoutLabels4010([{...a,x:0}],900,600,null),[]);
close(A.phase4010({x:1,y:0,z:0},10,{x:-1,y:0,z:0},100),1);close(A.phase4010({x:1,y:0,z:0},10,{x:1,y:0,z:0},100),0);eq(A.phase4010({x:1,y:0,z:0},NaN,{x:1,y:0,z:0},100),null);
const before=JSON.stringify(fixture);
for(const target of [{kind:'star',id:'A'},{kind:'moon',id:'1'},{kind:'planet',id:'inner'}]){const tr=A.apparentTrack4010(fixture,target);ok(tr,JSON.stringify(target));eq(tr.samples.length,97);close(tr.days,1);for(const v of tr.samples)if(v){close(Math.hypot(v.x,v.y,v.z),1);ok(v.x>=-1e-10);}}
eq(A.apparentTrack4010(fixture,{kind:'moon',id:'ausente'}),null);eq(A.apparentTrack4010(fixture,{kind:'mega',id:'1'}),null);eq(JSON.stringify(fixture),before);
const preview=path.join(root,'src/app/presentation/scientific-body-preview');
const infra=path.join(root,'src/app/presentation/infrastructure');
for(const f of [path.join(preview,'scientific-body-preview.ts'),path.join(preview,'sky-orientation-4010.ts'),path.join(preview,'sky-orientation-4010.spec.ts'),path.join(infra,'colsurf-n1-local-night.ts'),path.join(infra,'colsurf-n1-local-night.spec.ts')]){
  const diagnostics=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,experimentalDecorators:true},reportDiagnostics:true}).diagnostics;eq(diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
}
const ui=fs.readFileSync(path.join(preview,'scientific-body-preview.ts'),'utf8'),html=fs.readFileSync(path.join(preview,'scientific-body-preview.html'),'utf8'),css=['scientific-body-preview.scss','scientific-body-preview-sky.scss','scientific-body-preview-surface-controls.scss'].map(file=>fs.readFileSync(path.join(preview,file),'utf8')).join(''),night=fs.readFileSync(path.join(infra,'colsurf-n1-local-night.ts'),'utf8');
for(const mode of ['compassOpen4010','labelsOpen4010','tracksOpen4010'])ok(ui.includes(`readonly ${mode}=signal(false)`));
ok(ui.includes('this.resetOrientation4010();this.closeSkyPanel401()'));ok(ui.includes('systemSceneMoonFicheRoute'));ok(ui.includes('systemScenePlanetFicheRoute'));ok(ui.includes('this.updateOrientation4010()'));ok(ui.includes('this.pickSky4010(event.clientX,event.clientY)'));ok(night.includes('if(centresEnabled4010)'));ok(night.includes('enableSkyCentres4010:'));ok(html.includes('TRAYECTORIAS CELESTES'));ok(html.includes('BRÚJULA'));ok(html.includes('ETIQUETAS CELESTES'));ok(html.includes('target="_blank"'));ok(css.includes('pointer-events:none;z-index:1'));
console.log(`GENESIS 40.10: ${n} comprobaciones CPU, sintaxis y contratos superadas.`);
