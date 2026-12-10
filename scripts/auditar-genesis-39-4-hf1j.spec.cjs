'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/infrastructure/';let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++;};const close=(a,b)=>ok(Math.abs(a-b)<1e-11,`${a} != ${b}`);
const source=fs.readFileSync(root+'surface-orbital-light-39.ts','utf8');
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
const r=transpile(source);ok(r.diagnostics.length===0);ok(transpile(fs.readFileSync(root+'surface-orbital-hf1j-39.spec.ts','utf8')).diagnostics.length===0);
const e={};new Function('exports','require',r.outputText)(e,n=>{if(n==='three')return {};throw Error(n);});
const b=e.orbitalOpticalBlendsHF1j,a=e.orbitalAtmosphereHF1j,p=e.orbitalHullPeakHF1j;
for(let i=0;i<=200;i++){
 const n=i/200,blend=b(n),prev=b(Math.max(0,n-.005));
 ok(blend.orbitalMaterialNightBlend>=blend.atmosphericHazeBlend-1e-12);
 ok(blend.orbitalMaterialNightBlend>=prev.orbitalMaterialNightBlend-1e-12);ok(blend.atmosphericHazeBlend>=prev.atmosphericHazeBlend-1e-12);
 for(let j=0;j<=50;j++){
  const density=j/50;
  for(const el of [0,.15,.5,1])for(const hull of [false,true]){
   const d=a(density,el,0,.5,hull),night=a(density,el,1,.5,hull),v=a(density,el,n,.5,hull);
   close(d.transmission,e.orbitalTransmissionHF1b(density,el));close(d.airlightScale,1-d.transmission);
   ok(v.transmission>=d.transmission-1e-12&&v.transmission<=night.transmission+1e-12);
   ok(night.transmission<=1&&night.airlightScale*.5<=.012);ok(v.airlightScale>=0);
   if(density===0){close(v.transmission,1);close(v.airlightScale,0);}
   else ok(night.transmission>d.transmission&&night.transmission<1);
  }
  const peak=j*.1,v=p(peak,n);ok(v>=0&&v<=peak+1e-12);ok(v<=p(peak,Math.max(0,n-.005))+1e-12);
  close(p(peak,0),peak);ok(p(peak,1)<.14);if(peak<=.065)close(v,peak);
 }
 for(const peak of [0,.02,.04,.06,.065,.08,.2,1,4]){ok(p(peak+.001,n)>=p(peak,n)-1e-12);if(peak<=.065)close(p(peak,n),peak);}
}
for(const sky of [0,.01,.05,.4,1,4,50])for(const hull of [false,true]){const n=a(1,0,1,sky,hull);ok(sky*n.airlightScale<=.012+1e-12);}
for(const token of ['outgoingLight += hf1iNight*','outgoingLight*=mix(1.0,hf1jTarget/hf1jPeak,hf1jMetalBlend)','hf1jDensity=hf1bDensity*mix','hf1jAirlight=mix(1.0,hf1jNightAirlight,hf1jHazeBlend)','asset.lastObserver','const currentObserver=asset.lastObserver','u.hf1jMetalBlend.value=hull?','material.color.copy(state.color)','const gain=orbitalArtificialGainHF1b(','material.emissiveIntensity=gain*1.55','profile.assets.clear()'])ok(source.includes(token),token);
ok(source.indexOf('hf1jTarget/hf1jPeak')<source.indexOf('float hf1jDensity='));
console.log(`39.4-HF1j: ${checks} comprobaciones CPU/estáticas. No equivale a compilación Angular ni render WebGL.`);
