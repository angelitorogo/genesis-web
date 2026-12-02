'use strict';
// Exercise actual sprite factory with small Three.js doubles and model its
// straight-alpha RGB blending (not a GPU/readback test).
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),ts=require('typescript');
const file=process.argv[2]||path.join(__dirname,'../src/app/presentation/infrastructure/colsurf-n1-local-night.ts');
const src=fs.readFileSync(file,'utf8'),sf=ts.createSourceFile(file,src,ts.ScriptTarget.Latest,true);
const find=name=>{let result;function visit(n){if((ts.isVariableDeclaration(n)||ts.isFunctionDeclaration(n))&&n.name?.getText(sf)===name)result=n;ts.forEachChild(n,visit);}visit(sf);assert.ok(result,name);return result;};
class Color{constructor(hex){this.rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255);}clone(){return new Color('#'+this.rgb.map(x=>Math.round(x*255).toString(16).padStart(2,'0')).join(''));}}
class SpriteMaterial{constructor(opts){Object.assign(this,{blending:'normal'},opts);}}
class Sprite{constructor(material){this.material=material;}}
class DataTexture{constructor(data,width,height){this.image={data,width,height};}}
const THREE={Color,SpriteMaterial,Sprite,DataTexture,AdditiveBlending:'additive',RGBAFormat:1,SRGBColorSpace:'srgb',LinearFilter:1,LinearMipmapLinearFilter:2};
const ctx={THREE,scene:{add(){}},sunGlareTexture:{}};
const code='const '+find('clamp').getText(sf)+';const '+find('smooth').getText(sf)+';'+find('sunTexture').getText(sf)+';const sunCoreTexture=sunTexture(false),sunHaloTexture=sunTexture(true);const '+find('makeSolarDisc').getText(sf)+';globalThis.make=makeSolarDisc;';
vm.runInNewContext(ts.transpileModule(code,{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText,ctx);
let count=0;const check=(v,m)=>{assert.ok(v,m);count++;};
const clamp=x=>Math.min(1,Math.max(0,x));
function blend(dst,material,alpha){return dst.map((d,i)=>clamp(d*(material.blending==='additive'?1:1-alpha)+material.color.rgb[i]*alpha));}
const luminance=c=>.2126*c[0]+.7152*c[1]+.0722*c[2];
const backgrounds=[[134,153,201],[83,101,147],[0,0,0],[210,190,150],[250,250,250]].map(a=>a.map(x=>x/255));
for(const color of ['#c3d6ff','#ffffff','#ffcc88','#d97b43','#ffc6e0']){
 const s=ctx.make('0:A',color),layers=[s.outerHalo,s.halo,s.glare,s.core];
 const core=s.core.material;
 const {data,width}=core.map.image;
 const center=data[((width/2)*width+width/2)*4+3]/255;
 check(center===1,'Opaque centre in the original texture');
 check(data[3]===0,'Transparent corner');
 for(const layer of layers){check(layer.material.blending==='additive','Every emitting layer must add light, including the core');check(layer.material.depthTest===true&&!layer.material.depthWrite,'Geometric occlusion preserved');}
 check(s.core.renderOrder>s.glare.renderOrder,'Existing compositing order preserved');
 for(const bg of backgrounds)for(const attenuation of [.66,.77,.88,1])for(const haloAlpha of [0,.08,.2,.4,.7,.95]){
  // The actual material options are used, with representative alpha samples.
  const halo=layers.slice(0,3).reduce((dst,l)=>blend(dst,l.material,haloAlpha),bg);
  const result=blend(halo,core,center*.99*attenuation);
  check(result.every((v,i)=>v>=halo[i]-1e-12),'Photosphere cannot subtract accumulated halo RGB');
  check(luminance(result)>=luminance(halo)-1e-12,'Photosphere cannot darken centre');
  check(result.every((v,i)=>v>=bg[i]-1e-12),'No layer darkens the sky');
 }
 // Reproduce the original failure mode on an already saturated blue-white halo.
 const saturated=[1,1,1],legacy={...core,blending:'normal'};
 if(color==='#c3d6ff')check(luminance(blend(saturated,legacy,.99*.88))<.95,'Negative control reproduces dark blue centre');
}
console.log(`GENESIS HF16R2: ${count} comprobaciones de fábrica real con dobles, textura y mezcla RGB simulada correctas. WebGL pendiente.`);
