'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
const src=fs.readFileSync(process.env.HF1M_SOURCE||dir+'surface-orbital-light-39.ts','utf8');
const compile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
const r=compile(src);assert.equal(r.diagnostics.length,0);assert.equal(compile(fs.readFileSync(dir+'surface-orbital-hf1m-39.spec.ts','utf8')).diagnostics.length,0);
const e={};new Function('exports','require',r.outputText)(e,n=>{if(n==='three')return {};throw Error(n);});
let count=0;const ok=(v,m)=>{assert.ok(v,m);count++;},close=(a,b)=>ok(Math.abs(a-b)<1e-11,`${a} != ${b}`);
const t=e.orbitalTransmissionHF1b,a=e.orbitalAtmosphereHF1j,b=e.orbitalOpticalBlendsHF1j,w=e.orbitalDisplayVeilHF1m;
const tone=x=>x/(1+x);
for(let i=0;i<=100;i++)for(let j=0;j<=20;j++)for(const el of [0,.13,.3,.6,1])for(const sky of [0,.00014,.001,.02,.1,.4,1,4,50])for(const hull of [false,true]){
 const n=i/100,d=j/20,h=b(n).atmosphericHazeBlend,v=a(d,el,n,sky,hull),veil=w(d,el,n,hull);
 const oldT=t(d*(1-.35*h),el),oldAir=(1-oldT)*(1+(Math.min(.24,.018/Math.max(1e-6,sky))-1)*h)*(hull?1-.58*h:1);
 close(v.transmission,t(d*(1-.16*h),el));
 close(v.airlightScale,(1-v.transmission)*(1+(Math.min(.85,.020/Math.max(1e-6,sky))-1)*(h-.8*h*(1-h)))*(hull?1-.28*h:1));
 close(veil,hull?0:.8*h*(1-t(d,el)/v.transmission));
 if(n===0||d===0){close(v.transmission,oldT);close(v.airlightScale,oldAir);close(veil,0);}
 if(n>0&&d>0){ok(v.transmission<oldT);ok(v.airlightScale>=oldAir-1e-12);ok(v.transmission*(1-veil)<oldT);}
 ok(v.transmission*(1-veil)>=t(d,el)-1e-12);ok(veil>=0&&veil<=1);if(n===1)ok(sky*v.airlightScale<=.012+1e-12);
 if(hull)close(veil,0);
 // Channel contrast before display mapping: independent of the hue of sky radiance.
 const x=.04,y=hull ? .12 : 2;
 const lo=x*v.transmission+sky*v.airlightScale,hi=y*v.transmission+sky*v.airlightScale;
 close(hi-lo,(y-x)*v.transmission);ok(hi>lo);if(sky===0&&d>0)ok(lo>0);
}
for(const n of [.5,.75,1])for(const el of [0,.4,1])for(const hull of [true,false]){
 const sky=.4*(1-n+.00035*n),h=b(n).atmosphericHazeBlend,T=t(1*(1-.35*h),el),A=(1-T)*(1+(Math.min(.24,.018/Math.max(1e-6,sky))-1)*h)*(hull?1-.58*h:1),v=a(1,el,n,sky,hull),veil=w(1,el,n,hull);
 const after=x=>tone(x*v.transmission+sky*v.airlightScale)*(1-veil)+sky*veil,before=x=>tone(x*T+sky*A);
 const lo=hull ? .035 : .4,hi=hull ? .10 : 2;
 ok(after(hi)>after(lo));ok(after(hi)-after(lo)<before(hi)-before(lo),'display contrast');if(hull)ok(after(lo)>.01);
 if(el===0)console.log(`${n===1?'Noche':`n=${n}`} ${hull?'metal':'lámpara'}: contraste ${((after(hi)-after(lo))/(before(hi)-before(lo))*100).toFixed(1)}% de HF1l (Reinhard de referencia)`);
}
for(const token of ['HF1J_HAZE_NIGHT=.84','HF1M_TWILIGHT_AIRLIGHT=.80','HF1M_HULL_AIRLIGHT=.30','HF1M_DISPLAY_VEIL=.80','hf1mDayTransmission/hf1bTransmission','hf1mHullAirlight','if(hf1mVeil>0.0)','invalidateOrbitalProgramHF1k(material)','orbitalOptics.HF1i.HF1j.HF1l.HF1m'])ok(src.includes(token),token);
ok(src.indexOf('float hf1mVeil=')>src.indexOf('#include <tonemapping_fragment>'));
console.log(`39.4-HF1m: ${count} comprobaciones CPU/estáticas; no equivale a render WebGL.`);
