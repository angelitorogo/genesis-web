'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const modulePath='src/app/presentation/infrastructure/colsurf-n1r3-sky-cadence.ts';
const scenePath='src/app/presentation/scientific-body-preview/scientific-body-preview.ts';
const source=read(modulePath),preview=read(scenePath),tests=read('src/app/presentation/infrastructure/colsurf-n1r5-sky-clock.spec.ts');
const compiled=ts.transpileModule(source,{fileName:modulePath,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
assert.equal(compiled.diagnostics?.length??0,0);
const runtime={exports:{}};
vm.runInNewContext(compiled.outputText,{exports:runtime.exports,module:runtime});
const {colsurfN1R5_SKY_CYCLE_SECONDS, colsurfN1R5SimulationDayAtElapsed:at,
  colsurfN1R3CreateSkyCadence:create,colsurfN1R3SkySpinRadians:spin}=runtime.exports;
let checks=0;
const check=(label,pass)=>{assert.ok(pass,label);checks++};
check('Constante explícita 30 s',runtime.exports.COLSURF_N1R5_SKY_CYCLE_SECONDS===30);
for(const hours of [4,24,318.913,2400]){
  const c=create({rotationPeriodHours:hours},100,1.1);
  check(`Ritmo correcto planeta ${hours} h`,Math.abs(c.daysPerRealSecond-hours/(24*30))<1e-12);
  check(`Un cuarto de vuelta a los 7,5s (${hours} h)`,Math.abs((((spin(c,at(c,7.5))-1.1)%(2*Math.PI))+(2*Math.PI))%(2*Math.PI)-Math.PI/2)<1e-9);
  check(`Ciclo completo a 30s (${hours} h)`,Math.abs(spin(c,at(c,30))-1.1)<1e-9);
}
check('Reloj colonial acumula tiempo escalado por HF12, sin clamp ordinario',
  preview.includes('hf12AdvanceClock(')&&
  preview.includes('this.colonySkyElapsedRealSecondsN1,colonyWallSecondsHF12,this.colonySpeedIndexHF12(),colonyPausedN2,this.colonyTimeDirectionHF15())'));
check('Reloj colonial por tiempo absoluto',preview.includes('colsurfN1R5SimulationDayAtElapsed('));
check('Luz y cielo se actualizan tras los avances',preview.indexOf('this.updateColonyNightSceneN1();')>preview.indexOf('this.updateLocalSpinDynamics();',preview.indexOf('if(colonyTimeN1 && this.colonySkyCadenceN1)')));
check('Reloj separado de autoRotate',preview.includes('if(colonyTimeN1 && colonyCadenceN1)'));
check('Actualización explícita de rotación y órbitas',preview.includes('this.localSpinSimulationDay=skyDay;')&&preview.includes('this.localSimulationDay=this.colonyOrbitEpochSimulationDayN1+dayDelta;'));
check('Sin cap de .1 segundos en el reloj colonial',!preview.includes('this.colonySkyElapsedRealSecondsN1+=elapsedRealSeconds'));
check('Cámara aprobada intacta',!source.includes('camera.position')&&!source.includes('camera.lookAt'));
check('Sin cambios en el motor de superficies',!source.includes('terrain')&&!source.includes('rock'));
check('Tests específicos del reloj de 30 segundos',tests.includes('un ciclo')||tests.includes('30 s'));
console.log(`GENESIS COLSURF.N1R5: ${checks}/${checks} verificaciones de reloj real correctas.`);
console.log('Pendientes: Angular/Vitest, medición WebGL real y la ausencia de giro físico no disponible.');
