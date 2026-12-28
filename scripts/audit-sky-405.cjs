'use strict';
/** Numerics and production spin consumer, with CPU doubles; no WebGL claim. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();
function transpile(source,file){const result=ts.transpileModule(source,{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(result.diagnostics?.length??0,0,file);return result.outputText;}
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const module={exports:{}};cache.set(file,module.exports);new Function('module','exports','require',transpile(fs.readFileSync(file,'utf8'),file))(module,module.exports,id=>load(path.resolve(path.dirname(file),id+'.ts')));return module.exports;}
const A=load('src/app/simulation/astronomy/sky-host-405.ts'),O=load('src/app/simulation/orbital/system-orbital-motion-engine.ts').SystemOrbitalMotionEngine;
const H=load('src/app/presentation/infrastructure/colsurf-n2-hf11r3-astronomy.ts'),L=load('src/app/presentation/infrastructure/colsurf-n2-hf9-lunar-light.ts');
const G=load('src/app/simulation/astronomy/sky-geometry-402.ts');
const v=(x,y,z)=>({x,y,z}),tau=2*Math.PI;
let n=0;const check=(x,msg)=>{assert.ok(x,msg);n++;};const close=(a,b,tol=1e-9)=>check(Math.abs(a-b)<=tol,`${a} != ${b}`);const angle=(a,b)=>close(A.skySigned405(a-b),0);
const motion={id:'moon',semiMajorAxisAu:12,eccentricity:.25,periodDays:8,rotationDegrees:21,inclinationDegrees:0,epochMeanAnomalyDegrees:0};
const spin={rotationPeriodHours:192,axialTiltDegrees:null,isRetrograde:null,isSynchronized:true};
const position=(m,t)=>{const p=O.positionAtSimulationDay(m,t);return v(p.xAu,p.yAu,p.zAu);};
for(const e of [0,.001,.02,.08,.2,.4,.7])for(const inc of [0,5,30,80,120,180])for(const rot of [0,37,220]){
  const m={...motion,eccentricity:e,inclinationDegrees:inc,rotationDegrees:rot};const r=A.skyRotation405(spin,'moon',8,m);check(r?.sign===(inc>90?1:-1),'Sentido del plano');
  for(let k=-40;k<=40;k++){
    const day=k/10;
    const l=A.skyOpticalLibration405(m,day);check(l!==null&&Number.isFinite(l),'Libración resuelta');
    close(l,-A.skyOpticalLibration405(m,-day));close(l,A.skyOpticalLibration405(m,day+8));
    if(e===0)close(l,0);
    // Equivalence against a separate analytic Kepler reference (not renderer scale).
    const mean=tau*day/8;let E=mean;for(let i=0;i<30;i++)E-=(E-e*Math.sin(E)-mean)/(1-e*Math.cos(E));
    const truth=2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2));
    close(l,A.skySigned405(truth-mean),2e-8);
    angle(A.skyMeanSpin405(r,day+8),A.skyMeanSpin405(r,day));
    if(inc===0){const meanSpin=A.skyMeanSpin405(r,day),locked=H.hf11r3SynchronousSpin(0,position(m,0),position(m,day),0);angle(meanSpin-locked,l);}
  }
}
check(A.skyRotation405(spin,'moon',8,{inclinationDegrees:90,rotationDegrees:0})===null,'Eje polar no resuelto');
check(A.skyRotation405({...spin,rotationPeriodHours:null},'moon',8)===null,'Sin período');
check(A.skyRotation405({...spin,rotationPeriodHours:128},'moon',8)===null,'1:1 inconsistente');
for(const ratio of [1,1.5,2,2.5,3,.5,1.237])for(const sense of [null,false,true]){
  const r=A.skyRotation405({...spin,isSynchronized:false,isRetrograde:sense,rotationPeriodHours:192/ratio},'moon',8,motion);check(r.regime==='INDEPENDENT','No se inventa bloqueo');close(r.turnsPerOrbit,ratio);check(r.directionResolved===(sense!==null),'Sentido desconocido explícito');check(r.sign===(sense===false?-1:1),'Convención de giro');if(sense===true)check(r.candidate===null,'No resonancia prograda ficticia');
}
for(let i=0;i<=720;i++){
  const a=i*Math.PI/360,observer=v(1,0,0),direction=v(Math.cos(a),Math.sin(a),0);
  for(const transmission of [0,.25,1]){
    const phase=A.skyHostPhase405(observer,{direction,gain:transmission,transmission});close(phase.fraction01,L.hf9PhaseFraction(observer,direction));close(phase.fraction01,(1+Math.cos(a))/2);close(phase.transmission01,transmission);
  }
}
const hostPhases=[v(1,0,0),v(0,1,0),v(-1,0,0)].map((direction,i)=>A.skyHostPhase405(v(1,0,0),{direction,transmission:i===0?0:1,gain:i===0?0:1}));check(hostPhases[0].fraction01===1&&hostPhases[0].gain===0&&hostPhases[1].fraction01===.5&&hostPhases[2].fraction01===0,'Fases separadas de eclipse');
// Exercise actual production dispatch, with real HF11R3 and physical engine.
const filename='src/app/presentation/scientific-body-preview/scientific-body-preview.ts',source=fs.readFileSync(path.join(root,filename),'utf8'),ast=ts.createSourceFile(filename,source,ts.ScriptTarget.Latest,true);
const cls=ast.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='ScientificBodyPreview');const method=name=>cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(ast)===name).getText(ast);
const Harness=new Function('skyRotation405','skyMeanSpin405','skyReconcileSpin405',transpile('class Harness {\n'+method('displaySpinRadians')+'\n}',filename)+'\nreturn Harness;')(A.skyRotation405,A.skyMeanSpin405,A.skyReconcileSpin405);
for(const e of [0,.15,.35]){
  const m={...motion,eccentricity:e,inclinationDegrees:0},moon={spin,orbit:{orbitalPeriodDays:8,inclinationDegrees:0,rotationDegrees:21}};
  let day=0,mode='INSPECTION',active=true;
  const h=new Harness();Object.assign(h,{colonyInspectionIndexCOLVIS2:()=>active?-2:null,colonyInspectedMoonHF11R1:moon,skyTimeMode401:()=>mode,colonySpinAnchors405:new Map(),lunarModelsHF11R3:()=>[moon],lunarDayHF11R3:()=>day,displaySpinInspection405:()=>H.hf11r3SynchronousSpin(.7,position(m,0),position(m,day),0)});
  const sample=()=>h.displaySpinRadians('moon',spin);const initial=sample();mode='PHYSICAL';angle(sample(),initial);
  for(let i=0;i<=100;i++){day=i/20;angle(sample(),initial-tau*day/8);const physical=sample();angle(sample(),physical);}
  day=0;angle(sample(),initial);day=2;const physical=sample();mode='INSPECTION';angle(sample(),physical);day=3;angle(sample()-physical,H.hf11r3SynchronousSpin(0,position(m,2),position(m,3),0));
  // Reopening retains its own anchor, not another visor's state.
  const saved=new Map(h.colonySpinAnchors405);h.colonySpinAnchors405.clear();h.colonySpinAnchors405=saved;angle(sample()-physical,H.hf11r3SynchronousSpin(0,position(m,2),position(m,3),0));active=false;angle(sample(),h.displaySpinInspection405());
}
for(const sense of [null,false,true]){
  const independent={...spin,isSynchronized:false,isRetrograde:sense,rotationPeriodHours:48},host={...spin,isSynchronized:false,isRetrograde:false,rotationPeriodHours:24};
  const moon={spin:independent,orbit:{orbitalPeriodDays:8,inclinationDegrees:0,rotationDegrees:21}};
  let day=0,mode='INSPECTION';const h=new Harness();
  Object.assign(h,{colonyInspectionIndexCOLVIS2:()=>-2,colonyInspectedMoonHF11R1:moon,skyTimeMode401:()=>mode,colonySpinAnchors405:new Map(),lunarModelsHF11R3:()=>[moon],lunarDayHF11R3:()=>day,displaySpinInspection405:kind=>kind==='moon'?.6:1.2});
  const lunar=()=>h.displaySpinRadians('moon',independent),planet=()=>{h.localSimulationDay=day;return h.displaySpinRadians('planet',host);};
  mode='PHYSICAL';angle(lunar(),.6);angle(planet(),1.2);
  for(let i=-40;i<=40;i++){day=i/20;angle(lunar(),.6+(sense===false?-1:1)*tau*day/2);angle(planet(),1.2+tau*day);}
  check(h.colonySpinAnchors405.size===2,'Anclas independientes del anfitrión y la luna');
}
console.log(`GENESIS 40.5: ${n} comprobaciones numéricas y del consumidor real con dobles correctas.`);
console.log('Pendiente: Angular/Vitest completo, WebGL, paridad visual y rendimiento real.');
