'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const {hostLitFractionsHF5R4:fractions,hostLitReflectionHF5R4:lit}=require('../'+dir+'host-lit-horizon-hf5r4.ts');
const {hostHorizonSyncHF5R3:sync}=require('../'+dir+'host-horizon-sync-hf5r3.ts');
const {hostLocalReflectionHF5R2:local}=require('../'+dir+'host-reflection-continuity-hf5r2.ts');
const {hf11r4LinearHex:hex}=require('../'+dir+'colsurf-n2-hf11r4-optics.ts');
const {hostTerrainGainsHF5:gains}=require('../'+dir+'host-night-fill-hf5.ts');
let count=0;const ok=(b,msg)=>{assert.ok(b,msg);count++;};
const star=(x,y,z,gain=1,colorHex='#ffffff')=>({direction:{x,y,z},gain,colorHex});
const down=star(0,-1,0),up=star(0,1,0),front=star(0,0,1);
const disk=(e,r)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=h=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
function evaluate(e,r,opt,h,lights,palette,occultors=[],legacy=false){
 const d=disk(e,r),p=profile(h),v=sync(d,opt,occultors,p,legacy).effective01;
 const base=local(r,e,{x:0,y:-Math.sin(e),z:Math.cos(e)},.25,palette,lights,v);
 return {base,...lit(base,d,opt,lights,.25,palette,p,legacy,occultors)};
}
for(const r of [.001,.003,.02,.08,.2,.4,.6]){
 const d=disk(0,r),p=profile(0),f=fractions(d,[down,up,front],p);
 ok(f[0]===0,'Semidisco visible oscuro');ok(f[1]>.98,'Semidisco iluminado superior');ok(Math.abs(f[2]-.5)<.004,'Disco frontal simétrico');
 for(const a of [-.6,-.2,0,.2,.6]){
  const f=fractions(d,[star(Math.sqrt(1-a*a),a,0),star(-Math.sqrt(1-a*a),a,0)],p);
  ok(Math.abs(f[0]-f[1])<1e-8,'Simetría izquierda/derecha');
 }
 for(const opt of [r*.5,r,Math.min(.9,r*4)])for(const h of [-r*.4,0,r*.3]){
  for(const lights of [[down],[front],[star(0,-.8,.6)],[star(0,-1,0,1,'#ff4400'),star(0,1,0,.6,'#4488ff')]]){
   const palette=hex('#ae4738');
   const es=Array.from({length:41},(_,i)=>h-1.25*r+i*2.5*r/40);
   const history=[];
   for(const e of es){
    const {base,reflection,lightFactors}=evaluate(e,r,opt,h,lights,palette);history.push(reflection.visual01);
    ok(Number.isFinite(reflection.visual01)&&reflection.visual01>=0&&reflection.visual01<=base.visual01+1e-12,'Presupuesto anterior');
    ok(reflection.physical01>=0&&reflection.physical01<=base.physical01+1e-12,'Irradiancia local no ampliada');
    ok(lightFactors.every(f=>f>=0&&f<=1),'Factores por fuente acotados');
    if(base.horizon01===1)ok(JSON.stringify(base)===JSON.stringify(reflection),'Disco completo intacto');
    if(base.horizon01===0||reflection.visual01===0)ok(gains(reflection,1).hemisphere===0&&gains(reflection,1).directional===0,'Cero inmediato en terreno');
   }
   const reverse=es.slice().reverse().map(e=>evaluate(e,r,opt,h,lights,palette).reflection.visual01).reverse();
   ok(JSON.stringify(reverse)===JSON.stringify(history),'Reversibilidad temporal');
  }
 }
}
for(const palette of ['#ae4738','#287ac6','#80aa65','#a664c2','#ffffff'].map(hex)){
 const a=evaluate(0,.02,.5,0,[down],palette);
 ok(a.base.visual01>0&&a.base.horizon01>.49&&a.reflection.visual01===0,'Reproduce fuga de fase oculta HF5R3');
 const b=evaluate(.01,.02,.5,0,[down],palette);ok(b.reflection.visual01>0,'Reaparece al exponer zona iluminada');
 const c=evaluate(0,.02,.5,0,[star(0,-.8,.6)],palette);ok(c.reflection.visual01>0&&c.reflection.visual01<c.base.visual01,'Creciente visible real, no apagado binario');
 const red=star(0,-1,0,1,'#ff0000'),blue=star(0,1,0,1,'#0000ff');
 const m=evaluate(0,.02,.5,0,[red,blue],palette);
 ok(m.lightFactors[0]===0&&m.lightFactors[1]>.99&&m.reflection.color.r===0&&m.reflection.color.b>0,'Multihost: solo espectro de región expuesta');
 ok(evaluate(0,.02,.5,0,[star(0,0,1,0)],palette).reflection.visual01===0,'Eclipse total sin relleno');
 ok(evaluate(-.03,.02,.5,0,[front],palette).reflection.visual01===0,'No crea flujo desde limbo óptico');
}
const d=disk(0,.2),blocker={...d,id:'fore',distance:1,angularRadius:.25};
ok(fractions(d,[up],profile(0),false,[blocker])[0]===0,'Ocultación física total');
ok(fractions(d,[down],profile(-.1))[0]>0&&fractions(d,[down],profile(-.1),true)[0]===0,'Relieve y plano heredado');
// Regression: same current-frame result feeds all three terrain-light paths.
const night=fs.readFileSync(path.join(root,dir,'colsurf-n1-local-night.ts'),'utf8');
ok(night.indexOf('hostLitReflectionHF5R4(localReflectionHF5R2')<night.indexOf('planetshine.intensity=reflectedGains.directional'),'Corrección antes de publicar luces');
ok(night.includes('localReflectionHF5R2=litHF5R4.reflection;')&&night.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness)'),'Mismo estado para material nativo');
ok(night.includes('reflection={...reflection,visual01:localReflectionHF5R2.visual01,color:localReflectionHF5R2.color}')&&night.includes('hf11r5ReflectionLights(reflection?.visual01??0)'),'Mismo estado para focos y cielo');
ok(night.includes('gain:light.gain*litHF5R4.lightFactors[i]!'),'Cromática filtrada por fuente');
for(const f of ['host-lit-horizon-hf5r4.ts','host-lit-horizon-hf5r4.spec.ts','colsurf-n1-local-night.ts','colsurf-n2-hf11r5-optics.spec.ts']){
 const out=ts.transpileModule(fs.readFileSync(path.join(root,dir,f),'utf8'),{fileName:f,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});ok(out.diagnostics.length===0,'Sintaxis '+f);
}
console.log(`GENESIS 40.1-HF5R4: ${count} comprobaciones CPU y de integración estática superadas.`);
