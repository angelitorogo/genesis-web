'use strict';
// CPU reference and actual R7/R8 shader string composition; no WebGL claim.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const base=path.join(__dirname,'../src/app/presentation/system');
const modules=new Map();let checks=0;
function ok(x,msg){assert.ok(x,msg);checks++;}
function eq(a,b){assert.equal(a,b);checks++;}
function load(name){if(modules.has(name))return modules.get(name);const file=path.join(base,name+'.ts');const source=fs.readFileSync(file,'utf8');const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const m={exports:{}};modules.set(name,m.exports);new Function('require','exports','module',js)(n=>n==='./system-scene-eclipses-orbvis1r8'?load(n.slice(2)):{},m.exports,m);return m.exports;}
const r8=load('system-scene-eclipses-orbvis1r8');
const atm=load('system-scene-atmosphere-material');
const bind=load('system-scene-eclipse-binding-orbvis1r8');
const hf=load('system-scene-orbital-hull-light-hf2r2');
const host={id:'host',center:[0,0,0],radius:1},a={id:'A',center:[100,0,0],radius:1},b={id:'B',center:[-100,0,0],radius:1},c={id:'C',center:[0,100,0],radius:1};
const tr=(p,s,occ)=>r8.eclipseTransmissionR8(p,s,occ).transmission;
eq(tr([2,0,0],a,[host]),1);eq(tr([-2,0,0],a,[host]),0);eq(tr([-2,0,0],b,[host]),1);eq(tr([-2,0,0],c,[host]),1);
const moon={id:'moon',center:[4,0,0],radius:.2};eq(tr([2,0,0],a,[host,moon]),0);eq(tr([2,0,0],a,[host,{...moon,center:[110,0,0]}]),1);
let partial=0,lit=0,shadow=0;
for(let i=0;i<7200;i++){const t=2*Math.PI*i/7200,p=[2*Math.cos(t),2*Math.sin(t),0];const x=tr(p,a,[host]),y=tr(p,b,[host]);ok(x>=0&&x<=1&&y>=0&&y<=1);ok(Math.abs(x-tr([-p[0],-p[1],0],b,[host]))<1e-8);ok(x+y>=1-1e-8,'opposite stars must not both be blocked');if(x===0)shadow++;else if(x===1)lit++;else partial++;}
ok(partial>0&&lit>0&&shadow>0,'finite star must yield umbra, penumbra and light');
const candidates=r8.eclipseCandidatesR8({...host,radius:3},a,[host,moon],true);ok(candidates.some(x=>x.id==='host'&&x.radius===1));ok(candidates.some(x=>x.id==='moon'));
const g=hf.previewStellarGeometryHF2R2({x:1,y:0,z:0,weight01:1,sourceRadiusSolar:1,distanceAuHF14:1},1);ok(Math.abs(g.radius/g.distance-695700/149597870.7)<1e-12);const fallback=hf.previewStellarGeometryHF2R2({x:1,y:0,z:0,weight01:1},1);ok(fallback.radius>0&&fallback.distance>fallback.radius);
// Run the actual production shader transformations with a minimal representative
// native chunk. The real ShaderLib composition is exercised by the Vitest spec.
const fragment='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}';
const chunk='IncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\npoint();\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\ndirectional();\n#endif';
const patched=hf.patchOrbitalHullFragmentHF2R2(bind.patchEclipseStandardFragmentR8(atm.patchOrbvis1r7DirectLighting(atm.patchSystemSceneDayNightFragmentShaderV1(fragment),chunk),true,chunk));
ok(patched.includes('HF2R2: ring receives only its explicit stars'));ok(patched.includes('ORBVIS.1R7 per-body stellar illumination'));ok(patched.includes('weight *= genesisR8T[genesisR7Index];'));ok(patched.includes('uGenesisR8Sources[genesisR7Index].xyz - (vHF2R5HullView - uGenesisR8CenterView)'));ok(!patched.includes('totalEmissiveRadiance *='));
// HF2R2a: preserve the approved HF1h visibility fixes from the user's real HF2R1.
const preview=fs.readFileSync(path.join(base,'../scientific-body-preview/scientific-body-preview.ts'),'utf8');
const satellite=fs.readFileSync(path.join(base,'system-scene-artificial-satellites-visciv2.ts'),'utf8');
ok(/import\s*\{[^}]*\bstabilizeOrbitalRenderabilityHF1h\b[^}]*\}\s*from\s*['"]\.\.\/system\/system-scene-artificial-satellites-visciv2['"]/.test(preview),'HF1h stabilizer import must be preserved');
ok(/const orbit = new THREE\.LineLoop\(orbitGeometry, orbitMaterial\);\s*orbit\.frustumCulled = false;\s*stabilizeOrbitalRenderabilityHF1h\(assetVisual\.group\);/.test(preview),'HF1h artificial asset and orbit visibility contract must be preserved');
ok(satellite.includes('export function stabilizeOrbitalRenderabilityHF1h('),'HF1h stabilizer must remain exported');
console.log(`HF2R2: ${checks} comprobaciones CPU/composición; ${lit} puntos iluminados, ${partial} penumbra, ${shadow} umbra.`);
