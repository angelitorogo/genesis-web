'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/infrastructure/';let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const load=(file)=>{const src=fs.readFileSync(root+file,'utf8');const r=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.length,0,file);const exports={};new Function('exports','require',r.outputText)(exports,n=>{if(n==='three')return {};throw Error(n);});return {src,exports};};
const {src:depth,exports:d}=load('surface-orbital-depth-39.ts');
const {src:optics,exports:o}=load('surface-orbital-light-39.ts');
const range=d.orbitalIndependentDepthRangeHF1i;
for(let i=1;i<=200;i++)for(let j=1;j<=120;j++){
 const closest=i*.008,farthest=closest+j*.09,cos=.12+.87*j/120;
 const r=range(.000001,cos,closest,farthest);
 ok(r&&r.near>0&&r.far>r.near);ok(r.near<closest*cos);ok(r.far>farthest);
 // The entire visible radial shell must fit, including a satellite beyond
 // the original terrestrial far. No old-frustum prefilter is permitted.
 for(const c of [cos,(1+cos)*.5,1]){ok(closest*c>r.near);ok(farthest*c<r.far);}
}
ok(Math.abs(range(.001,.6,0,20).near-.000022)<1e-12);eq(range(.001,0,1,10),null);eq(range(.001,.6,NaN,10),null);
// Historical gain/contrast functions are intentionally unchanged.
for(let i=0;i<=1000;i++){const n=i/1000;for(const seg of [0,.5,1])eq(o.orbitalArtificialGainHF1b(seg,n),.16+.56*seg+.90*n);}
eq(o.orbitalMetalContrastHF1g(0),{diffuse:1,specular:1,sky:1,emission:1});
for(const t of ['hf1iNight.value=hull?night*night*(3-2*night):0','if(hf1gHull > 0.5 && hf1iNight > 0.0)','reflect(-hf1iV,hf1iN)','hf1iLocalBounce','faceSources.get(obj)','outgoingLight += hf1iNight*','layer.sourceHF1f'])ok(optics.includes(t),t);
for(const t of ['ray.set(x,y,0).applyMatrix4(camera.projectionMatrixInverse)','o.getMatrixAt(i,instanceMatrix)','orbitalIndependentDepthRangeHF1i(camera.near,minCos,closest,farthest)','renderer.clearDepth();renderer.render(scene,opticalCamera)','o.layers.mask=mask'])ok(depth.includes(t),t);
ok(!depth.includes('frustum.intersectsSphere(sphere)'));
for(const file of ['surface-orbital-hf1i-39.spec.ts','surface-orbital-depth-hf1d-39.spec.ts']){const r=ts.transpileModule(fs.readFileSync(root+file,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.length,0,file);}
console.log(`39.4-HF1i: ${checks} comprobaciones CPU/estáticas. No equivale a Vitest/Three/WebGL real.`);
