'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/',previewPath='src/app/presentation/scientific-body-preview/scientific-body-preview.ts';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const transpile=source=>{const out=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});assert.equal(out.diagnostics?.length??0,0);return out.outputText;};
function load(p,requireFn){const exports={};vm.runInNewContext(transpile(read(p)),{exports,require:requireFn});return exports;}
const clock=load(dir+'colsurf-n2-hf12-clock.ts');
const cadence=load(dir+'colsurf-n1r3-sky-cadence.ts'),astro=load(dir+'colsurf-n2-hf11r3-astronomy.ts'),orbit=load('src/app/simulation/orbital/system-orbital-motion-engine.ts');
const {HF12_SPEEDS,hf12AdvanceClock:advance,hf12RelativeSpeed:rate,hf12SpeedIndex:index}=clock;
let n=0;const check=(condition,label)=>{assert.ok(condition,label);n++;};const close=(a,b,label,epsilon=1e-9)=>check(Math.abs(a-b)<=epsilon,`${label}: ${a} vs ${b}`);
check(HF12_SPEEDS.map(s=>s.factor).join(',')==='1,12,60,240,720,2880','Seis niveles');
check(index(-1)===0&&index(9)===5&&index(NaN)===0,'Límites de selección');
for(let i=0;i<6;i++){
 close(rate(i),HF12_SPEEDS[i].factor/2880,'Factor exacto',0);
 for(const fps of [30,60,120,144]){
  let t=0;for(let frame=0;frame<30*fps;frame++)t=advance(t,1/fps,i,false).astronomicalSeconds;
  close(t,30*rate(i),'Independencia FPS',1e-10);
 }
}
for(const delta of [0,.001,1/144,1/60,1/30,.1,.5,2])close(advance(3,delta,5,false).astronomicalSeconds,3+delta,'Máxima equivale a HF11R5',0);
const motion={id:'HF12 prueba',semiMajorAxisAu:8,eccentricity:.12,periodDays:4,rotationDegrees:32,inclinationDegrees:17,epochMeanAnomalyDegrees:73};
const sibling={...motion,id:'hermana',semiMajorAxisAu:19,periodDays:15};
const pos=(m,d)=>{const p=orbit.SystemOrbitalMotionEngine.positionAtSimulationDay(m,d);return {x:p.xAu,y:p.yAu,z:p.zAu};};
function snapshot(t,c){
 const d=cadence.colsurfN1R5SimulationDayAtElapsed(c,t);
 const a=astro.hf11r3OrbitalDay(90,d,.3,0,{clock:100,day:11}),b=astro.hf11r3OrbitalDay(90,d,1.3,0,{clock:100,day:28});
 const p=pos(motion,a),q=pos(sibling,b),spin=astro.hf11r3SynchronousSpin(.3,pos(motion,11),p,.12);
 return [d,cadence.colsurfN1R3SkySpinRadians(c,d),a,b,p.x,p.y,p.z,q.x,q.y,q.z,spin];
}
for(const period of [4,24,318.913,2400]){
 const c=cadence.colsurfN1R3CreateSkyCadence({rotationPeriodHours:period},100,.6);
 for(let k=0;k<100;k++){
  let elapsed=0,expected=0;
  for(let j=0;j<20;j++){
   const i=(k+j*3)%6,dt=(1+(k+j)%10)/30,paused=(k+j)%7===0;
   const before=elapsed;
   elapsed=advance(elapsed,dt,i,paused).astronomicalSeconds;
   if(!paused)expected+=dt*rate(i);
   else close(elapsed,before,'Pausa exacta',0);
   close(elapsed,expected,'Acumulación por tramos',1e-12);
   close(advance(elapsed,0,(i+1)%6,false).astronomicalSeconds,elapsed,'Cambio sin salto',0);
  }
  const a=snapshot(elapsed,c),b=snapshot(expected,c);
  a.forEach((v,j)=>close(v,b[j],'Equivalencia orbital y rotación con motor real'));
  for(let i=0;i<6;i++){
   const frame=advance(elapsed,.5,i,true);close(frame.astronomicalSeconds,elapsed,'Pausa conserva estado',0);
   close(frame.realDeltaSeconds,.5,'Tiempo de interacción independiente',0);
  }
  close(advance(elapsed,60,5,false).astronomicalSeconds,elapsed,'Suspensión sin salto',0);
  for(const [initial,velocity] of [[11,.3],[28,1.3],[47,.06]]){
   const day=a[0],phase=astro.hf11r3OrbitalDay(90,day,velocity,0,{clock:100,day:initial});
   const offset=astro.hf11r3ResumeOffset(90,day,velocity,phase);
   close(astro.hf11r3OrbitalDay(90,day,velocity,offset),phase,'Retorno sin salto');
   close(astro.hf11r3OrbitalDay(90,day+1,velocity,offset)-phase,velocity,'Cadencia orbital restaurada');
  }
 }
}
// Exercise the actual production frame loop extracted by the TypeScript AST.
// This executes the integration without Angular, Three.js or a GPU. All the
// visual consumers are spies; their real geometry is tested separately by Vitest.
const preview=read(previewPath),sf=ts.createSourceFile(previewPath,preview,ts.ScriptTarget.Latest,true);
const cls=sf.statements.find(s=>ts.isClassDeclaration(s)&&s.name?.text==='ScientificBodyPreview');
const method=name=>{const m=cls.members.find(m=>ts.isMethodDeclaration(m)&&m.name.getText(sf)===name);assert.ok(m,name);return m.getText(sf);};
const step=sf.statements.find(s=>ts.isFunctionDeclaration(s)&&s.name?.text==='scientificBodyPreviewAnimationStepV1');assert.ok(step);
const harnessSource=step.getText(sf)+'\nexport class Harness {\n'+['startAnimation','toggleColonyAnimationPauseN2','changeColonySpeedHF12','setColonyTimeDirectionHF15','setSkyTimeMode401'].map(method).join('\n')+'\n}';
let next=null;
const sandbox={exports:{},window:{requestAnimationFrame:cb=>{next=cb;return 1;}},document:{visibilityState:'visible'},ScientificBodyPreviewKind:{PLANET:'PLANET',MOON:'MOON'},
 hf12AdvanceClock:advance,hf12SpeedIndex:index,colsurfN1R3FallbackOrbitalRate:cadence.colsurfN1R3FallbackOrbitalRate,colsurfN1R5SimulationDayAtElapsed:cadence.colsurfN1R5SimulationDayAtElapsed};
vm.runInNewContext(transpile(harnessSource),sandbox);
const signal=v=>{const f=()=>v;f.set=x=>{v=x;};f.update=fn=>{v=fn(v);};return f;};
function makeHarness(kind,withCadence=true,active=true){
 const h=new sandbox.exports.Harness(),log=[];
 Object.assign(h,{animationFrameId:null,renderer:{render:()=>log.push('render')},scene:{},camera:{},model:{kind,spinPlaybackDaysPerRealSecond:.5},
  localSimulationDay:100,localSpinSimulationDay:100,localDaysPerRealSecond:1,localMoonBindings:[{}],localSpinBindings:[{}],colonyMoonOrbitsN1:[{}],
  colonyInspectionIndexCOLVIS2:signal(active?0:null),skyTimeMode401:signal('INSPECTION'),colonyCameraModeN2:signal('ORBIT'),ficheNightUniformHF4hR4:{value:0},ficheNightActiveHF4hR4:()=>false,surfaceOrbitalVisible39:()=>false,colonyAnimationPausedN2:signal(false),colonySpeedIndexHF12:signal(0),colonyTimeDirectionHF15:signal(1),colonyClockBoundaryHF12:active,
  colonySkyCadenceN1:withCadence?cadence.colsurfN1R3CreateSkyCadence({rotationPeriodHours:24},100,.6):null,colonySkyElapsedRealSecondsN1:0,
  colonyOrbitEpochSimulationDayN1:100,autoRotate:signal(!active),pointerId:null,root:{rotation:{y:0}},artificialSatellitesVisible:signal(false),
  colonyNightN1:{renderHF11R4:()=>log.push('render'),localSourcesHF11R4:()=>[]},colonyLightingHF10:{update:()=>log.push('fixtures')}});
 for(const name of ['updateLocalOrbitalDynamics','updateLocalSpinDynamics','updateStellarLightBinding','updateColonyNightLightsT7c','updateArtificialSatelliteBinding','updateInfrastructureLod386','updateColonyMoonProjectionN2','updateColonyPlanetProjectionHF14','updateColonyInspectionCameraCOLVIS2','updateColonyNightSceneN1','updateColonyStellarHorizonLightingN2','tickSurfaceNavigation39','updateEnvironmentLocal396','updateSurfaceOrbitalOpticsHF1b','updateSkyPanel401'])h[name]=()=>log.push([name,h.localSimulationDay,h.localSpinSimulationDay]);
 for(const name of ['updateColonyStarTrackingN2','updateColonyMoonTrackingN2','updateColonyPlanetTrackingHF14'])h[name]=dt=>log.push([name,dt]);
 h.startAnimation();
 return {h,log,frame:ms=>{assert.ok(next);log.length=0;next(ms);}};
}
for(const kind of ['PLANET','MOON'])for(const withCadence of [true,false]){
 const {h,log,frame}=makeHarness(kind,withCadence);
 frame(0);frame(1000/60);close(h.colonySkyElapsedRealSecondsN1,1/60/2880,'Bucle real inicia ×1',1e-12);
 const before=h.localSimulationDay;
 for(let i=0;i<5;i++)h.changeColonySpeedHF12(1);
 check(h.colonySpeedIndexHF12()===5&&h.localSimulationDay===before,'Controles no saltan fase');
 frame(2000/60);close(h.colonySkyElapsedRealSecondsN1,(1+1/2880)/60,'Bucle usa ×2880 sin doble factor',1e-12);
 check(log.find(a=>a[0]==='updateColonyStarTrackingN2')[1]===log.find(a=>a[0]==='updateColonyMoonTrackingN2')[1],'Cámara y seguimientos mismo delta real');
 close(log.find(a=>a[0]==='updateColonyStarTrackingN2')[1],1/60,'Seguimiento no escalado',1e-12);
 for(const name of ['updateColonyMoonProjectionN2','updateColonyPlanetProjectionHF14','updateColonyNightSceneN1','updateColonyStellarHorizonLightingN2','updateArtificialSatelliteBinding']){
  const a=log.find(a=>a[0]===name);check(a[1]===h.localSimulationDay&&a[2]===h.localSpinSimulationDay,`Mismo instante para ${name}`);
 }
 h.toggleColonyAnimationPauseN2();const frozen=[h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1];
 frame(50);h.changeColonySpeedHF12(-1);frame(100);frame(1200);
 check(frozen.every((v,i)=>v===[h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1][i]),'Pausa integral en el bucle y cambio de velocidad');
 check(log.includes('render')&&log.some(a=>a[0]==='updateColonyInspectionCameraCOLVIS2'),'Render y cámara activos en pausa');
 h.toggleColonyAnimationPauseN2();frame(1210);close(h.colonySkyElapsedRealSecondsN1,frozen[2],'Reanudación no incluye intervalo pausado',0);
 frame(1310);close(h.colonySkyElapsedRealSecondsN1,frozen[2]+.1/4,'Reanudación a ×720',1e-12);
 const t=h.colonySkyElapsedRealSecondsN1;frame(50000);close(h.colonySkyElapsedRealSecondsN1,t,'Bucle descarta interrupción larga',0);
}
for(const kind of ['PLANET','MOON'])for(const withCadence of [true,false]){
 const {h,log,frame}=makeHarness(kind,withCadence);
 frame(0);const initial=[h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1];
 h.colonySpeedIndexHF12.set(5);h.setColonyTimeDirectionHF15(-1);
 frame(500);close(h.colonySkyElapsedRealSecondsN1,-.5,'Retroceso desde entrada');
 check(h.localSimulationDay<initial[0]&&h.localSpinSimulationDay<initial[1],'Retroceso de órbita y giro incluso sin cadencia');
 close(log.find(a=>a[0]==='updateColonyStarTrackingN2')[1],.5,'Cámara usa tiempo positivo');
 const past=[h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1];
 h.toggleColonyAnimationPauseN2();h.setColonyTimeDirectionHF15(1);h.changeColonySpeedHF12(-1);frame(700);
 check(past.every((v,i)=>v===[h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1][i]),'Sentido y velocidad cambian en pausa sin salto');
 h.toggleColonyAnimationPauseN2();frame(800);frame(1800);frame(2800);
 initial.forEach((v,i)=>close([h.localSimulationDay,h.localSpinSimulationDay,h.colonySkyElapsedRealSecondsN1][i],v,'Ida y vuelta con ×2880/×720',1e-10));
 h.setColonyTimeDirectionHF15(-1);frame(3800);
 for(const name of ['updateColonyMoonProjectionN2','updateColonyPlanetProjectionHF14','updateColonyNightSceneN1','updateColonyStellarHorizonLightingN2','updateArtificialSatelliteBinding']){
  const a=log.find(a=>a[0]===name);check(a[1]===h.localSimulationDay&&a[2]===h.localSpinSimulationDay,`Retroceso sincronizado: ${name}`);
 }
 const t=h.colonySkyElapsedRealSecondsN1;frame(50000);close(h.colonySkyElapsedRealSecondsN1,t,'Sin salto negativo tras suspensión',0);
}
// 40.1: same production loop; verify physical ×1 with known cadence and
// with the fallback, signed reversal and continuity across a mode change.
for(const kind of ['PLANET','MOON'])for(const withCadence of [true,false]){
 const {h,frame}=makeHarness(kind,withCadence);
 if(withCadence)h.colonySkyCadenceN1=cadence.colsurfN1R3CreateSkyCadence({rotationPeriodHours:318.913},100,.6);
 frame(0);frame(100);const start=[h.localSimulationDay,h.localSpinSimulationDay];
 h.setSkyTimeMode401('PHYSICAL');frame(200);
 start.forEach((v,i)=>close([h.localSimulationDay,h.localSpinSimulationDay][i],v,'Cambio de modo sin salto',1e-12));
 frame(1200);start.forEach((v,i)=>close(([h.localSimulationDay,h.localSpinSimulationDay][i]-v)*86400,1,'Tiempo físico ×1',1e-7));
 h.setColonyTimeDirectionHF15(-1);frame(2200);start.forEach((v,i)=>close([h.localSimulationDay,h.localSpinSimulationDay][i],v,'Retroceso físico reversible',1e-12));
 h.toggleColonyAnimationPauseN2();frame(3200);frame(4200);close(h.localSimulationDay,start[0],'Pausa física',1e-12);
 h.setSkyTimeMode401('INSPECTION');frame(4300);close(h.localSimulationDay,start[0],'Cambio de modo en pausa',1e-12);
}
const orbital=makeHarness('PLANET',false,false);orbital.h.colonySpeedIndexHF12.set(0);orbital.frame(0);orbital.frame(100);
close(orbital.h.localSimulationDay,100.1,'Ficha orbital mantiene reloj original');close(orbital.h.localSpinSimulationDay,100.05,'Giro orbital original');close(orbital.h.colonySkyElapsedRealSecondsN1,0,'Reloj colonial no avanza fuera');
const night=read(dir+'colsurf-n1-local-night.ts'),html=read(previewPath.replace('.ts','.html'));
check(preview.includes('orientationWorldHF12:skyOrientationHF12(\'planet\',planet.spin)')&&preview.includes('orientationWorldHF12:skyOrientationHF12(\'moon\',moon.spin)')&&night.includes('instance.object.quaternion.copy(moon.orientationWorldHF12)'),'Discos visibles y capas usan la orientación temporal real');
check(night.includes('normal.set(0,1,0).applyQuaternion(_rotation)')&&night.includes('normal.dot(starDirections[i]!)')&&night.includes('stars.position.copy(cameraPosition)'),'Firmamento inercial y horizonte comparten orientación del enclave');
check(preview.includes('this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()')&&night.includes('planetshineFill.intensity=reflectedGains.hemisphere'),'Planetshine e iluminación colonial conservados');
check(html.includes('colsurf-n2-hf12-slower')&&html.includes('colsurf-n2-hf12-faster')&&html.includes('colonySpeedHF12().cycle'),'Controles conectados');
console.log(`GENESIS COLSURF.N2-HF12: ${n}/${n} comprobaciones correctas (numéricas, bucle real con consumidores simulados y contratos estáticos).`);
