'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const root='src/app/presentation/';
let checks=0;
const ok=(x,m)=>{assert.ok(x,m);checks++;};const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const read=p=>fs.readFileSync(root+p,'utf8');
const files=['system/system-scene-orbital-illumination-visciv6j.ts','system/system-scene-artificial-satellites-visciv2.ts','scientific-body-preview/scientific-body-preview.ts','infrastructure/surface-orbital-light-39.ts','system/system-scene-orbital-illumination-visciv6j.spec.ts','system/system-scene-orbital-faces-hf1f-visciv.spec.ts','infrastructure/surface-orbital-light-hf1b-39.spec.ts','infrastructure/surface-orbital-light-hf1c-39.spec.ts'];
let layout;
for(const p of files){
 const r=ts.transpileModule(read(p),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
 eq(r.diagnostics.length,0,p);
 if(p===files[0]){const e={};new Function('exports','require',r.outputText)(e,n=>{eq(n,'three');return {};});layout=e.structuralFaceLayoutHF1f;}
}
for(const v of [0,-1,NaN,Infinity]){eq(layout(v,1,1,true),[]);eq(layout(1,v,1,true),[]);eq(layout(1,1,v,true),[]);}
// Numeric geometry contract: every luminaire clears its supporting face,
// remains inside the segment in tangential direction, and does not overlap
// any other luminaire on that same box. Test across scaled planet radii and bands.
for(let r=1;r<=100;r++)for(let q=1;q<=40;q++){
 const w=r*.003*q,h=r*.0017,d=r*.014*(1+q*.01);
 for(const deck of [false,true]){
  const faces=layout(w,h,d,deck);eq(faces.length,deck?6:4);
  for(const a of faces){
   ok([a.x,a.y,a.z,a.sx,a.sy,a.sz].every(Number.isFinite));ok(a.sx>0&&a.sy>0&&a.sz>0);
   ok(Math.abs(a.z)+a.sz/2<d/2);
   if(a.face==='INWARD'){ok(a.x+a.sx/2<-w/2);ok(Math.abs(a.y)+a.sy/2<h/2);}
   else if(a.face==='OUTWARD'){ok(a.x-a.sx/2>w/2);ok(Math.abs(a.y)+a.sy/2<h/2);}
   else {ok(a.face==='UPPER'?a.y-a.sy/2>h/2:a.y+a.sy/2<-h/2);ok(Math.abs(a.x)+a.sx/2<w/2);}
  }
  for(let i=0;i<faces.length;i++)for(let j=i+1;j<faces.length;j++){
   const a=faces[i],b=faces[j];ok(Math.abs(a.x-b.x)>(a.sx+b.sx)/2||Math.abs(a.y-b.y)>(a.sy+b.sy)/2||Math.abs(a.z-b.z)>(a.sz+b.sz)/2,'separate luminaires');
  }
 }
}
const common=read(files[1]),illum=read(files[0]),preview=read(files[2]),surface=read(files[3]);
for(const s of ['Segmented structural ring','VISCIV6g orbital ring rail','VISCIV6i monumental deck band','instance.premultiply(relative)','placement.multiplyMatrices(instance,local)','sourceHF1f:target.mesh','depthTest:true','depthWrite:false','polygonOffset:true','resources.push(mesh,geometry,material)'])ok(illum.includes(s),s);
for(const s of ['createOrbitalStructuralFaceLightsHF1f(rotor)','rotor.add(faceLightsHF1f.group)','resources.push(...faceLightsHF1f.resources)','...architecturalLights.layers, ...faceLightsHF1f.layers','updateOrbitalArchitecturalNightLightsVISCIV6j('])ok(common.includes(s),s);
for(const p of ['system/system-scene.ts',files[2]]){const s=read(p);ok(s.includes('createSystemSceneOrbitalRingVisualV1('));ok(s.includes('updateOrbitalRingNightLightsVISCIV6g('));}
ok(!preview.includes('augmentOrbitalRingNightCoverageHF1e'));ok(!surface.includes('createInwardRingLights39'));ok(!surface.includes('new THREE.InstancedMesh('));
ok(surface.includes('for(const layer of ring.architecturalLightsVISCIV6j??[])apply('));ok(surface.includes('material.metalness=Math.max'));ok(preview.includes('this.colonyNightN1.renderHF11R4(this.renderer,this.camera,roots39)'));
console.log(`39.4-HF1f: ${checks} comprobaciones CPU/estáticas; ${files.length} TS transpilados. No equivale a Vitest/Three.js/WebGL.`);
