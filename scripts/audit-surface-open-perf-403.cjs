'use strict';
// CPU-only numerical audit; not a WebGL opening benchmark.
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const base='../src/app/presentation/infrastructure/';
const P=require(base+'surface-open-perf-403.ts'),R=require(base+'surface-river-performance-r11-hf1.ts'),A=require(base+'surface-aerial-camera-39.ts'),C=require(base+'surface-resource-cache-398.ts');
let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++;};const ok=(a)=>{assert.ok(a);checks++;};
const cache=new P.SurfaceContactCache403(8);const resolve=(x,z,b)=>b?null:x*2+z;
for(let i=0;i<10000;i++){const x=i%93-40,z=i%51*.000001,b=i%5===0;eq(cache.get(x,z,b,resolve),resolve(x,z,b));}
const cs=cache.stats();ok(cs.entries<=32);ok(cs.evictions>0);eq(cs.fullClears,0);
const repeated=new P.SurfaceContactCache403(32);let calls=0;for(let i=0;i<300;i++)eq(repeated.get(1,-2,true,()=>{calls++;return null;}),null);eq(calls,1);eq(repeated.get(1,-2,false,()=>4),4);
const p=[.1,.2,.3,.10000000001,.20000000001,.30000000001,0,-0,NaN,-0,0,NaN];const em=[0,0,1,1];
function oldIndex(positions,emission){const map=new Map(),unique=[],indices=[],enabled=[];for(let i=0;i<positions.length;i+=3){const x=positions[i],y=positions[i+1],z=positions[i+2],e=emission===true?1:emission?.[i/3]??0,key=`${Math.fround(x)}/${Math.fround(y)}/${Math.fround(z)}/${e}`;let id=map.get(key);if(id===undefined){id=unique.length/3;map.set(key,id);unique.push(x,y,z);enabled.push(e);}indices.push(id);}return {positions:unique,indices,enabled};}
eq(R.indexRoadVerticesHF1(p,em),oldIndex(p,em));
const input=[],flags=[];for(let i=0;i<2058816;i++){const j=i%469189;input.push((j%1009)*.00001,Math.sin(j*.11)*.000001,Math.floor(j/1009)*.00002);flags.push(j%7?1:0);}
let t=performance.now();const previous=oldIndex(input,flags),oldMs=performance.now()-t;t=performance.now();const current=R.indexRoadVerticesHF1(input,flags),newMs=performance.now()-t;eq(current,previous);
for(let i=0;i<2000;i++){const x=(i%50)/100,z=Math.floor(i/50)/100;const h=P.surfaceTriangleHeight403(0,2,0,1,5,0,0,6,1,x,z);ok(Math.abs(h-(2+3*x+4*z))<1e-12);}
eq(P.surfaceTriangleHeight403(0,0,0,1,1,0,0,1,1,2,2),null);eq(P.surfaceTriangleHeight403(0,0,0,1,1,0,2,2,0,0,0),null);
// Exact guards survive caller mutation, separate keys and eviction.
const guard=new Float32Array([1,2,3]),key='audit-perf403:roads',data={key,guards:[guard]},payload={positions:new Float64Array([1,3,7])};
ok(P.retainSurfaceStatic403(data,payload,24));eq(P.readSurfaceStatic403(data),payload);guard[1]=7;eq(P.readSurfaceStatic403(data),undefined);guard[1]=2;eq(P.readSurfaceStatic403(data),payload);eq(P.readSurfaceStatic403({key:key+'other',guards:[guard]}),undefined);eq(P.retainSurfaceStatic403(data,payload,C.surfaceResourceCache398.limitBytes),false);C.surfaceResourceCache398.delete(key);eq(P.readSurfaceStatic403(data),undefined);
// Real spatial-index consumer vs exhaustive exact triangle clipping.
const terrain=[],triangles=[];for(let z=0;z<20;z++)for(let x=0;x<20;x++){const v=(x,z)=>[x*.01,Math.sin(x*.31)*Math.cos(z*.2)*.003,z*.01];const a=v(x,z),b=v(x+1,z),c=v(x,z+1),d=v(x+1,z+1);for(const tr of [[a,b,c],[c,b,d]]){triangles.push(tr);terrain.push(...tr.flat());}}
const env=A.createAerialEnvelope39([{positions:terrain,indices:null}],0),point=v=>({x:v[0],y:v[1],z:v[2]});for(let i=0;i<300;i++){const x=(i%27)*.007,z=(i%31)*.006;const road=[[x,-.002,z],[x+.013,.0001,z+.002],[x+.002,-.001,z+.012]];const expected=triangles.reduce((h,g)=>Math.max(h,A.roadTriangleClearanceHF3(g,road)),0);ok(Math.abs(env.roadClearance(...road.map(point))-expected)<1e-13);}
console.log(JSON.stringify({checks,contactCache:cs,roadIndex:{inputVertices:input.length/3,outputVertices:current.positions.length/3,referenceMs:Math.round(oldMs),numericMs:Math.round(newMs),identical:true}},null,2));
