'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript');
const dir='src/app/presentation/infrastructure/';
const path=process.env.HF1K_SOURCE||dir+'surface-orbital-light-39.ts';
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS},reportDiagnostics:true});
const r=transpile(fs.readFileSync(path,'utf8'));assert.equal(r.diagnostics.length,0);
assert.equal(transpile(fs.readFileSync(dir+'surface-orbital-hf1k-39.spec.ts','utf8')).diagnostics.length,0);
// Minimal CPU doubles, deliberately modelling cache hits without a fresh hook.
class Vector3{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z});}copy(v){Object.assign(this,v);return this;}clone(){return new Vector3().copy(this);}sub(v){this.x-=v.x;this.y-=v.y;this.z-=v.z;return this;}lengthSq(){return this.x**2+this.y**2+this.z**2;}normalize(){const l=Math.sqrt(this.lengthSq())||1;this.x/=l;this.y/=l;this.z/=l;return this;}}
class Color{constructor(r=0,g=r,b=r){Object.assign(this,{r,g,b});}copy(c){Object.assign(this,c);return this;}clone(){return new Color().copy(this);}multiplyScalar(x){this.r*=x;this.g*=x;this.b*=x;return this;}lerp(c,t){this.r+=(c.r-this.r)*t;this.g+=(c.g-this.g)*t;this.b+=(c.b-this.b)*t;return this;}}
class Group{constructor(){this.children=[];}add(...a){this.children.push(...a);}traverse(fn){fn(this);this.children.forEach(c=>c.traverse(fn));}getWorldPosition(v){return v.copy(new Vector3(1,0,0));}}
class Mesh extends Group{constructor(material){super();this.material=material;this.renderOrder=0;}}
class Basic{constructor(){this.color=new Color(.2,.3,.4);this.fog=true;this.polygonOffset=false;this.polygonOffsetFactor=0;this.polygonOffsetUnits=0;this.onBeforeCompile=function(){};this.customProgramCacheKey=function(){return this.onBeforeCompile.toString();};this.disposals=0;this.onDispose=()=>{};}dispose(){this.disposals++;this.onDispose();}}
class Standard extends Basic{constructor(){super();this.metalness=.8;this.roughness=.3;this.envMapIntensity=1;this.emissive=new Color(.1);this.emissiveIntensity=.1;}}
const THREE={Vector3,Color,Group,Mesh,MeshBasicMaterial:Basic,MeshStandardMaterial:Standard};
const e={};new Function('exports','require',r.outputText)(e,n=>{if(n==='three')return THREE;throw Error(n);});
let checks=0;const eq=(a,b,m)=>{assert.deepEqual(a,b,m);checks++;};
const root=new Group(),pivot=new Group();root.add(pivot);const hull=new Standard(),lamp=new Basic();pivot.add(new Mesh(hull),new Mesh(lamp));
const mats=[hull,lamp],profile=e.createSurfaceOrbitalProfile39(),bindings=[{material:hull,baseColor:hull.color.clone(),role:'body'}];
const cache=new Map(),orig=mats.map(m=>[m.onBeforeCompile,m.customProgramCacheKey,m.color.clone(),m.fog]);let compilations=0;
for(const m of mats)m.onDispose=()=>cache.delete(m);
function render(m){let programs=cache.get(m);if(!programs){programs=new Map();cache.set(m,programs);}const key=m.customProgramCacheKey();if(!programs.has(key)){const shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <opaque_fragment>\n#include <tonemapping_fragment>'};m.onBeforeCompile(shader,{});programs.set(key,shader);compilations++;}return programs.get(key);}
const update=(n,v)=>e.enhanceSurfaceOrbitalLights39(bindings,undefined,profile,pivot,root,[],{night01:n,opticalDensity01:v/100,up:new Vector3(0,1,0),sky:new Color(.1,v/100,.2)});
mats.forEach(render);const keys=new Set();
for(let v=1;v<=100;v++){
 update(v%2,v);const shaders=mats.map(render),before=compilations;keys.add(hull.customProgramCacheKey());
 for(const n of [0,.25,.5,.75,1,.75,.5,.25,0,1]){
  update(n,v);const b=e.orbitalOpticalBlendsHF1j(n);
  for(let i=0;i<2;i++){const m=mats[i],u=profile.materials.get(m).uniforms,s=shaders[i];assert.strictEqual(s.uniforms.hf1bNight,u.hf1bNight,'cached program must read current visit uniforms');checks++;eq(s.uniforms.hf1bNight.value,n);eq(s.uniforms.hf1jHazeBlend.value,b.atmosphericHazeBlend);eq(s.uniforms.hf1jMetalBlend.value,i===0?b.orbitalMaterialNightBlend:0);eq(s.uniforms.hf1bSky.value.g,v/100);eq(s.uniforms.hf1bDensity.value,v/100);assert.strictEqual(render(m),s);checks++;}
 }
 eq(compilations,before); // Never compile each frame.
 e.restoreSurfaceOrbitalLights39(profile);e.restoreSurfaceOrbitalLights39(profile);eq(profile.materials.size,0);eq(profile.assets.size,0);
 for(let i=0;i<2;i++){const m=mats[i];eq(m.onBeforeCompile,orig[i][0]);eq(m.customProgramCacheKey,orig[i][1]);eq(m.color,orig[i][2]);eq(m.fog,orig[i][3]);if(v%2===0)eq(render(m).uniforms.hf1bNight,undefined);}
}
eq(keys.size,1);eq(hull.disposals,200);eq(lamp.disposals,200);
console.log(`39.4-HF1k: ${checks} comprobaciones CPU con cache simulada; 100 reentradas, 1000 transiciones. No es WebGL real.`);
