'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root=path.resolve(__dirname,'../src/app/presentation');let checks=0;
const ok=(v,m)=>{assert.ok(v,m);checks++};const eq=(a,b)=>{assert.deepEqual(a,b);checks++};const near=(a,b)=>ok(Math.abs(a-b)<1e-10,`${a} != ${b}`);
class Vec{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}lengthSq(){return this.x**2+this.y**2+this.z**2;}clone(){return new Vec(this.x,this.y,this.z);}normalize(){const n=Math.sqrt(this.lengthSq());if(n){this.x/=n;this.y/=n;this.z/=n;}return this;}dot(v){return this.x*v.x+this.y*v.y+this.z*v.z;}}
const cache=new Map();const three={Vector3:Vec,MathUtils:{degToRad:v=>v*Math.PI/180}};
function load(file){const p=path.resolve(root,file);if(cache.has(p))return cache.get(p);const e={};cache.set(p,e);const r=ts.transpileModule(fs.readFileSync(p,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});eq(r.diagnostics.filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);new Function('exports','require',r.outputText)(e,n=>n==='three'?three:load(path.resolve(path.dirname(p),n+'.ts')));return e;}
const a=load('infrastructure/artificial-lighting-408.ts'),s=load('infrastructure/surface-settlement-catalog-39.ts'),c=load('infrastructure/vida38-colonial-night-lighting-38-6c3.ts'),g=load('infrastructure/colsurf-n2-stellar-horizon-occlusion.ts'),city=load('system/system-scene-civilization-host-light-visciv6d.ts'),atlas=load('system/system-scene-planet-night-lights-visciv1.ts'),gpu=load('system/system-scene-urban-night-hf4g.ts');
const up=new Vec(0,1,0),star={x:0,y:1,z:0,weight01:1,physicallyResolved:true};
for(const w of [[1],[.7,.3],[.6,.3,.1]])for(let i=0;i<=100;i++)for(const other of [0,.2,1]){
 const t=i/100,src=w.map((weight01,j)=>({...star,weight01,transmission01:j===0?t:other}));const remain=w.reduce((sum,v,j)=>sum+v*(j===0?t:other),0);
 near(a.artificialRegionalExposure408(0,1,0,src),remain);near(s.surfaceArtificialNightXYZ39(0,1,0,src),1-remain*remain*(3-2*remain));
 near(c.vida38ColonialDirectStellarExposure386c3(up,w.map(()=>up),new Vec(w[0]*t,(w[1]??0)*other,(w[2]??0)*other)),remain);
 near(g.colsurfN2HF7Exposure(up,src,true),remain);near(g.colsurfN2HF7Exposure(up,src),remain);
 const atm=src.map(v=>({...v,atmosphereDirect404:.5}));near(g.colsurfN2HF7Exposure(up,atm,true),remain*.59);near(g.colsurfN2HF7Exposure(up,atm),remain);
}
for(let i=0;i<=1000;i++){
 const angle=i/500-1,source={x:Math.sqrt(Math.max(0,1-angle*angle)),y:angle,z:0,weight01:.8};
 const exp=Math.max(0,Math.min(1,(angle+.03)/.18))*.8;near(s.surfaceArtificialNightXYZ39(0,1,0,[source]),1-exp*exp*(3-2*exp));
}
near(a.artificialRemainingWeight408({...star,transmission01:.6,directTransmissionHF14:.4,horizonTransmissionHF16:.5,atmosphereDirect404:.8}),.48);
near(a.artificialRemainingWeight408({...star,transmission01:.6,directTransmissionHF14:.4,horizonTransmissionHF16:.5,atmosphereDirect404:.8},true),.16);
eq(a.artificialRemainingWeight408({...star,physicallyResolved:false}),0);eq(g.colsurfN2HF7Exposure(up,[{...star,physicallyResolved:false}],true),null);
eq(city.civilizedLightsVisibilityVISCIV6d([1],[1],[true],[1]),0);eq(city.civilizedLightsVisibilityVISCIV6d([1],[1],[true],[0]),1);near(city.civilizedLightsVisibilityVISCIV6d([1,1],[.7,.3],[true,false],[0,1]),.22);
for(const tier of ['PRIMITIVE','ADVANCED','VERY_ADVANCED',undefined,'UNRECOGNIZED']){
 const input={width:256,height:128,maskWidth:129,maskHeight:65,landMask:new Uint8Array(129*65).fill(1),seedUint32:12,tier};const result=atlas.buildSystemScenePlanetNightLightsV1(input);
 if(tier===undefined||tier==='UNRECOGNIZED'){eq(result.cityCount,0);eq(result.connectionCount,0);ok(result.rgba.every((v,i)=>v===(i%4===3?255:0)));}
 else{ok(result.cityCount>0);if(tier!=='VERY_ADVANCED')eq(result.connectionCount,0);}
}
for(const kind of ['ROAD','FACADE'])for(const eclipse of [false,true]){const shader=gpu.patchUrbanNightVertexHF4g('#include <common>\n#include <color_vertex>',kind,eclipse);ok(shader.includes(a.ARTIFICIAL_ROAD_INCIDENCE_GLSL_408));ok(shader.includes(a.ARTIFICIAL_NIGHT_GLSL_408));eq(shader.includes('genesisR8Transmission(pointView,i)'),eclipse);}
const preview=fs.readFileSync(path.join(root,'scientific-body-preview/scientific-body-preview.ts'),'utf8');ok(preview.indexOf('if(localField403)this.updateColonyNightLightsT7c();')>preview.indexOf('this.updateColonyNightSceneN1();'));ok(preview.includes('local?()=>localWeights408:undefined'));
console.log(`GENESIS 40.8: ${checks} comprobaciones CPU y de contratos superadas; sin WebGL.`);
