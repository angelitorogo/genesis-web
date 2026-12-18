import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import fs from 'node:fs';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,f);
const base='../src/app/presentation/';
const {surfaceGeologyProfile39}=require(base+'infrastructure/surface-global-geology-39.ts');
const {buildVolsurfOrbitalAtlasHF3,volsurfOrbitalRadianceHF3}=require(base+'infrastructure/surface-volcanism-orbital-volsurf1-hf3.ts');
const {bindVolsurfOrbitalHF3}=require(base+'infrastructure/surface-volcanism-orbital-material-hf3.ts');
const {volsurf1Atlas,sampleVolsurf1}=require(base+'infrastructure/surface-volcanism-volsurf1.ts');
const {buildSystemScenePlanetTextureV1}=require(base+'system/system-scene-planet-texture.ts');
const {buildSystemScenePlanetSurfacePresentationV1}=require(base+'system/system-scene-planet-surface-presentation.ts');
const {buildSystemScenePlanetSurfaceTextureV1}=require(base+'system/system-scene-planet-surface-texture.ts');
const {buildCoherentSolidPlanetSurfaceVISSURF5}=require(base+'system/system-scene-planet-coherent-geography-vissurf5.ts');
const {composeSolidPlanetMaterialsVISSURF5d}=require(base+'system/system-scene-planet-material-composition-vissurf5d.ts');
let checks=0;const check=(v,m)=>{assert.ok(v,m);checks++;};
const profile=surfaceGeologyProfile39({identity:'volsurf-hf3',variant:122,radiusEarth:1,activity01:.9,volcanism01:.95,ice01:0,liquid01:0,temperatureK:400,pressurePa:100,style:'volcanic',moon:false});
const width=33,height=16,mask=Uint8Array.from({length:width*height},(_,i)=>Math.floor(i/width)>=height/2?6:3);
const source={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:{width,height,surfaceClassMask:mask}}};
const atlas=buildVolsurfOrbitalAtlasHF3(profile,source,64);check(atlas!==null,'active atlas');
const reverse=buildVolsurfOrbitalAtlasHF3(profile,{...source,flipY:false},64);check(reverse!==null,'unflipped');
check(buildVolsurfOrbitalAtlasHF3({...profile,volcanism01:.58},source,64)===null,'no dormant emission');
check(buildVolsurfOrbitalAtlasHF3({...profile,lunar39:{style:'volcanic'}},source,64)===null,'lunar scope untouched');
for(const kind of [1,2,3,4,5])check(buildVolsurfOrbitalAtlasHF3(profile,{...source,userData:{genesisSolidSurfaceSourceVISSURF1:{width,height,surfaceClassMask:new Uint8Array(width*height).fill(kind)}}},64)===null,'no nonvolcanic emission');
const mineral=volsurf1Atlas(source);check(mineral.sample(-1,-1,0).volcanic===1&&mineral.sample(-1,1,0).volcanic===0,'geographic direction');
let active=0,mirrored=0;
for(let y=0;y<atlas.height;y++)for(let x=0;x<atlas.width;x++){
 const i=(y*atlas.width+x)*4;
 check(atlas.rgba[i+3]===255,'alpha');check(atlas.rgba[i]>=atlas.rgba[i+1]&&atlas.rgba[i+1]>=atlas.rgba[i+2],'warm spectrum');
 if(y<atlas.height/2-2)check(atlas.rgba[i]===0&&reverse.rgba[i]===0,'cold hemisphere row in both conventions');
 if(y>atlas.height/2+2){active+=Number(atlas.rgba[i]>0);mirrored+=Number(reverse.rgba[i]>0);}
 if(x===atlas.width-1)check(atlas.rgba.subarray(i,i+4).every((v,k)=>v===atlas.rgba[y*atlas.width*4+k]),'seam');
}
check(active>100&&mirrored>100,'visible active province');
check(Buffer.compare(Buffer.from(atlas.rgba),Buffer.from(buildVolsurfOrbitalAtlasHF3(profile,source,64).rgba))===0,'deterministic');
const sample=sampleVolsurf1(profile,mineral.sample(-1,-1,0),-1,-1,0,.1);
check(volsurfOrbitalRadianceHF3({...sample,heat:0},profile.seed).every(v=>v===0),'dormant local field');
// Exercise actual material binder, using a minimal shader double only here.
const fake={onBeforeCompile(){},customProgramCacheKey(){return 'night-r8-civ'}};const tex={};
bindVolsurfOrbitalHF3(fake,tex,3.2);const shader={uniforms:{},fragmentShader:'#include <common>\nvoid main(){float genesisDayFactor=0.;vec3 outgoingLight=vec3(1.);outgoingLight*=genesisDayFactor;\n#include <opaque_fragment>\n}'};
fake.onBeforeCompile(shader,null);
check(shader.uniforms.uGenesisVolsurfThermalHF3.value===tex,'resource identity');check(shader.fragmentShader.indexOf('outgoingLight+=volsurfOrbitalHeatHF3')>shader.fragmentShader.indexOf('outgoingLight*=genesisDayFactor'),'independent night emission');
check(fake.customProgramCacheKey().includes('night-r8-civ|GENESIS.VOLSURF.1-HF3'),'program cache');
const original=shader.fragmentShader;bindVolsurfOrbitalHF3(fake,tex,3.2);const again={uniforms:{},fragmentShader:'#include <common>\n#include <opaque_fragment>'};fake.onBeforeCompile(again,null);check(again.fragmentShader.split('outgoingLight+=volsurfOrbitalHeatHF3').length===2,'no duplicate binding');
// Real generated geography, same mask and HD fixture as HF1.
const systemIdentity='VOLSURF-HF3-audit',planetId='real-generator';
const baseTexture=buildSystemScenePlanetTextureV1({systemIdentity,planetId,surfaceStyle:'volcanic',baseColorHex:'#c76339'});
const surface=buildSystemScenePlanetSurfacePresentationV1({waterInventoryIndex01:0,surfaceLiquidWaterCoverageFraction01:0,surfaceIceCoverageFraction01:0,waterVaporFraction01:0,retainedAtmosphericWaterVaporMoleFraction01:0,meanSurfaceTemperatureKelvin:400,climateStabilityIndex01:.4,retainedSurfacePressurePascal:100,geologicalActivityIndex01:.9,volcanismIndex01:.95,surfaceWaterRegime:'NONE',volcanismRegime:'HIGH'});
const semantic=buildSystemScenePlanetSurfaceTextureV1({systemIdentity,planetId,baseTexture,surface});
const refined=composeSolidPlanetMaterialsVISSURF5d(buildCoherentSolidPlanetSurfaceVISSURF5(semantic,1024,122),122);
const native={flipY:true,userData:{genesisSolidSurfaceSourceVISSURF1:semantic}};
const hd={...native,userData:{...native.userData,genesisAqua1ClassAtlas:{width:refined.width,height:refined.height,mask:refined.classMask}}};
for(const [name,map] of [['base',native],['ficha HD',hd]]){
 const t=performance.now(),a=buildVolsurfOrbitalAtlasHF3(profile,map),ms=performance.now()-t;
 check(a?.width===256&&a.height===128,'bounded atlas');
 let lit=0,peak=0;const actual=volsurf1Atlas(map);
 for(let y=0;y<a.height;y++)for(let x=0;x<a.width-1;x++){
  const i=(y*a.width+x)*4;if(a.rgba[i]===0)continue;lit++;peak=Math.max(peak,a.rgba[i]);
  let eligible=false;for(const dy of [-.25,.25])for(const dx of [-.25,.25]){
   const phi=(.5-(y+.5+dy)/a.height)*Math.PI,lambda=(x+dx)/(a.width-1)*Math.PI*2,c=Math.cos(phi);
   const m=actual.sample(-c*Math.cos(lambda),Math.sin(phi),c*Math.sin(lambda));eligible||=m.volcanic>.18&&m.ice<.30&&m.liquid<.20;
  }
  check(eligible,'lit pixel belongs to real sampled volcanic province');
 }
 check(lit>100&&peak>20,'real map has legible thermal patches');
 console.log(`${name}: ${ms.toFixed(1)} ms, ${lit} texels emisivos, pico rojo lineal ${peak}/255.`);
}
console.log(`VOLSURF.1-HF3: ${checks} comprobaciones. CPU y contrato de material; no equivale a Angular/WebGL completo.`);
