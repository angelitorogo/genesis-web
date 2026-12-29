'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..');let count=0;
const ok=(v,m)=>{assert.ok(v,m);count++},eq=(a,b)=>{assert.deepEqual(a,b);count++};
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const system='src/app/presentation/system/',preview='src/app/presentation/scientific-body-preview/';
const scene=read(system+'system-scene.html'),style=read(system+'system-scene.scss'),fiche=read(preview+'scientific-body-preview.html');
const hud=scene.match(/class="system-scene__hud"[\s\S]*?<\/div>/)?.[0];ok(hud);eq([...hud.matchAll(/<span>(.*?)<\/span>/g)].map(m=>m[1]),['ESCENA CIENTÍFICA 3D']);ok(!hud.includes('DYSON'));ok(!hud.includes('WEBGL2'));ok(scene.includes('system-scene-dyson-summary'));
const panel=scene.match(/<section class="system-scene__clock-orbvis2"[\s\S]*?<\/section>/)?.[0];ok(panel);
const sceneValue=panel.match(/<output[^>]*data-testid="system-scene-clock-speed-407"[^>]*>([\s\S]*?)<\/output>/)?.[1];ok(sceneValue);
const ficheValue=fiche.match(/data-testid="colsurf-n2-hf12-speed">([\s\S]*?)<\/div>/)?.[1];ok(ficheValue);
// Evaluate the actual interpolation expressions against controlled signals.
function render(value,signals){return value.replace(/\{\{([\s\S]*?)\}\}/g,(_,expr)=>new Function(...Object.keys(signals),'return ('+expr+');')(...Object.values(signals))).replace(/<\/?strong>/g,'').trim();}
for(const factor of [.1,.25,.5,1,2,5,10,12,30,60,240,720,2880])for(const direction of [1,-1])for(const paused of [true,false]){
 const sign=direction===-1?'−':'';
 eq(render(sceneValue,{clockDirectionORBVIS2:()=>direction,clockSpeedORBVIS2:()=>factor,clockPausedORBVIS2:()=>paused}),sign+'×'+factor.toLocaleString('es-ES'));
 eq(render(ficheValue,{colonyTimeDirectionHF15:()=>direction,colonySpeedHF12:()=>({factor}),colonyAnimationPausedN2:()=>paused}),sign+'×'+factor);
}
ok(panel.includes("clockPausedORBVIS2()?'REANUDAR':'PAUSAR'"));ok(panel.includes('[attr.aria-pressed]="clockPausedORBVIS2()"'));ok(panel.includes('(click)="resetClockRateORBVIS2()">VELOCIDAD ×1'));ok(panel.includes('(click)="resetClockInstant407()"'));ok(!panel.includes('NORMAL ×1'));ok(fiche.includes("colonyAnimationPausedN2() ? 'Reanudar reloj' : 'Pausar reloj'"));
const groups=[...panel.matchAll(/<div class="system-scene__clock-actions-orbvis2"[^>]*>([\s\S]*?)<\/div>/g)].map(m=>m[1]);eq(groups.map(g=>(g.match(/<button\b/g)||[]).length),[2,5]);ok(groups[1].includes('class="system-scene__clock-reset-407"'));
ok(style.includes('grid-template-columns:repeat(2,minmax(0,1fr))'));ok(style.includes('grid-template-columns:2.5rem minmax(0,1fr) 2.5rem'));ok(style.includes('.system-scene__clock-reset-407 {grid-column:1 / -1;}'));ok(style.includes('position:absolute; inset-block-start:calc(100% + .4rem)'));
for(const file of [system+'system-scene.spec.ts',preview+'scientific-body-preview.spec.ts']){
 const out=ts.transpileModule(read(file),{fileName:file,reportDiagnostics:true,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS}});eq((out.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
}
console.log(`GENESIS 40.7-HF8: ${count} comprobaciones de presentación, expresiones reales y sintaxis TS superadas. No incluye Angular/WebGL.`);
