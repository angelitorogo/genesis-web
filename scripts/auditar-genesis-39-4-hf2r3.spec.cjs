'use strict';
// CPU / shader composition only. Vitest exercises native Three.js material hooks.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const base=path.join(__dirname,'../src/app/presentation/system');
const modules=new Map();let checks=0;
function ok(x,msg){assert.ok(x,msg);checks++;}
function eq(a,b){assert.equal(a,b);checks++;}
function load(name){if(modules.has(name))return modules.get(name);const source=fs.readFileSync(path.join(base,name+'.ts'),'utf8');const js=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;const m={exports:{}};modules.set(name,m.exports);new Function('require','exports','module',js)(n=>['./system-scene-eclipses-orbvis1r8','./system-scene-orbital-irradiance-hf2r3'].includes(n)?load(n.slice(2)):{},m.exports,m);return m.exports;}
const r8=load('system-scene-eclipses-orbvis1r8'),{orbitalArtificialActivationHF2R3:activate}=load('system-scene-orbital-irradiance-hf2r3'),hf=load('system-scene-orbital-hull-light-hf2r2'),atm=load('system-scene-atmosphere-material'),bind=load('system-scene-eclipse-binding-orbvis1r8');
const sphere=(id,x,y,z,radius)=>({id,center:[x,y,z],radius});
const host=sphere('host',0,0,0,1),a=sphere('A',1e6,0,0,1),b=sphere('B',-1e6,0,0,1),z=sphere('Z',0,0,1e6,1);
const tr=(p,s,occ=[host])=>r8.eclipseTransmissionR8(p,s,occ).transmission;
for(const r of [1.5,2,3]){
  let shadow=0,lit=0;
  for(let i=0;i<7200;i++){
    const t=i*Math.PI/3600,p=[r*Math.cos(t),r*Math.sin(t),0],v=tr(p,a),em=activate([1],[v]);
    ok(em>=0&&em<=1); if(v===0){shadow++;eq(em,1);} if(v===1){lit++;eq(em,0);}
    eq(tr(p,z),1);eq(activate([1],[tr(p,z)]),0);
    eq(activate([1,1],[v,tr(p,b)]),0);
  }
  ok(Math.abs(shadow/7200-Math.asin(1/r)/Math.PI)<.001);ok(lit>3600);
  console.log(`Radio ${r}: umbra ${(shadow/72).toFixed(2)} %, campo de sombra no hemisférico (relleno metálico).`);
}
eq(tr([-1.1,1.3,0],a),1);eq(activate([1],[1]),0);eq(activate([1],[0]),1);eq(activate([0,0,0],[0,0,0]),0);eq(activate([1,.5],[0,1]),0);eq(activate([1,.03],[0,1]),1);eq(activate([1,1,1],[0,0,0]),1);eq(activate([1,1,1],[0,1,0]),0);
const moon=sphere('moon',4,0,0,.2);eq(tr([2,0,0],a,[host,moon]),0);eq(tr([2,0,0],a,[host,sphere('behind',1.8,0,0,.05)]),1);eq(tr([2,0,0],a,[host,sphere('beyond',2e6,0,0,10)]),1);
const finite=sphere('finite',100,0,0,1);let last=1,partial=0;
for(let i=0;i<=1000;i++){const t=tr([-2,.90+i*.0002,0],finite);const e=activate([1],[t]);ok(e<=last+1e-8);if(e>0&&e<1)partial++;last=e;}
ok(partial>0);eq(last,0);
const fragment='#include <common>\nvoid main(){\n#include <lights_fragment_begin>\n#include <lights_fragment_end>\n#include <opaque_fragment>\n}';
const chunk='IncidentLight directLight;\n#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )\npoint();\n#endif\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )\ndirectional();\n#endif';
const pbr=hf.patchOrbitalHullFragmentHF2R3(hf.patchOrbitalHullFragmentHF2R2(bind.patchEclipseStandardFragmentR8(atm.patchOrbvis1r7DirectLighting(atm.patchSystemSceneDayNightFragmentShaderV1(fragment),chunk),true,chunk)),2);
const lamp=hf.patchOrbitalLampFragmentHF2R3(fragment);
for(const shader of [pbr,lamp]){ok(shader.includes('uniform vec3 uHF2R3Irradiance;'));ok(shader.includes('uGenesisR8Occultors'));}
ok(!pbr.includes('genesisHF2R3Activation(uHF2R3Irradiance,'));eq((pbr.match(/float genesisHF2R3Activation\(/g)||[]).length,1);ok(!lamp.includes('genesisHF2R3Activation('));
ok(pbr.includes('weight *= genesisR8T[genesisR7Index]'));ok(pbr.includes('outgoingLight-totalEmissiveRadiance'));ok(pbr.includes('hf2r3Tint*hf2r3Radiance+hf2r3Bounce'));ok(lamp.includes('outgoingLight += vec3(0.035,0.045,0.055)*clamp(hf2r3Lens,0.0,1.0)'));ok(!lamp.includes('outgoingLight * hf2r3Activation'));
console.log(`HF2R3: ${checks} comprobaciones CPU y composición GLSL; no ejecución GPU.`);
