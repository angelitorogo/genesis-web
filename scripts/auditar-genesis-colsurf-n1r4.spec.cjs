'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=rel=>fs.readFileSync(path.join(root,rel),'utf8');
const domain=read('src/app/presentation/infrastructure/colsurf-n1r3-sky-cadence.ts');
const scene=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const tests=read('src/app/presentation/infrastructure/colsurf-n1r4-night-animation-recovery.spec.ts');
const ts=require('typescript');
const compiled=ts.transpileModule(domain,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
assert.equal(compiled.diagnostics?.length??0,0);
const runtime={exports:{}};
vm.runInNewContext(compiled.outputText,{exports:runtime.exports,module:runtime});
const {colsurfN1R3CreateSkyCadence:create,colsurfN1R3SkySpinRadians:spin,
  colsurfN1R3FallbackOrbitalRate:fallback,colsurfN1R5SimulationDayAtElapsed:day}=runtime.exports;
let checks=0;
function check(label,condition){assert.ok(condition,label);checks++;}
const TAU=Math.PI*2;
const earth=create({rotationPeriodHours:24},120,0);
check('Un ciclo visual dura 30 segundos',Math.abs(earth.daysPerRealSecond-1/30)<1e-12);
check('30 grados en 2,5 s',Math.abs(spin(earth,day(earth,2.5))-TAU/12)<1e-9);
check('Termina el primer cuarto en 7,5 s',Math.abs(spin(earth,day(earth,7.5))-TAU/4)<1e-9);
check('Medianoche en 15 s',Math.abs(spin(earth,day(earth,15))-TAU/2)<1e-9);
check('Completa ciclo en 30 s',Math.abs(spin(earth,day(earth,30)))<1e-9);
const slow=create({rotationPeriodHours:318.913},120,0);
check('Rotador lento también completa 180 grados en 15 s',Math.abs(spin(slow,day(slow,15))-Math.PI)<1e-9);
check('Sin período no inventa giro físico',create({rotationPeriodHours:null},120,0)===null);
check('Fallback orbital de periodo ausente positivo',fallback(0)>0);
check('Fallback orbital limitado en casos sin periodo',fallback(1)<=1/24);
check('Cadencia orbital previa lenta mantenida',Math.abs(fallback(.01)-.01)<1e-12);
check('Colonia no depende del auto-giro de cámara',scene.includes('if(colonyTimeN1 && colonyCadenceN1)'));
check('Paso astronómico derivado del tiempo real escalado, salvo pausa o interrupción',
  scene.includes('hf12AdvanceClock(')&&
  scene.includes('this.colonySkyElapsedRealSecondsN1,colonyWallSecondsHF12,this.colonySpeedIndexHF12(),colonyPausedN2,this.colonyTimeDirectionHF15())'));
check('Sin cero por periodo ausente',!scene.includes('this.colonySkyCadenceN1?.daysPerRealSecond??0'));
check('Fallback explícito cuando no hay período físico',scene.includes('colsurfN1R3FallbackOrbitalRate(this.localDaysPerRealSecond)'));
check('Lunas y cuerpo actualizados en un mismo paso',scene.includes('this.localSpinSimulationDay=skyDay')&&scene.includes('this.localSimulationDay=this.colonyOrbitEpochSimulationDayN1+dayDelta'));
check('Sin mutación de cámara por el reloj',!domain.includes('camera.position')&&!domain.includes('camera.lookAt'));
check('Tests incluyen transición a estrellas nocturnas',tests.includes('estrellas nocturnas'));
console.log(`GENESIS COLSURF.N1R4 (contrato actualizado N1R5): ${checks}/${checks} comprobaciones correctas.`);
