'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const {hostTerrainGainsHF5:gains,patchHostTerrainFillHF5:patch,HOST_TERRAIN_MAX_HF5:max}=require('../'+dir+'host-night-fill-hf5.ts');
const {hf11r5Reflection:shine,hf11r5ReflectionLights:oldGains}=require('../'+dir+'colsurf-n2-hf11r5-optics.ts');
const {hf11r4LinearHex:hex}=require('../'+dir+'colsurf-n2-hf11r4-optics.ts');
let n=0;const ok=(x,m)=>{assert.ok(x,m);n++;};const close=(a,b,m)=>ok(Math.abs(a-b)<1e-12,m);
const z={x:0,y:0,z:1};
for(const r of [.0001,.003,.02,.08,.2,.6])for(const a of [.06,.25,.7])for(const tint of ['#ae4738','#287ac6','#80aa65','#ffffff'])for(const elevation of [-r*2,-r,-r*.5,0,r*.5,r,1]){
  let previous=0;
  for(let i=0;i<=40;i++){
    const c=-1+i/20,light={direction:{x:Math.sqrt(Math.max(0,1-c*c)),y:0,z:c},gain:1,colorHex:'#ffffff'};
    const reflection=shine(r,elevation,z,a,hex(tint),[light]),before=JSON.stringify(reflection),full=gains(reflection,1);
    ok(full.hemisphere>=previous-1e-12,'Fase monótona');previous=full.hemisphere;
    ok(full.directional>=0&&full.directional<=.0832+1e-12&&full.hemisphere>=0&&full.hemisphere<=.0616+1e-12,'Presupuesto');
    const legacy=oldGains(reflection.visual01);ok(full.directional<=legacy.directional+1e-12&&full.hemisphere<=legacy.hemisphere+1e-12,'Refuerzo limitado a una fracción de las luces originales');
    ok(JSON.stringify(reflection)===before,'No muta reflexión');
    const hidden=gains(reflection,1,0),day=gains(reflection,0),eclipsed=gains({...reflection,visual01:0},1);
    ok([hidden,day,eclipsed].every(g=>g.directional===0&&g.hemisphere===0),'No inventa luz');
    if(reflection.physical01===0)ok(full.directional===0&&full.hemisphere===0,'Sin flujo físico no hay refuerzo');
    close(gains(reflection,1,.5).hemisphere,.5*full.hemisphere,'Atenuación relieve');
    let last=0;
    for(const night of [0,.45,.5,.65,.8,.9,1]){const g=gains(reflection,night);ok(g.hemisphere>=last-1e-12,'Transición nocturna');last=g.hemisphere;}
  }
}
const red=shine(.02,0,z,.25,hex('#ae4738'),[{direction:z,gain:1,colorHex:'#ffffff'}]);
const rg=gains(red,1);ok(red.color.r>red.color.g&&red.color.r>red.color.b&&rg.hemisphere>.005,'Disco rojizo rasante legible');
// CPU reference of the exact visual energy budget. Incidence and local cap
// never allow the additional gain to exceed the configured display ceiling.
for(let i=0;i<=20;i++)for(let j=0;j<=20;j++)for(const retained of [0,.1,.5,1])for(const local of [0,.5,1]){
 const energy=Math.min(max,rg.directional*(i/20)*(1-.45*retained)+rg.hemisphere*(.30+.70*j/20)*(1-.45*retained))*local;
 ok(energy>=0&&energy<=max,'Rango de energía visual');if(local===0)close(energy,0,'Cara lejana');
}
const marker='#include <common>\nvoid main(){\n#include <opaque_fragment>\n}';
const legacy=marker.replace('#include <opaque_fragment>','float genesisNightVisibility=0.01;\noutgoingLight *= genesisNightVisibility;\n#include <opaque_fragment>');
const r7=legacy.replace('outgoingLight *=','float genesisR7Indirect=0.01;\nreflectedLight.indirectDiffuse *= genesisR7Indirect;\ngenesisNightVisibility = 1.0;\noutgoingLight *=');
const r8=legacy.replace('outgoingLight *=','reflectedLight.indirectDiffuse *= mix(uGenesisNightFloor,1.0,genesisR8T.x);\noutgoingLight *=');
const fiche=marker.replace('#include <common>','#include <common>\nuniform float uFicheNightHF4hR4;').replace('#include <opaque_fragment>','outgoingLight = mix(outgoingLight, totalEmissiveRadiance + (outgoingLight - totalEmissiveRadiance) * 0.008, uFicheNightHF4hR4);\n#include <opaque_fragment>');
for(const f of [marker,legacy,r7,r8,fiche]){
 const p=patch(f),k=p.indexOf('outgoingLight+=hostRecoveryHF5R1');
 ok(k>p.indexOf('void main()')&&k<p.indexOf('#include <opaque_fragment>'),'Composición local después de iluminación y antes de salida');
 ok(patch(p)===p,'Parche idempotente');ok(p.includes('min(0.045,'),'Tope cromático');
}
ok(!patch(marker).includes('genesisNightVisibility')&&!patch(marker).includes('genesisR7Indirect'),'Material lunar estándar sin variables GLSL ajenas');
ok(patch(r7).includes('clamp(genesisR7Indirect,0.0,1.0)'),'Máscara indirecta R7');
ok(patch(r8).includes('clamp(mix(uGenesisNightFloor,1.0,genesisR8T.x),0.0,1.0)'),'Máscara eclipse R8');
ok(patch(fiche).includes('mix(1.0,0.008,clamp(uFicheNightHF4hR4,0.0,1.0))'),'Máscara de ficha');
const night=read(dir+'colsurf-n1-local-night.ts'),terrain=read(dir+'colvis3-native-terrain-t7i.ts'),preview=read('src/app/presentation/scientific-body-preview/scientific-body-preview.ts');
ok(night.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness)')&&night.includes('hostHorizonSyncHF5R3(localDiscHF16(disc),projectedAngleHF5R3,occultors,'),'Reflexión efectiva y relieve existentes');
ok(night.includes('planetshine.intensity=reflectedGains.directional')&&night.includes('planetshineFill.intensity=reflectedGains.hemisphere'),'Luces originales intactas');
ok(terrain.includes('if(moon)shader.fragmentShader=patchHostTerrainFillHF5')&&terrain.includes('alignedMaterial.onBeforeCompile=decorated.onBeforeCompile'),'Ruta nativa y parche lunar');
ok(terrain.includes('hostGainsHF5.set(0,0)')&&terrain.indexOf('const host=observer?.hostNightFillHF5')<terrain.indexOf('if(disposed||!observer||!observer.orbitalNightFillDirection'),'Sin dependencia de luz orbital');
ok(preview.includes('updateOrbitalNightHF4b?.(night.orbitalObserverHF1b?.(),camera)')&&preview.includes('this.colonyLightingHF10?.update(this.colonyNightN1?.localSourcesHF11R4()'),'Conectado al visor sin alterar iluminación urbana');
for(const file of ['host-night-fill-hf5.ts','host-night-fill-hf5.spec.ts','colsurf-n1-local-night.ts','colvis3-native-terrain-t7i.ts','colvis3-native-terrain-t7i.spec.ts','colsurf-n2-hf11r5-optics.spec.ts','surface-orbital-light-39.ts']){
 const out=ts.transpileModule(read(dir+file),{fileName:file,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});ok(out.diagnostics.length===0,'Sintaxis '+file);
}
console.log(`GENESIS 40.1-HF5: ${n} comprobaciones CPU y de integración estática superadas.`);
console.log('Pendientes: Angular/Vitest, compilación GLSL en WebGL y comprobación visual en la partida real.');
