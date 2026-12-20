'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
require.extensions['.ts']=(m,p)=>{const out=ts.transpileModule(fs.readFileSync(p,'utf8'),{fileName:p,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});assert.equal(out.diagnostics.length,0);m._compile(out.outputText,p);};
const {hostVisibleFractionHF5R2:visible,hostLocalReflectionHF5R2:local}=require('../'+dir+'host-reflection-continuity-hf5r2.ts');
const {hf11r5Reflection:old}=require('../'+dir+'colsurf-n2-hf11r5-optics.ts');
const {hf11r4LinearHex:hex}=require('../'+dir+'colsurf-n2-hf11r4-optics.ts');
const {hostTerrainGainsHF5:gains}=require('../'+dir+'host-night-fill-hf5.ts');
let n=0;const ok=(b,msg)=>{assert.ok(b,msg);n++;};
const z={x:0,y:0,z:1},src={direction:z,gain:1,colorHex:'#ffffff'};
const disc=(e,r)=>({id:'host',direction:{x:0,y:Math.sin(e),z:-Math.cos(e)},angularRadius:r,distance:20});
const profile=h=>({elevations:new Float64Array(360).fill(h),minimum:h,maximum:h,elevationAt:()=>h});
for(const r of [.001,.003,.02,.08,.2,.6])for(const a of [.06,.25,.7])for(const color of ['#ae4738','#287ac6','#80aa65','#a664c2','#ffffff']){
 const p=hex(color);
 for(const e of [r,.8,1.2]){const v=visible(disc(e,r),[],profile(0));ok(v===1,'Disco completo');ok(JSON.stringify(local(r,e,z,a,p,[src],v))===JSON.stringify(old(r,e,z,a,p,[src])),'Ganancia original íntegra');}
 for(const h of [-r*1.5,0,r*.5]){
  const terrain=profile(h);let prev=0;
  for(let i=0;i<=100;i++){
   const e=h-r*1.1+2.2*r*i/100,v=visible(disc(e,r),[],terrain),s=local(r,e,z,a,p,[src],v),g=gains(s,1);
   ok(v>=0&&v<=1&&s.visual01>=0&&s.visual01<=.16,'Fracción y presupuesto');
   ok(s.visual01>=prev-1e-9,'Transición monótona');prev=s.visual01;
   ok(g.directional<=.0832+1e-12&&g.hemisphere<=.0616+1e-12,'Tope HF5');
   if(v>0)ok(s.visual01>0&&g.hemisphere>0,'Disco físico iluminado sin corte');else ok(s.visual01===0&&g.hemisphere===0,'Disco oculto sin emisión');
   ok(local(r,e,z,a,p,[{...src,gain:0}],v).visual01===0,'Eclipse total');
   ok(local(r,e,z,a,p,[{...src,direction:{x:0,y:0,z:-1}}],v).visual01===0,'Fase nueva');
   ok(gains(s,0).hemisphere===0,'Sin refuerzo diurno');
  }
 }
}
const h=disc(0,.02),fore={...h,id:'near',distance:1,angularRadius:.03};
ok(visible(h,[fore],profile(0))===0,'Ocultación total');ok(visible(h,[{...fore,distance:30}],profile(0))>.49,'Cuerpo posterior no oculta');
ok(visible(disc(-.04,.02),[])===0,'No usar disco óptico ampliado');
const text=fs.readFileSync(path.join(root,dir,'colsurf-n1-local-night.ts'),'utf8');
ok(text.includes('hostHorizonSyncHF5R3(localDiscHF16(disc),projectedAngleHF5R3,occultors,'),'Perfil real y ocultadores en el visor');
ok(text.includes('hostTerrainGainsHF5(localReflectionHF5R2,darkness)'),'Una sola visibilidad en ambos materiales');
ok(text.includes('hostIlluminatedTintHF5R1(atlas,eye,lights)'),'Cromática del atlas conservada');
for(const f of ['host-reflection-continuity-hf5r2.ts','host-reflection-continuity-hf5r2.spec.ts','colsurf-n1-local-night.ts']){
 const out=ts.transpileModule(fs.readFileSync(path.join(root,dir,f),'utf8'),{fileName:f,compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});ok(out.diagnostics.length===0,'Sintaxis '+f);
}
console.log(`GENESIS 40.1-HF5R2: ${n} comprobaciones CPU y de integración estática superadas.`);
