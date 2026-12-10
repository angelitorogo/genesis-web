'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
const src=fs.readFileSync(process.env.HF1L_SOURCE||dir+'surface-orbital-light-39.ts','utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
const r=compile(src);assert.equal(r.diagnostics.length,0);
assert.equal(compile(fs.readFileSync(dir+'surface-orbital-hf1l-39.spec.ts','utf8')).diagnostics.length,0);
const e={};new Function('exports','require',r.outputText)(e,n=>{if(n==='three')return {};throw Error(n);});
let checks=0;const ok=(v,m)=>{assert.ok(v,m);checks++;};const close=(a,b)=>ok(Math.abs(a-b)<1e-11,`${a} != ${b}`);
const a=e.orbitalAtmosphereHF1j,t=e.orbitalTransmissionHF1b,b=e.orbitalOpticalBlendsHF1j;
for(let i=0;i<=100;i++)for(let j=0;j<=20;j++)for(const el of [0,.13,.3,.6,1])for(const sky of [0,.01,.1,.4,1,4,50])for(const hull of [false,true]){
 const n=i/100,d=j/20,h=b(n).atmosphericHazeBlend,v=a(d,el,n,sky,hull);
 const oldT=t(d*(1-.65*h),el),expected=t(d*(1-.16*h),el);
 const oldAir=(1-oldT)*(1+(Math.min(.20,.012/Math.max(1e-6,sky))-1)*h)*(hull?1-.58*h:1);
 close(v.transmission,expected);
 close(v.airlightScale,(1-expected)*(1+(Math.min(.85,.020/Math.max(1e-6,sky))-1)*(h-.80*h*(1-h)))*(hull?1-.28*h:1));
 if(n===0){close(v.transmission,oldT);close(v.airlightScale,oldAir);}
 if(d===0){close(v.transmission,1);close(v.airlightScale,0);}
 if(d>0&&n>0){ok(v.transmission<oldT);ok(v.transmission<t(d*(1-.35*h),el));ok(v.transmission>t(d,el));ok(v.airlightScale>=oldAir-1e-12);}
 if(n===1)ok(sky*v.airlightScale<=.012+1e-12);
 ok(v.transmission>=0&&v.transmission<=1&&v.airlightScale>=0);
}
for(const token of ['HF1J_HAZE_NIGHT=.84','HF1J_AIRLIGHT_NIGHT=.020','HF1L_AIRLIGHT_MAX_SCALE=.85','${HF1J_HAZE_NIGHT.toFixed(3)}','${HF1L_AIRLIGHT_MAX_SCALE.toFixed(3)}','${HF1J_AIRLIGHT_NIGHT.toFixed(3)}','invalidateOrbitalProgramHF1k(material)','orbitalOptics.HF1i.HF1j.HF1l'])ok(src.includes(token),token);
console.log(`39.4-HF1l: ${checks} comprobaciones CPU/estáticas; no equivale a render WebGL.`);
