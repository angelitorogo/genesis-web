'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),dir='src/app/presentation/infrastructure/';
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const night=read(dir+'colsurf-n1-local-night.ts');
const ast=ts.createSourceFile('night.ts',night,ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS);
let count=0;const check=(condition,label)=>{assert.ok(condition,label);count++;};
// Evaluate the actual production conditions, not a second copy of the gates.
const candidates=[];function visit(n){if(ts.isIfStatement(n))candidates.push(n.expression.getText(ast));ts.forEachChild(n,visit);}visit(ast);
const gate=fragment=>{const matches=candidates.filter(c=>c.includes(fragment));assert.equal(matches.length,1,fragment);return matches[0];};
const initial=gate('moon.angularRadiusRadians<=0'),lazy=gate('!instance&&!moon.createVisual&&!physicalVisible'),last=gate('hf11r5OpticalHorizon(altitude,visualExtent)');
function evaluate(expression,context){return vm.runInNewContext(expression,context);}
const optical=(e,r)=>e+r>0;
for(const topographicOcclusionHF15R1 of [false,true])for(const visualExtent of [.002,.02,.1,.4,55*Math.PI/180])for(const altitude of [-Math.PI/2,-.4,-.08,-.035,-.02,-.001,0,.001,.04,.5])for(const physicalVisible of [false,true]){
 const ctx={topographicOcclusionHF15R1,visualExtent,altitude,opticalElevation:altitude,physicalVisible,instance:null,moon:{angularRadiusRadians:.003,directionWorld:{lengthSq:()=>1}},hf11r5OpticalHorizon:optical};
 check(evaluate(initial,ctx)===(!topographicOcclusionHF15R1&&!physicalVisible&&!optical(altitude,Math.PI/2-1e-6)),'Puerta inicial');
 check(evaluate(lazy,ctx)===(!topographicOcclusionHF15R1&&!physicalVisible),'Creación sin descarte por tangente');
 check(evaluate(last,ctx)===(!topographicOcclusionHF15R1&&!optical(altitude,visualExtent)),'Último contacto sin descarte por tangente');
}
check(night.includes('if(!topographicOcclusionHF15R1)instance.horizon=hf11r5BindHorizon(instance.object)'),'Plano de todas las capas exclusivamente en fallback');
check(night.includes('if(instance.horizon)hf11r5UpdateHorizon(instance.horizon,cameraPosition,normal)'),'Actualización exclusiva del plano existente');
check(night.includes('Oclusión por relieve · cobertura no medida'),'Diagnóstico no atribuye cobertura topográfica no medida');
check(night.includes('hf11r5Reflection(host.angularRadiusRadians,hostElevation')&&night.includes('const eclipses=hf14Snapshot(sources,bodies,normal,opticalRadii,observerEarth)'),'Física, eclipses y reflexión independientes');
check(night.includes('const inFrame=frustum.intersectsSphere(sphere)')&&night.includes('compositor.render(renderer,scene,camera,background,skyDraws)'),'Frustum y composición existentes');
for(const f of [dir+'colsurf-n1-local-night.ts',dir+'colsurf-n2-hf15r1-topographic-horizon.spec.ts'])check(ts.createSourceFile(f,read(f),ts.ScriptTarget.ES2022,true,ts.ScriptKind.TS).parseDiagnostics.length===0,'Sintaxis '+f);
console.log(`GENESIS HF15R2: ${count} comprobaciones de condiciones de producción e integración estática correctas. Pendiente WebGL y Vitest.`);
