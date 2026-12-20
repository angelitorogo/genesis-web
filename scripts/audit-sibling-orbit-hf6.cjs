const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const file=require('node:path').resolve(__dirname,'../src/app/presentation/infrastructure/colsurf-n2-hf11r6-sibling-orbit-coherence.ts');
const tr=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
assert.equal(tr.diagnostics.length,0);
const m={exports:{}};new Function('exports',tr.outputText)(m.exports);
const f=m.exports.hf11r6SiblingSeparation;let n=0;
for(const p of [.001,.02,.1,.3])for(const v of [p,p*1.5,p*2,.9])for(const sp of [.001,.01,.04]){
  const sv=sp*2.5;let last=-1;
  for(let i=0;i<=2000;i++){const a=i*Math.PI/2000,b=f(a,p,v,sp,sv);assert.ok(b>=last-1e-12&&b>=0&&b<=Math.PI+1e-12);last=b;n++;}
  if(v>p*1.0001){const contact=p+sp,visual=v+sv;assert.ok(Math.abs(f(contact,p,v,sp,sv)-visual)<1e-12);assert.ok(f(contact-1e-8,p,v,sp,sv)<visual&&f(contact+1e-8,p,v,sp,sv)>visual);n+=2;}
}
console.log(`HF6: ${n} comprobaciones numéricas de la proyección superadas`);
