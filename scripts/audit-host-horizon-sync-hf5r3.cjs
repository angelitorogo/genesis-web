'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const {hostHorizonSyncHF5R3:sync}=require('../'+dir+'host-horizon-sync-hf5r3.ts');
const {hostLocalReflectionHF5R2:local}=require('../'+dir+'host-reflection-continuity-hf5r2.ts');
const {hf11r5Reflection:old}=require('../'+dir+'colsurf-n2-hf11r5-optics.ts');
const {hf11r4LinearHex:hex}=require('../'+dir+'colsurf-n2-hf11r4-optics.ts');
const {hostTerrainGainsHF5:gains}=require('../'+dir+'host-night-fill-hf5.ts');
let n=0;const ok=(b,msg)=>{assert.ok(b,msg);n++;};
const z={x:0,y:0,z:1},light={direction:z,gain:1,colorHex:'#ffffff'},color=hex('#ae4738');
const disk=(e,r)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=h=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
for(const r of [.001,.003,.02,.08,.2,.4])for(const optical of [r*.5,r,r*2,Math.min(.95,r*8)])for(const h of [-.04,0,.03])for(const legacy of [false,true]){
 const p=profile(h),es=Array.from({length:101},(_,i)=>-.99+1.98*i/100);
 let prev=0;const result=[];
 for(const e of es){
  const s=sync(disk(e,r),optical,[],p,legacy);const a=local(r,e,z,.25,color,[light],s.effective01);const g=gains(a,1);result.push(a.visual01);
  ok(s.effective01===Math.min(s.physical01,s.projected01),'Visibilidad compartida sin doble atenuación');
  ok(a.visual01>=prev-1e-9&&a.visual01<=.16,'Transición monótona y tope previo');prev=a.visual01;
  if(e+optical<=h||legacy&&e+optical<=0){ok(s.projected01===0&&a.visual01===0,'Disco óptico completamente oculto');ok(g.hemisphere===0&&g.directional===0,'Sin relleno residual');}
  if(s.physical01===0)ok(a.visual01===0,'Magnificación no crea irradiancia');
  if(s.effective01===1&&e>=r)ok(JSON.stringify(a)===JSON.stringify(old(r,e,z,.25,color,[light])),'Ganancia íntegra con disco expuesto');
  ok(g.directional<=.0832+1e-12&&g.hemisphere<=.0616+1e-12,'Tope material previo');
 }
 const reverse=es.slice().reverse().map(e=>local(r,e,z,.25,color,[light],sync(disk(e,r),optical,[],p,legacy).effective01).visual01).reverse();
 ok(JSON.stringify(reverse)===JSON.stringify(result),'Avance y retroceso idénticos');
}
const d=disk(0,.02),fore={...d,id:'near',distance:1,angularRadius:.03};
ok(sync(d,.2,[fore],profile(0),false).effective01===0,'Eclipse físico total conservado');
ok(sync(d,.2,[],profile(0),false).effective01>.49,'Fracción parcial sin producto');
ok(sync(d,0,[],profile(0),false).effective01===0,'Proyección no válida no ilumina');
const nearContact=sync(disk(-.012,.02),.01,[],profile(0),false);ok(nearContact.physical01>0&&nearContact.effective01===0,'Contacto de disco proyectado más pequeño');
const magnified=sync(disk(-.03,.02),.2,[],profile(0),false);ok(magnified.projected01>0&&magnified.effective01===0,'Limbo exclusivamente óptico');
const night=fs.readFileSync(path.join(root,dir,'colsurf-n1-local-night.ts'),'utf8');
const preview=fs.readFileSync(path.join(root,'src/app/presentation/scientific-body-preview/scientific-body-preview.ts'),'utf8');
ok(night.includes('hf4ProjectedSolidAngle(projected,projectedInstance.solidInscribedRadiusHF4??projectedInstance.nativeRadius)'),'Usa proyección sólida real');
ok(night.includes('hostHorizonHF5R3,!topographicOcclusionHF15R1).effective01'),'Perfil y clipping del visor');
ok(night.indexOf('hostHorizonSyncHF5R3(localDiscHF16')<night.indexOf('planetshine.intensity=reflectedGains.directional'),'Visibilidad antes de las luces del mismo frame');
ok(night.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness)'),'Ambas rutas de terreno comparten resultado');
ok(preview.includes('hostEyeHF5R3=eye??this.aerialPoseCacheHF1?.pose.eye'),'Posición del ojo libre/aéreo real');
ok(preview.includes('horizonHF16(hostEyeHF5R3)'),'Reutiliza índice del horizonte del ojo');
for(const f of [dir+'host-horizon-sync-hf5r3.ts',dir+'host-horizon-sync-hf5r3.spec.ts',dir+'colsurf-n1-local-night.ts',dir+'colsurf-n2-hf11r5-optics.spec.ts','src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const out=ts.transpileModule(fs.readFileSync(path.join(root,f),'utf8'),{fileName:f,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});ok(out.diagnostics.length===0,'Sintaxis '+f);
}
console.log(`GENESIS 40.1-HF5R3: ${n} comprobaciones CPU y de integración estática superadas.`);
