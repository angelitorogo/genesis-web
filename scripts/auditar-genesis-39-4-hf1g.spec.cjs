'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/infrastructure/';let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const files=['surface-orbital-light-39.ts','surface-orbital-light-hf1g-39.spec.ts'];let e={};
for(const p of files){const s=fs.readFileSync(root+p,'utf8');const r=ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.length,0,p);if(p===files[0])new Function('exports','require',r.outputText)(e,n=>{eq(n,'three');return {};});}
const c=e.orbitalMetalContrastHF1g,g=e.orbitalArtificialGainHF1b;
eq(c(0),{diffuse:1,specular:1,sky:1,emission:1});eq(c(NaN),c(0));eq(c(-1),c(0));eq(c(2),c(1));ok(Math.abs(c(1).diffuse-.20)<1e-12);ok(Math.abs(c(1).specular-.52)<1e-12);eq(c(1).emission,0);
for(let i=1;i<=2000;i++){const n=i/2000,a=c((i-1)/2000),b=c(n);ok(b.diffuse<=a.diffuse&&b.diffuse>0);ok(b.specular<=a.specular&&b.specular>=b.diffuse);ok(b.sky<=a.sky&&b.sky>0);ok(b.emission<=a.emission&&b.emission>=0);for(const seg of [0,.5,1]){ok(Math.abs(g(seg,n)-(.16+.56*seg+.90*n))<1e-12);}}
const src=fs.readFileSync(root+files[0],'utf8');
for(const token of ['if(material instanceof THREE.MeshStandardMaterial)','outgoingLight -= hf1gHull * (totalDiffuse','totalSpecular * (1.0-hf1gSpecular)','mix(1.0,hf1gSky,hf1gHull)','u.hf1gHull.value=hull?1:0','material.color.copy(state.color)','material.emissive.copy(state.emission.color).multiplyScalar(contrast.emission)','!ring&&b.role===\'window\'','material.emissiveIntensity=gain*1.55','material.metalness=Math.max','material.roughness=Math.min','material.envMapIntensity=Math.max','material.emissive.copy(value.emission.color)'])ok(src.includes(token),token);
ok(!src.includes('.setColorAt('),'HF2R4: surface never repaints ring luminaires');ok(!src.includes('material.color.lerp('));ok(!src.includes('new THREE.InstancedMesh('));
console.log(`39.4-HF1g: ${checks} comprobaciones CPU/estáticas; ${files.length} TS transpilados. No implica compilación WebGL ni tipado completo.`);
