/** GENESIS COLSURF.N2.P1 — contratos de pausa, sin dependencias WebGL. */
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const component=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
const html=read('src/app/presentation/scientific-body-preview/scientific-body-preview.html');
const style=read('src/app/presentation/scientific-body-preview/scientific-body-preview.scss');
const helperPath='src/app/presentation/infrastructure/colsurf-n2-animation-pause.ts';
const helper=read(helperPath);
const moduleResult=ts.transpileModule(helper,{fileName:helperPath,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
assert.equal(moduleResult.diagnostics?.length??0,0);
const runtime={exports:{}};
vm.runInNewContext(moduleResult.outputText,{exports:runtime.exports,module:runtime});
const advance=runtime.exports.colsurfN2AdvanceVisibleSeconds;
let checks=0;
const check=(condition,label)=>{assert.ok(condition,label);checks++;};
check(typeof advance==='function','Helper ejecutable');
check(advance(0,7.5,false)===7.5,'Avanza el cuarto de vuelta inicial');
check(advance(7.5,50,true)===7.5,'La pausa mantiene el instante');
check(advance(7.5,22.5,false)===30,'Reanuda desde el mismo instante');
check(advance(0,.01,true)===0,'Puede pausar antes del primer avance');
check(component.includes("readonly colonyAnimationPausedN2=signal(false)"),'Estado reactivo inicia activo');
check(component.includes('toggleColonyAnimationPauseN2():void'),'Cambio de estado disponible');
check(component.includes('this.colonyAnimationPausedN2.update(paused=>!paused)'),'Cambio reversible');
check(component.includes('this.colonySkyElapsedRealSecondsN1,colonyWallSecondsHF12,this.colonySpeedIndexHF12(),colonyPausedN2,this.colonyTimeDirectionHF15())'),
  'La pausa controla el reloj N1R5 que gobierna giro y lunas');
check(component.includes('autoAnimate:!colonyPausedN2 && (this.autoRotate() || colonyTimeN1)'),
  'La pausa también congela cadencias sin spin físico definido');
check(component.includes('this.updateColonyInspectionCameraCOLVIS2();')&&
      component.includes('this.renderer')&&component.includes('.render('),
  'La cámara y los fotogramas siguen actualizándose');
check(html.includes('data-testid="colsurf-n2-animation-pause"')&&
  html.includes('(click)="toggleColonyAnimationPauseN2()"'),'Botón conectado');
check(html.includes("colonyAnimationPausedN2() ? 'Reanudar reloj' : 'Pausar reloj'"),
  'Etiqueta bilingüe no introducida: comandos en español');
check(html.includes('[attr.aria-pressed]="colonyAnimationPausedN2()"'),'Accesibilidad toggle');
check(html.indexOf('class="scientific-preview__colony-playback"')>
  html.indexOf('data-testid="colsurf-n2-free-look-toggle"'),'El botón aparece bajo controles N2');
check(style.includes('.scientific-preview__colony-playback'),'El nuevo control usa estilo propio');
check(component.includes('this.colonyAnimationPausedN2.set(false)'),
  'El estado se restaura al abrir/cerrar inspección');
check(component.includes('colsurfN1R5SimulationDayAtElapsed('),'Reloj 30 s conservado');
check(component.includes('this.updateColonyNightSceneN1();'),'Render de astros conservado');
console.log(`GENESIS COLSURF.N2.P1: ${checks}/${checks} comprobaciones correctas.`);