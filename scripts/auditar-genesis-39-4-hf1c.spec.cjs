const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/infrastructure/';
let checks=0; const ok=(x,m)=>{assert.ok(x,m);checks++;}; const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const p='surface-orbital-light-39.ts'; const code=fs.readFileSync(root+p,'utf8');
const r=ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
eq(r.diagnostics.length,0,'transpilacion TS');
// HF1g supersedes the former compulsory silver tint and blanket panel emission.
for(const token of ['const gain=orbitalArtificialGainHF1b(','material.metalness=Math.max','material.roughness=Math.min','material.envMapIntensity=Math.max','orbitalMetalContrastHF1g','asset.windowMaterials.has(material)','material.emissive.copy(state.emission.color).multiplyScalar(contrast.emission)']) ok(code.includes(token),token);
ok(!code.includes('material.color.lerp(new THREE.Color(0xc9d4e3)'),'no global whitening');
const shared=fs.readFileSync('src/app/presentation/system/system-scene-orbital-illumination-visciv6j.ts','utf8');
for(const token of ['polygonOffset:true','depthTest:true','depthWrite:false','mesh.renderOrder = 2']) ok(shared.includes(token),token);
const e={}; new Function('exports','require',r.outputText)(e,n=>{if(n==='three') return {}; return {};});
ok(typeof e.orbitalArtificialGainHF1b==='function','gain export'); ok(typeof e.orbitalTransmissionHF1b==='function','transmission export');
for(let i=0;i<=120;i++){ const x=i/120; ok(e.orbitalArtificialGainHF1b(x,1)>=e.orbitalArtificialGainHF1b(x,0),'observer-night monotonic'); }
console.log(`39.4-HF1c: ${checks} comprobaciones estaticas/CPU correctas. WebGL no ejecutado.`);
