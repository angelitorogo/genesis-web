'use strict';
// CPU regression: execute actual fiche frame branch and capture/restore methods.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),base=path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview');
const source=fs.readFileSync(base+'.ts','utf8'),ast=ts.createSourceFile(base+'.ts',source,ts.ScriptTarget.Latest,true);
const cls=ast.statements.find(n=>ts.isClassDeclaration(n)&&n.name?.text==='ScientificBodyPreview');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++},near=(a,b)=>{assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);checks++};
function compile(s){const r=ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);return r.outputText;}
const old=require.extensions['.ts'];require.extensions['.ts']=(m,f)=>m._compile(compile(fs.readFileSync(f,'utf8')),f);
try{
 const {SkyClock407}=require(path.join(root,'src/app/simulation/astronomy/sky-clock-407.ts'));
 const declaration=ast.statements.find(n=>ts.isFunctionDeclaration(n)&&n.name?.text==='scientificBodyPreviewAnimationStepV1');
 const step=new Function(compile(declaration.getText(ast).replace(/^export /,''))+';return scientificBodyPreviewAnimationStepV1;')();
 const method=name=>cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)===name);
 const {colsurfN1R3FallbackOrbitalRate}=require(path.join(root,'src/app/presentation/infrastructure/colsurf-n1r3-sky-cadence.ts'));
 const bindings={colsurfN1R3FallbackOrbitalRate,ScientificBodyPreviewKind:{PLANET:'PLANET',MOON:'MOON'},scientificBodyPreviewAnimationStepV1:step,isPlatformBrowser:()=>false,performance:{now:()=>1000}};
 const extract=name=>{const m=method(name);return new Function(...Object.keys(bindings),compile(`function f(${m.parameters.map(p=>p.getText(ast)).join(',')}) ${m.body.getText(ast)}`)+';return f;')(...Object.values(bindings));};
 const animation=method('startAnimation').getText(ast);
 const begin=animation.indexOf('const isPlanetaryPreview ='),end=animation.indexOf("opening403?.detailStep403('orbitAndClock')",begin);
 assert.ok(begin>=0&&end>begin);
 const frame=new Function(...Object.keys(bindings),compile('function frame(timestampMs,wallElapsedSeconds,elapsedRealSeconds){'+animation.slice(begin,end)+'}')+';return frame;')(...Object.values(bindings));
 const sig=v=>Object.assign(()=>v,{set:n=>{v=n},update:fn=>{v=fn(v)}});
 const vector=v=>({v,clone(){return vector(this.v)},copy(other){this.v=other.v;return this}});
 function fixture(kind,playing,clock){
  const camera={v:2,clone(){return {...this}},copy(other){this.v=other.v},updateProjectionMatrix(){},updateMatrixWorld(){}};
  const c={model:{kind,spinPlaybackDaysPerRealSecond:.25},root:{position:vector(3),quaternion:vector(4),rotation:{y:0},updateMatrixWorld(){}},camera,cameraDistance:5,platformId:'server',autoRotate:sig(playing),colonyInspectionIndexCOLVIS2:sig(null),colonyAnimationPausedN2:sig(false),skyTimeMode401:sig('INSPECTION'),colonySpeedIndexHF12:sig(0),colonyTimeDirectionHF15:sig(1),localSpinSimulationDay:12,localSimulationDay:34,localDaysPerRealSecond:.1,localMoonBindings:[{}],localSpinBindings:[{}],colonyMoonOrbitsN1:[],colonySkyCadenceN1:null,colonyClockBoundaryHF12:false,colonySkyElapsedRealSecondsN1:0,visualClock407:clock,localOrbitEpochSimulationDay:10,pointerId:null,surfaceOrbitalReturn39:null,surfaceOrbitalPlaceholderHeight39:sig(0),lunarEntryPhasesHF11R3:new Map([[1,{clock:10,day:11}]]),lunarPhaseOffsetsHF11R3:new Map([[1,.25]]),colonyBodySpinOffsetsHF11R1:new Map([['spin',.5]]),syncVisualClock407(){this.syncs++},syncs:0,updateLocalOrbitalDynamics(){},updateLocalSpinDynamics(){},lastAnimationTimestampMs:55};
  for(const name of ['captureSurfaceOrbitalReturn39','restoreSurfaceOrbitalReturn39','toggleAutoRotate','applyVisualDay407'])c[name]=extract(name);return c;
 }
 for(const kind of ['PLANET','MOON'])for(const mode of ['PHYSICAL','INSPECTION'])for(const speed of [.1,1,5,720,2880])for(const direction of [1,-1])for(const paused of [true,false])for(const playing of [true,false]){
  const clock=new SkyClock407(100,.3);clock.configure({mode,factor:speed,direction,paused},0);let reads=0;const read=clock.read.bind(clock);clock.read=t=>{reads++;return read(t)};
  const c=fixture(kind,playing,clock);
  for(let i=1;i<=60;i++)frame.call(c,i*1000/60,1/60,1/60);
  near(c.localSpinSimulationDay,12+(playing?.25:0));near(c.localSimulationDay,34+(playing?.1:0));eq(reads,0);eq(c.syncs,0);
  c.toggleAutoRotate();const spin=c.localSpinSimulationDay,orbit=c.localSimulationDay;
  frame.call(c,1020,.02,.02);near(c.localSpinSimulationDay,spin+(playing?0:.005));near(c.localSimulationDay,orbit+(playing?0:.002));eq(reads,0);
  const previous=[c.localSpinSimulationDay,c.localSimulationDay,c.autoRotate()];
  c.captureSurfaceOrbitalReturn39();c.colonyInspectionIndexCOLVIS2.set(0);c.autoRotate.set(false);c.colonyAnimationPausedN2.set(paused);
  frame.call(c,1040,.02,.02);eq(reads,1);eq(c.syncs,1);eq(c.localSimulationDay,read(1040));
  c.root.position.v=99;c.root.quaternion.v=88;c.camera.v=77;c.cameraDistance=33;c.lunarPhaseOffsetsHF11R3.set(1,7);c.colonyInspectionIndexCOLVIS2.set(null);
  eq(c.restoreSurfaceOrbitalReturn39(),true);eq([c.localSpinSimulationDay,c.localSimulationDay,c.autoRotate()],previous);eq(c.root.position.v,3);eq(c.root.quaternion.v,4);eq(c.camera.v,2);eq(c.cameraDistance,5);eq(c.lunarPhaseOffsetsHF11R3.get(1),.25);eq(c.lastAnimationTimestampMs,null);eq(reads,1);
  c.applyVisualDay407(999);eq(c.localSimulationDay,previous[1]);
  c.captureSurfaceOrbitalReturn39(false);c.camera.v=99;c.localSimulationDay=200;eq(c.restoreSurfaceOrbitalReturn39(),false);eq(c.camera.v,99);eq(c.localSimulationDay,previous[1]);
 }
 const enter=method('inspectColonyCOLVIS2').getText(ast);assert.ok(enter.indexOf('captureSurfaceOrbitalReturn39(')<enter.indexOf('visualClock407.read('));checks++;
 const css=fs.readFileSync(base+'.scss','utf8'),html=fs.readFileSync(base+'.html','utf8');assert.ok(html.includes('scientific-preview__surface-coordinate39 scientific-preview__surface-colonies39'));checks++;assert.ok(/\.scientific-preview__surface-colonies39\{[^}]*align-self:flex-end/.test(css));checks++;
 compile(source);
 console.log(`PASS GENESIS 40.7-HF11: ${checks} comprobaciones CPU (fotogramas reales extraídos, reloj compartido, pausa propia, retorno y estilos).`);
}finally{if(old)require.extensions['.ts']=old;else delete require.extensions['.ts'];}
