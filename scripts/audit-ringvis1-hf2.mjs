import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
 const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 m._compile(result.outputText,f);
};
const {buildSystemSceneRingBandSpecsV1:build}=require('../src/app/presentation/system/system-scene-ring-bands-ringvis1-hf2.ts');
const {buildRingProfileRINGVIS1:profile}=require('../src/app/presentation/system/system-scene-ring-profile-ringvis1.ts');
const base={source:'GIANT_RING_PRESENTATION_PROXY_25_9',presenceAuthoritative:false,innerRadiusPlanetRadii:1.35,outerRadiusPlanetRadii:2.8,opticalDepth01:.55,iceFraction01:.65,dustFraction01:.2,presentationBaseColorHex:'#b8b2a1',presentationAccentColorHex:'#a0a5ad'};
let checks=0,cases=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const close=(a,b)=>ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
// Reference the pre-HF2 gap placement and opacity formula independently of new widths.
function mix(x){x>>>=0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);return (x^(x>>>16))>>>0;}
for(let seed=0;seed<256;seed++)for(let n=3;n<=9;n++)for(let g=0;g<=3;g++){
 const input={...base,presentationSeedUint32:seed,bandCount:n,gapCount:g};
 const a=build(input),slot=(base.outerRadiusPlanetRadii-base.innerRadiusPlanetRadii)/(n+g),nominal=slot*.88;
 const widths=a.map(b=>b.outerRadiusPlanetRadii-b.innerRadiusPlanetRadii);
 cases++;equal(a,build(input));equal(a.length,n);equal(new Set(widths.map(w=>w.toFixed(10))).size,n);
 close(a[0].innerRadiusPlanetRadii,base.innerRadiusPlanetRadii);close(a.at(-1).outerRadiusPlanetRadii,base.outerRadiusPlanetRadii-.12*slot);
 close(widths.reduce((x,y)=>x+y,0),n*nominal);
 ok(widths.every(w=>w>=nominal*.399999&&w<=nominal*1.600001),'width bounds');
 ok(Math.max(...widths)/Math.min(...widths)>2.8,'visible width variety');
 const gaps=new Set();let h=mix(seed^0xa341316c);
 while(gaps.size<g){h=mix(h+0x9e3779b9);gaps.add(1+h%Math.max(1,n+g-2));}
 const occupied=Array.from({length:n+g},(_,i)=>i).filter(i=>!gaps.has(i));
 for(let i=0;i<n;i++){
  const b=a[i];ok(b.outerRadiusPlanetRadii>b.innerRadiusPlanetRadii,'positive width');
  equal(b.colorHex,i%2?base.presentationAccentColorHex:base.presentationBaseColorHex);
  const opacity=Math.min(.96,Math.max(.10,base.opticalDepth01*(.72+.46*mix(seed+i*0x85ebca6b)/0xffffffff)+.05));
  close(b.opacity01,opacity);
  if(i)close(b.innerRadiusPlanetRadii-a[i-1].outerRadiusPlanetRadii,slot*(occupied[i]-occupied[i-1]-1+.12));
 }
}
const sample=build({...base,presentationSeedUint32:981,bandCount:7,gapCount:1});
for(const [ordinal,b] of sample.entries()){
 const input={seed:981,ordinal,opacity:b.opacity01,ice:base.iceFraction01,dust:base.dustFraction01,inner:b.innerRadiusPlanetRadii,outer:b.outerRadiusPlanetRadii};
 const p=profile(input);equal(p,profile(input));equal(p[3],0);equal(p.at(-1),0);ok(p.some((v,i)=>i%4===3&&v>0),'optical profile visible');
}
console.log(`RINGVIS.1-HF2: ${checks} comprobaciones CPU superadas en ${cases} configuraciones. Anchuras de ejemplo: ${sample.map(b=>(b.outerRadiusPlanetRadii-b.innerRadiusPlanetRadii).toFixed(4)).join(', ')} radios planetarios.`);
