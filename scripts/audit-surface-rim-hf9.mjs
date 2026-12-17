// Pure production geometry, independently checked against faceted native globes.
// This is not a WebGL screenshot test. No new dependencies or package scripts.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(mod,file)=>{
 const result=ts.transpileModule(fs.readFileSync(file,'utf8'),{fileName:file,reportDiagnostics:true,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}});
 if(result.diagnostics?.some(d=>d.category===ts.DiagnosticCategory.Error))throw Error(file);
 mod._compile(result.outputText,file);
};
const {surfaceRimSealHF9}=require('../src/app/presentation/infrastructure/surface-rim-seal-hf9-396.ts');
const {surfaceNativeCutRadius39}=require('../src/app/presentation/infrastructure/surface-water-topology-39.ts');
let checks=0,raised=0,lowered=0;
const check=(condition,label)=>{assert.ok(condition,label);checks++;};
const tau=2*Math.PI;
function globe(scale,flattening,tilt,irregular){
 const points=[],indices=[],w=40,h=28;
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  const a=tau*i/w,b=Math.PI*j/h;
  const radius=1+(irregular?.012*Math.sin(3*a)*Math.sin(5*b):0);
  const x=radius*Math.sin(b)*Math.cos(a),y=radius*Math.cos(b)*flattening,z=radius*Math.sin(b)*Math.sin(a);
  points.push(scale*(x*Math.cos(tilt)-y*Math.sin(tilt)),scale*(x*Math.sin(tilt)+y*Math.cos(tilt)-1),scale*z);
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const a=j*(w+1)+i,b=a+1,c=a+w+1,d=c+1;
  if(j>0)indices.push(a,b,c);if(j<h-1)indices.push(b,d,c);
 }
 return {points,indices};
}
// Independent pointwise native height from 2D triangle areas, not the seal's
// chord clipping or candidate grid. Highest intersection, not the far side.
function heightAt(g,x,z){
 let top=-Infinity;
 const p=g.points,ix=g.indices;
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i]*3,b=ix[i+1]*3,c=ix[i+2]*3;
  if(x<Math.min(p[a],p[b],p[c])||x>Math.max(p[a],p[b],p[c])||z<Math.min(p[a+2],p[b+2],p[c+2])||z>Math.max(p[a+2],p[b+2],p[c+2]))continue;
  const area=(p[b+2]-p[c+2])*(p[a]-p[c])+(p[c]-p[b])*(p[a+2]-p[c+2]);
  if(Math.abs(area)<1e-25)continue;
  const u=((p[b+2]-p[c+2])*(x-p[c])+(p[c]-p[b])*(z-p[c+2]))/area;
  const v=((p[c+2]-p[a+2])*(x-p[c])+(p[a]-p[c])*(z-p[c+2]))/area;
  const w=1-u-v;
  if(Math.min(u,v,w)>=-1e-9)top=Math.max(top,u*p[a+1]+v*p[b+1]+w*p[c+1]);
 }
 return top;
}
for(const {scale,flattening,tilt,irregular,n,radius} of [
 {scale:1,flattening:1,tilt:.31,irregular:false,n:168,radius:.2},
 {scale:.007,flattening:.94,tilt:.81,irregular:true,n:336,radius:.32},
 {scale:1e4,flattening:1.04,tilt:.17,irregular:false,n:672,radius:.6},
 {scale:1,flattening:1,tilt:0,irregular:false,n:1344,radius:.3},
]){
 const g=globe(scale,flattening,tilt,irregular),rim=new Float32Array(n*3),clearance=scale*.000003;
 for(let i=0;i<n;i++){
  const a=tau*i/n,x=Math.fround(scale*radius*Math.cos(a)),z=Math.fround(scale*radius*Math.sin(a));
  // Mix both directions and cross the native surface within some chords.
  const y=heightAt(g,x,z)+scale*(.0025*Math.sin(9*a)+.0018*Math.cos(17*a));
  rim.set([x,y,z],i*3);
 }
 const original=Buffer.from(rim.buffer).toString('hex'),nativeOriginal=JSON.stringify(g);
 const seal=surfaceRimSealHF9(rim,g.points,g.indices,-scale,clearance);
 check(!!seal,'seal available');check(seal.unsupportedEdges===0,'all native rim chords supported');
 check(Buffer.from(rim.buffer).toString('hex')===original,'unchanged original rim');check(JSON.stringify(g)===nativeOriginal,'unchanged native vertices/indices');
 check(Buffer.from(seal.positions.buffer,0,rim.byteLength).toString('hex')===original,'bitwise original edge vertices');
 check(seal.sources.length===seal.positions.length/3,'all attributes mapped');
 check(seal.positions.every(Number.isFinite),'finite coordinates');
 check(seal.indices.every(i=>i<seal.positions.length/3),'valid indices');
 const byEdge=Array.from({length:n},()=>[]);
 for(let i=0;i<n;i++)byEdge[i].push([i*6,i*6+3]);
 for(let i=0;i<seal.upperSegments;i++){
  const id=2*n+i*4,a=seal.sources[id].a;byEdge[a].push([n*6+i*6,n*6+i*6+3]);
 }
 for(let i=0;i<n;i++){
  const j=(i+1)%n,ax=rim[i*3],az=rim[i*3+2],bx=rim[j*3],bz=rim[j*3+2],dx=bx-ax,dz=bz-az,d2=dx*dx+dz*dz;
  const xy=(id)=>[( (seal.positions[id*3]-ax)*dx+(seal.positions[id*3+2]-az)*dz)/d2,seal.positions[id*3+1]/scale];
  // Independent check in the plane of the actual seam triangles. An eye ray
  // crossing the original height gap at any of these points must hit a face.
  const tris=byEdge[i].flat().map(k=>[xy(seal.indices[k]),xy(seal.indices[k+1]),xy(seal.indices[k+2])]);
  const inside=(t,y,tri)=>{
   const [a,b,c]=tri,det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
   if(Math.abs(det)<1e-15)return false;
   const u=((t-a[0])*(c[1]-a[1])-(y-a[1])*(c[0]-a[0]))/det;
   const v=((b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(t-a[0]))/det;
   return Math.min(u,v,1-u-v)>=-2e-5;
  };
  for(const t of [.001,.05,.22,.5,.77,.95,.999]){
   const x=ax+dx*t,z=az+dz*t,patch=rim[i*3+1]+(rim[j*3+1]-rim[i*3+1])*t,native=heightAt(g,x,z);
   check(Number.isFinite(native),'native top independently resolved');
   check(Math.hypot(x,z)>surfaceNativeCutRadius39(radius*scale,n),'chord remains outside the existing cut');
   if(Math.abs(patch-native)<scale*2e-6)continue;
   if(patch>native)raised++;else lowered++;
   for(const f of [.02,.25,.5,.75,.98]){
    const y=(patch+(native-patch)*f)/scale;
    check(tris.some(tri=>inside(t,y,tri)),`open seam: scale=${scale}, edge=${i}, t=${t}, f=${f}`);
   }
  }
 }
 console.log(`HF9: ${n} chords, scale ${scale}, ${seal.upperSegments} upward joins, ${seal.indices.length/3} optical triangles, no uncovered sampled gaps.`);
}
check(raised>0&&lowered>0,'both directions exercised');
const fallback=surfaceRimSealHF9([-1,1,-1,1,1,-1,1,1,1,-1,1,1],[9,0,9,10,0,9,9,0,10],null,-2,.001);
check(fallback?.unsupportedEdges===4&&fallback.upperSegments===0,'missing native support does not invent an upper rim');
check(surfaceRimSealHF9([NaN,0,0],[],null,-2,.001)===null,'invalid geometry rejected');
console.log(`HF9: ${checks} comprobaciones geométricas superadas; ${raised} puntos con parche elevado, ${lowered} con globo elevado. Sin WebGL.`);
