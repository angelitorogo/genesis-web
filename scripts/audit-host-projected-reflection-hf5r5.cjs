'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const dir='../src/app/presentation/infrastructure/';
const {hostProjectedReflectionHF5R5:display}=require(dir+'host-projected-reflection-hf5r5.ts');
const {hf11r5Reflection:old}=require(dir+'colsurf-n2-hf11r5-optics.ts');
const {hf11r4LinearHex:hex}=require(dir+'colsurf-n2-hf11r4-optics.ts');
const {hostTerrainGainsHF5:gains}=require(dir+'host-night-fill-hf5.ts');
let count=0;const ok=(v,m)=>{assert.ok(v,m);count++;};
const front={direction:{x:0,y:0,z:1},gain:1,colorHex:'#ffffff'},down={...front,direction:{x:0,y:-1,z:0}};
const disk=(e,r=.02)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=h=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
const observer=d=>({x:-d.direction.x,y:-d.direction.y,z:-d.direction.z});
for(const r of [.001,.02,.1])for(const optical of [r,Math.min(.9,r*4),.5])for(const h of [-.03,0,.03])for(const tint of ['#ae4738','#286abb','#90aa66','#a768bc']){
 const palette=hex(tint),es=Array.from({length:41},(_,i)=>-.99+1.98*i/40);
 const evaluate=e=>display(disk(e,r),optical,[front],.25,palette,profile(h),[],[]);
 const results=es.map(evaluate);
 for(let i=0;i<es.length;i++){
  const e=es[i],d=disk(e,r),a=results[i],ref=old(r,e,observer(d),.25,palette,[front]);
  ok(Number.isFinite(a.visual01)&&a.visual01>=0&&a.visual01<=.16,'Límite visual');
  ok(a.lightFactors.every(v=>v>=0&&v<=1),'Factores acotados');
  if(e+optical<=h)ok(a.visual01===0,'Contacto óptico');
  if(e-optical>=h&&e>=r)ok(Math.abs(a.visual01-ref.visual01)<1e-12,'Disco expuesto intacto');
  const g=gains({...ref,visual01:a.visual01,horizon01:a.projected01},1,1,true);
  ok(g.directional<=.0832+1e-12&&g.hemisphere<=.0616+1e-12,'Ganancia anterior');
  if(a.visual01===0)ok(g.directional===0&&g.hemisphere===0,'Sin residuos');
 }
 ok(JSON.stringify([...es].reverse().map(evaluate).reverse())===JSON.stringify(results),'Sin dependencia temporal');
}
const d=disk(-.03),palette=hex('#ae4738'),ref=old(.02,-.03,observer(d),.25,palette,[front]);
const a=display(d,.5,[front],.25,palette,profile(0),[],[]);
ok(ref.physical01===0&&a.visual01>0,'Reproducción de la regresión del limbo magnificado');
ok(gains({...ref,visual01:a.visual01,horizon01:a.projected01},1,1,true).hemisphere>0,'Relleno nativo');
ok(gains({...ref,visual01:a.visual01,horizon01:a.projected01},1).hemisphere===0,'Ruta física no alterada');
const e=disk(0);
ok(display(e,.5,[down],.25,palette,profile(0),[],[]).visual01===0,'Mitad iluminada oculta');
ok(display(e,.5,[front],.25,palette,profile(0),[],[]).visual01>0,'Mitad iluminada expuesta');
ok(display(e,.5,[{...front,gain:0}],.25,palette,profile(0),[],[]).visual01===0,'Sin iluminación incidente');
const near={...e,id:'foreground',distance:1,angularRadius:.03};
ok(display(e,.5,[front],.25,palette,profile(0),[near],[]).visual01===0,'Ocultación física total');
ok(display(e,.5,[front],.25,palette,profile(0),[],[{...near,angularRadius:.6}]).visual01===0,'Ocultación proyectada total');
ok(display(disk(-.499),.5,[front],.25,palette,profile(0),[],[]).visual01<.005,'Último contacto suave');
const m=display(e,.5,[{...down,colorHex:'#ff0000'},{...front,colorHex:'#0000ff'}],.25,palette,profile(0),[],[]);
ok(m.lightFactors[0]===0&&m.color.b>m.color.r,'Color de fuentes expuestas');
const dark=disk(.6);ok(display(dark,.5,[{...front,direction:dark.direction}],.25,palette,profile(0),[],[]).visual01===0,'Disco sin fase visible');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'src/app/presentation/infrastructure');
const night=fs.readFileSync(path.join(folder,'colsurf-n1-local-night.ts'),'utf8');
ok(night.indexOf('const display=hostProjectedReflectionHF5R5(')<night.indexOf('planetshine.intensity=reflectedGains.directional'),'Estado del mismo fotograma');
ok(night.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness,1,true)'),'Ruta nativa con exposición separada');
for(const file of ['host-projected-reflection-hf5r5.ts','host-projected-reflection-hf5r5.spec.ts','host-night-fill-hf5.ts','colsurf-n1-local-night.ts','colsurf-n2-hf11r5-optics.spec.ts']){
 const name=path.join(folder,file),out=ts.transpileModule(fs.readFileSync(name,'utf8'),{fileName:name,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});ok(out.diagnostics.length===0,'Sintaxis '+file);
}
console.log(`GENESIS 40.1-HF5R5: ${count} comprobaciones CPU y de integración estática superadas.`);
