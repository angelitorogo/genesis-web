import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
 const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
 assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
 m._compile(result.outputText,f);
};
const root='../src/app/presentation/system/';
const {previewRingBacklightRINGVIS1HF3:backlight}=require(root+'system-scene-ring-backlight-ringvis1-hf3.ts');
const {eclipseTransmissionR8:transmission,eclipseCandidatesR8:candidates}=require(root+'system-scene-eclipses-orbvis1r8.ts');
let checks=0;
const ok=(v)=>{assert.ok(v);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const source={id:'star',center:[1e5,0,0],radius:1};
for(const centre of [[0,0,0],[17,-3,19],[-100,56,30]])for(const radius of [.001,1,1000])for(let i=0;i<360;i+=3){
 const a=i*Math.PI/180;
 const camera=centre.map((v,k)=>v+radius*[10*Math.cos(a),4,10*Math.sin(a)][k]);
 const b=backlight(centre,camera,source);
 ok(b!==null);ok(Math.abs(Math.hypot(...b.direction)-1)<1e-12);
 ok(Math.abs(Math.hypot(...b.sphere.center)-1e5)<1e-8);equal(b.sphere.radius,source.radius);
 const towardCamera=camera.map((v,k)=>v-centre[k]);
 ok(Math.abs(b.direction.reduce((sum,v,k)=>sum+v*towardCamera[k],0)/Math.hypot(...towardCamera)+1)<1e-12);
 const star={...b.sphere,center:b.sphere.center.map((v,k)=>centre[k]+radius*v),radius:b.sphere.radius*radius};
 const host={id:'host',center:centre,radius};
 const near=centre.map((v,k)=>v+radius*[2*Math.cos(a),0,2*Math.sin(a)][k]);
 const far=centre.map((v,k)=>v-radius*[2*Math.cos(a),0,2*Math.sin(a)][k]);
 const side=centre.map((v,k)=>v+radius*[-2*Math.sin(a),0,2*Math.cos(a)][k]);
 equal(transmission(near,star,[host]).transmission,0);
 equal(transmission(far,star,[host]).transmission,1);
 equal(transmission(side,star,[host]).transmission,1);
 ok(candidates({...host,radius:3*radius},star,[host],true).some(v=>v.id==='host'));
}
equal(backlight([0,0,0],[0,0,0],source),null);
equal(backlight([0,0,0],[0,0,1],{...source,radius:0}),null);
equal(backlight([0,0,0],[0,0,1],{...source,center:[0,0,0]}),null);
equal(source,{id:'star',center:[1e5,0,0],radius:1});
console.log(`RINGVIS.1-HF3: ${checks} comprobaciones CPU superadas. Contraluz, sombra R8 y escala. No es validación WebGL.`);
