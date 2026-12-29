'use strict';
/** Executes only pure geometry specs with Node assertions; no Angular/GL claims. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),cache=new Map();let n=0,cases=0;
function ok(v,msg){assert.ok(v,msg);n++;}
function eq(a,b){assert.deepEqual(a,b);n++;}
function expect(a){return {toBe:b=>eq(a,b),toEqual:b=>eq(a,b),toBeNull:()=>eq(a,null),toBeUndefined:()=>eq(a,undefined),toBeGreaterThan:b=>ok(a>b,`${a} > ${b}`),toBeLessThan:b=>ok(a<b,`${a} < ${b}`),toBeLessThanOrEqual:b=>ok(a<=b,`${a} <= ${b}`),toHaveLength:b=>eq(a.length,b),toBeCloseTo:(b,d=2)=>ok(Math.abs(a-b)<.5*10**(-d),`${a} ≈ ${b}`),not:{toBe:b=>{assert.notStrictEqual(a,b);n++;},toEqual:b=>{assert.notDeepEqual(a,b);n++;}}};}
const test={describe:(_name,fn)=>fn(),it:(name,fn)=>{try{fn();cases++;}catch(e){throw new Error(name,{cause:e});}},expect};
function load(relative){const file=path.resolve(root,relative);if(cache.has(file))return cache.get(file);const mod={exports:{}};cache.set(file,mod.exports);const out=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});eq(out.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);new Function('module','exports','require',out.outputText)(mod,mod.exports,id=>id==='vitest'?test:load(path.resolve(path.dirname(file),id+'.ts')));return mod.exports;}
const base='src/app/presentation/infrastructure/';
load(base+'natural-night-lighting-4011.spec.ts');load(base+'colsurf-hf14-planet-sky.spec.ts');
const N=load(base+'natural-night-lighting-4011.ts');
for(const night of [0,.2,.34,.5,.75,1])for(const old of [0,.1,.4,1])for(const flux of [0,1e-12,1e-7,1e-5,.01,1]){
 const s={id:'a',label:'Luna',kind:'moon',direction:{x:1,y:0,z:0},physical:flux,color:{r:1,g:.7,b:.2},angularRadius:.01};
 const b=N.nightBudget4011([s,s,{...s,id:'b',kind:'ring',physical:flux*.4,color:{r:.2,g:.7,b:1}}],night,old);
 ok(b.display>=0&&b.display<=.075);ok(Math.abs(b.physical-flux*1.4)<1e-12);ok(Math.abs(b.display-b.diffuse-b.directional.reduce((a,x)=>a+x.gain,0))<1e-12);ok(b.directional.length<=2);ok(Object.values(b.diffuseColor).every(c=>c>=0&&c<=1+1e-12));
 if(night<=.34||flux===0)eq(b.display,0);
}
const files=['natural-night-lighting-4011.ts','natural-night-lighting-4011.spec.ts','colsurf-hf14-planet-sky.ts','colsurf-hf14-planet-sky.spec.ts','colsurf-n1-local-night.ts','colsurf-n1-local-night.spec.ts','colsurf-n2-hf11r4-sky-compositor.ts','colsurf-n2-hf11r4-optics.spec.ts','surface-orbital-light-39.ts','colvis3-native-terrain-t7i.ts','colvis3-native-terrain-t7i.spec.ts','colsurf-aqua1-water.ts','colsurf-aqua1-hf1r1.spec.ts'];
for(const file of [...files.map(f=>base+f),'src/app/presentation/scientific-body-preview/scientific-body-preview.ts']){
 const out=ts.transpileModule(fs.readFileSync(path.join(root,file),'utf8'),{fileName:file,compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022,experimentalDecorators:true},reportDiagnostics:true});eq(out.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
}
console.log(`GENESIS 40.11: ${n} comprobaciones CPU y de sintaxis; ${cases} casos de geometría ejecutados con Node (no Vitest).`);
