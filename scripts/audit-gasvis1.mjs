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
const {buildSystemSceneGiantAtmospherePresentationV1:present}=require(root+'system-scene-giant-atmosphere-presentation.ts');
const {buildSystemSceneGiantAtmosphereTextureV1:texture,SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_WIDTH:WIDTH,SYSTEM_SCENE_GIANT_ATMOSPHERE_TEXTURE_HEIGHT:HEIGHT}=require(root+'system-scene-giant-atmosphere-texture.ts');
const {PLANET_TEXTURE_DETAIL_SIZES_V1:sizes}=require(root+'system-scene-planet-texture-refinement.ts');
const {refineGiantAtmosphereMultiresVISCATM1:refine}=require(root+'system-scene-giant-atmosphere-multires-viscatm1.ts');
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const notEqual=(a,b,msg)=>{assert.notDeepEqual(a,b,msg);checks++;};
const digest=rgba=>{let hash=0x811c9dc5;for(let i=0;i<rgba.length;i+=97){hash^=rgba[i];hash=Math.imul(hash,0x01000193);}return hash>>>0;};
const rowVariance=(rgba,width,height)=>{const rows=[];for(let y=0;y<height;y++){let sum=0;for(let x=0;x<width;x++){const o=(y*width+x)*4;sum+=rgba[o]*.2126+rgba[o+1]*.7152+rgba[o+2]*.0722;}rows.push(sum/width);}const mean=rows.reduce((a,b)=>a+b,0)/rows.length;return rows.reduce((a,b)=>a+(b-mean)**2,0)/rows.length;};
const sample=kind=>present({planetType:kind,massEarth:kind==='GAS_GIANT'?220:kind==='ICE_GIANT'?18:10,radiusEarth:kind==='GAS_GIANT'?10.2:kind==='ICE_GIANT'?4:3.1,densityGramsPerCubicCentimeter:kind==='GAS_GIANT'?1.2:1.65,envelopeMassFraction01:kind==='GAS_GIANT'?.82:.56,iceBearingFractionOfSolids01:kind==='GAS_GIANT'?.25:.72,rotationPeriodHours:kind==='GAS_GIANT'?11:15,equilibriumTemperatureKelvin:kind==='GAS_GIANT'?180:95,referenceBondAlbedo01:.42,retainedMeanMolarMassGramsPerMole:kind==='GAS_GIANT'?2.4:4.2,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:kind==='GAS_GIANT'?.76:.58},{gas:'HELIUM',moleFraction01:kind==='GAS_GIANT'?.18:.14},{gas:'METHANE',moleFraction01:kind==='GAS_GIANT'?.06:.28}]});
const gasA=texture({systemIdentity:'gasvis.1/audit',planetId:'gas-a',atmosphere:sample('GAS_GIANT')});
const gasB=texture({systemIdentity:'gasvis.1/audit',planetId:'gas-a',atmosphere:sample('GAS_GIANT')});
equal(WIDTH,256);equal(HEIGHT,128);equal(gasA.width,WIDTH);equal(gasA.height,HEIGHT);equal(gasA.albedoRgba,gasB.albedoRgba);
for(let y=0;y<gasA.height;y++){const left=4*y*gasA.width,right=left+4*(gasA.width-1);equal(gasA.albedoRgba.subarray(left,left+4),gasA.albedoRgba.subarray(right,right+4));}
const digests=new Set(),variances=[];
for(let i=0;i<8;i++){const t=texture({systemIdentity:'gasvis.1/audit',planetId:`gas-${i}`,atmosphere:sample('GAS_GIANT')});digests.add(digest(t.albedoRgba));variances.push(rowVariance(t.albedoRgba,t.width,t.height));}
ok(digests.size>=6,'diversidad morfológica entre semillas');
ok(Math.max(...variances)>Math.min(...variances)*1.4,'variedad de bandas/gradientes');
const ice=texture({systemIdentity:'gasvis.1/audit',planetId:'ice-a',atmosphere:sample('ICE_GIANT')});
const mini=texture({systemIdentity:'gasvis.1/audit',planetId:'mini-a',atmosphere:sample('MINI_NEPTUNE')});
notEqual(digest(gasA.albedoRgba),digest(ice.albedoRgba),'gas vs ice');
notEqual(digest(ice.albedoRgba),digest(mini.albedoRgba),'ice vs mini');
const hi=texture({systemIdentity:'gasvis.1/audit',planetId:'gas-a',atmosphere:sample('GAS_GIANT'),width:640,height:320});
equal(hi.albedoRgba.length,640*320*4);
ok(hi.upperHazeRgba===null||hi.upperHazeRgba.length===640*320*4,'haze multirresolución');
// Exercise the exact dimension/refinement contract used by SystemScene.
for(const kind of ['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE']){
 const atmosphere=sample(kind),input={systemIdentity:'gasvis.1/hf1',planetId:'regression',atmosphere};
 const base=texture(input);
 for(const size of Object.values(sizes)){
  ok(base.width<=size.width,'canonical atlas must fit distant scene');
  const expected=texture({...input,...size});
  for(const [role,pixels] of [['CLOUD_TOPS',base.albedoRgba],['UPPER_HAZE',base.upperHazeRgba]]){
   if(pixels===null){equal(expected.upperHazeRgba,null);continue;}
   const actual=size.width===base.width?pixels:refine(pixels,base.width,base.height,size.width,base.seedUint32,atmosphere,role);
   equal(actual.length,size.width*size.height*4);
   equal(actual,role==='CLOUD_TOPS'?expected.albedoRgba:expected.upperHazeRgba);
   for(let y=0;y<size.height;y++){const left=4*y*size.width,right=left+4*(size.width-1);equal(actual.subarray(left,left+4),actual.subarray(right,right+4));}
  }
 }
}
console.log(`GASVIS.1: ${checks} comprobaciones CPU superadas. Atlas canónico ${WIDTH}x${HEIGHT}, diversidad morfológica/cromática y continuidad longitudinal verificadas.`);
