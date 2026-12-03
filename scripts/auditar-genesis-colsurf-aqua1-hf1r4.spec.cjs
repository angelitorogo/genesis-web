/* CPU-only audit of the actual HF1R4 spatial index and HF16 disc integration. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const dir=path.join(__dirname,'../src/app/presentation/infrastructure');
const cache=new Map();
function load(name){
 if(cache.has(name))return cache.get(name);
 const source=fs.readFileSync(path.join(dir,name+'.ts'),'utf8');
 const result=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
 assert.equal(result.diagnostics.length,0,name);
 const mod={exports:{}};cache.set(name,mod.exports);
 new Function('module','exports','require',result.outputText)(mod,mod.exports,id=>load(id.replace(/^\.\//,'')));
 return mod.exports;
}
const {aquaHorizonHF1R4}=load('colsurf-aqua1-hf1r4-horizon');
const {hf16CreateHorizonBuilder,hf16DiscVisibility}=load('colsurf-n2-hf16-topographic-horizon');
let checks=0;
const check=(condition,message)=>{assert.ok(condition,message);checks++;};
let maxError=0;
const close=(a,b,tolerance=1e-10)=>{maxError=Math.max(maxError,Math.abs(a-b));check(Math.abs(a-b)<=tolerance,`${a} != ${b}`);};
const TAU=2*Math.PI;
const direction=(h,a)=>({x:Math.cos(h)*Math.sin(a),y:Math.sin(h),z:Math.cos(h)*Math.cos(a)});
const star=(h,a,r=.006,id='A')=>({id,direction:direction(h,a),angularRadius:r,distance:100});
// Same vertex/triangle count and radial LOD structure as the production patch.
// A deterministic synthetic sea, submerged bed, and elevated coastal hills.
function meshes(rings=126,sectors=168){
 const p=[0,-.002,0],w=[0,0,0],indices=[];
 for(let r=1;r<=rings;r++)for(let j=0;j<sectors;j++){
  const a=j*TAU/sectors,rad=.126*Math.pow(r/rings,1.4),x=rad*Math.sin(a),z=rad*Math.cos(a);
  const sea=-.1*(x*x+z*z),coast=.004*Math.exp(-((x-.017)**2+(z-.025)**2)/.00012);
  p.push(x,sea-.002+.002*Math.cos(x*70)*Math.sin(z*45)+coast,z);w.push(x,sea,z);
 }
 for(let j=0;j<sectors;j++)indices.push(0,1+j,1+(j+1)%sectors);
 for(let r=0;r<rings-1;r++)for(let j=0;j<sectors;j++){
  const a=1+r*sectors+j,b=1+r*sectors+(j+1)%sectors,c=a+sectors,d=b+sectors;indices.push(a,b,c,b,d,c);
 }
 const index=Uint32Array.from(indices);
 return [p,w].map(values=>({positions:Float64Array.from(values),indices:index}));
}
function dense(meshes,eye){
 const b=hf16CreateHorizonBuilder(eye);
 const point=(p,i)=>({x:p[i*3],y:p[i*3+1],z:p[i*3+2]});
 for(const m of meshes)for(let i=0;i<m.indices.length;i+=3){
  const a=point(m.positions,m.indices[i]),c=point(m.positions,m.indices[i+1]),d=point(m.positions,m.indices[i+2]);b.edge(a,c);b.edge(c,d);b.edge(d,a);
 }
 const profile=b.finish();assert.ok(profile,'fixture must cover 360°');return profile;
}
const full=meshes();
const eyes=[{x:.002,y:.007,z:.003},{x:-.013,y:.006,z:.017},{x:.025,y:.002,z:.021},{x:0,y:.04,z:0}];
let t=performance.now();const fast=aquaHorizonHF1R4(full,eyes[0]);const buildMs=performance.now()-t;
assert.ok(fast);check(fast.stats.queries===0,'no upfront angular raster');
check(fast.stats.edges===126672,'unique edges for two production-size meshes');
const denseTimes=[];
for(const eye of eyes){
 fast.setEye(eye);t=performance.now();const ref=dense(full,eye);denseTimes.push(performance.now()-t);
 for(let i=0;i<4096;i+=19){const a=i*TAU/4096;close(fast.profile.elevationAt(a),ref.elevationAt(a));close(fast.profile.elevationAt(a+.00071),ref.elevationAt(a+.00071));}
 for(const az of [-.0003,.25,.6,1.7,3.8,TAU-.0002]){
  const h=ref.elevationAt(az);
  for(const off of [-.014,-.006,-.003,0,.003,.006,.014])for(const optical of [0,.45,1]){
   const s=star(h+off,az),expected=hf16DiscVisibility(s,[],ref,optical),actual=hf16DiscVisibility(s,[],fast.profile,optical);
   close(actual.available,expected.available);close(actual.conditional,expected.conditional);
  }
  // The actual HF16 union-of-caps path (unchanged for the enclave).
  const s=star(h,az,.01),occ={...star(h+.006,az,.009,'B'),distance:10};
  const expected=hf16DiscVisibility(s,[occ],ref,.6),actual=hf16DiscVisibility(s,[occ],fast.profile,.6);
  close(actual.available,expected.available);close(actual.conditional,expected.conditional);
 }
 // Wide and polar discs use bounded quadrature, not a 360° scan.
 for(const s of [star(.2,.8,.25),star(1.48,1.1,.12)]){
  const a=hf16DiscVisibility(s,[],fast.profile,1),b=hf16DiscVisibility(s,[],ref,1);close(a.available,b.available,1e-10);close(a.conditional,b.conditional);
 }
}
// Rotation at a fixed eye (and zoom) must reuse the angular samples; clock can
// move a star forward/back without invalidating the geometry or the eye cache.
fast.setEye(eyes[0]);const sequence=Array.from({length:41},(_,i)=>star(-.018+i*.001,.35));
const first=sequence.map(s=>hf16DiscVisibility(s,[],fast.profile,1));
const q=fast.stats.queries,e=fast.stats.edgeTests,v=fast.stats.eyeChanges;
for(let i=0;i<20;i++){
 fast.setEye({...eyes[0],x:eyes[0].x+1e-15*Math.sin(i)});
 const reverse=sequence.slice().reverse().map(s=>hf16DiscVisibility(s,[],fast.profile,1)).reverse();
 check(JSON.stringify(reverse)===JSON.stringify(first),'exact clock reversal and fixed eye reuse');
}
check(fast.stats.queries===q&&fast.stats.edgeTests===e&&fast.stats.eyeChanges===v,'fixed eye performs no repeated edge work');
// Orbit and panorama paths with changing elevation and azimuth; three grazing
// stars per position deliberately exercise the expensive partial-disc path.
const times=[];let worstQueries=0,worstEdges=0;const start=fast.stats.edgeTests;
for(let i=0;i<180;i++){
 const eye={x:.02*Math.sin(i*.05),y:.005+.003*Math.cos(i*.05),z:.02*Math.cos(i*.05)};
 const q0=fast.stats.queries,e0=fast.stats.edgeTests;t=performance.now();fast.setEye(eye);
 for(let j=0;j<3;j++){
  const az=j*2+i*.01,h=fast.profile.elevationAt(az),s=star(h,az);
  const result=hf16DiscVisibility(s,[],fast.profile,1);check(result.available>=0&&result.available<=1&&result.conditional>=0&&result.conditional<=1,'finite partial exposure');
 }
 times.push(performance.now()-t);worstQueries=Math.max(worstQueries,fast.stats.queries-q0);worstEdges=Math.max(worstEdges,fast.stats.edgeTests-e0);
}
check(worstQueries<100,'no full horizon rebuild for three typical stellar sectors');
check((fast.stats.edgeTests-start)/180<fast.stats.edges,'average checks smaller than a single complete edge scan');
check(fast.stats.edges===126672,'immutable index reused throughout movement');
// Incomplete geometry must represent open bearings without NaN or false peaks.
const isolated=aquaHorizonHF1R4([{positions:new Float64Array([1,0,1,2,0,1,1,0,2]),indices:null}],{x:0,y:1,z:0});
check(isolated.profile.elevationAt(Math.PI)===-Math.PI/2,'uncovered bearing');
// Verify wiring of the production context, without claiming WebGL execution.
const context=fs.readFileSync(path.join(dir,'colvis3-native-terrain-t7i.ts'),'utf8');
check(context.includes('aquaIndexHF1R4=aquaHorizonHF1R4(meshes,observer)')&&context.includes('if(aquaIndexHF1R4===undefined)'),'index is created once');
check(context.includes('aquaIndexHF1R4?.setEye(observer)')&&context.includes('aqua.water.update(seconds,sky,localSources,observerHorizonHF1R3())'),'observer index feeds real water update');
check(context.includes('aquaIndexHF1R4=null;'),'index released at disposal');
const median=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
const sorted=times.slice().sort((a,b)=>a-b);
console.log(`HF1R4: ${checks} comprobaciones. Error máximo (radianes/fracciones): ${maxError.toExponential(3)}.`);
console.log(`Dos mallas: ${full[0].positions.length/3} vértices y ${full[0].indices.length/3} triángulos por malla. Índice: ${fast.stats.edges} aristas únicas.`);
console.log(`CPU sintética: construcción única ${buildMs.toFixed(2)} ms; perfil completo anterior mediana ${median(denseTimes).toFixed(2)} ms.`);
console.log(`180 posiciones / tres estrellas rasantes: mediana ${median(times).toFixed(2)} ms, P95 ${sorted[Math.floor(sorted.length*.95)].toFixed(2)} ms, máximo ${sorted.at(-1).toFixed(2)} ms. Máximo ${worstQueries} muestras angulares/posición; ${worstEdges} comprobaciones de aristas.`);
console.log('No es una medición de FPS ni una prueba del renderizador WebGL.');
