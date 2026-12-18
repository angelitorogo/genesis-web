import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
const require=createRequire(import.meta.url),ts=require('typescript');
require.extensions['.ts']=(m,f)=>{
  const result=ts.transpileModule(fs.readFileSync(f,'utf8'),{fileName:f,compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022},reportDiagnostics:true});
  assert.equal((result.diagnostics??[]).filter(d=>d.category===ts.DiagnosticCategory.Error).length,0);
  m._compile(result.outputText,f);
};
const root='../src/app/presentation/system/';
const {buildSystemSceneGiantAtmospherePresentationV1:present}=require(root+'system-scene-giant-atmosphere-presentation.ts');
const {buildSystemSceneGiantAtmosphereTextureV1:texture}=require(root+'system-scene-giant-atmosphere-texture.ts');
const {GASVIS_HF2_FAMILIES:families,gasvisFamilyHF2:familyOf,gasvisDetailHF2:detail,gasvisUnitHF2:unit}=require(root+'system-scene-giant-atmosphere-morphology-gasvis1-hf2.ts');
const {refineGiantAtmosphereMultiresVISCATM1:refine,GIANT_ATMOSPHERE_DETAIL_VERSION_VISCATM1:version}=require(root+'system-scene-giant-atmosphere-multires-viscatm1.ts');
const {gasvisSeedForFamilyHF2:seedFor,gasvisMeasureHF2:measure,gasvisRefinementErrorHF2:error,gasvisSeamHF2:seam}=require(root+'system-scene-giant-atmosphere-gasvis1-hf2.test-support.ts');
const {buildLodgrpAtlasV1:buildLod}=require(root+'system-scene-group-atlas-lodgrp1.ts');
const {PLANET_TEXTURE_DETAIL_SIZES_V1:sizes}=require(root+'system-scene-planet-texture-refinement.ts');
let checks=0;
const ok=(v,msg)=>{assert.ok(v,msg);checks++;};
const equal=(a,b)=>{assert.deepEqual(a,b);checks++;};
const sample=planetType=>present({planetType,massEarth:planetType==='GAS_GIANT'?220:18,radiusEarth:planetType==='GAS_GIANT'?10.2:4,densityGramsPerCubicCentimeter:1.2,envelopeMassFraction01:.65,iceBearingFractionOfSolids01:.65,rotationPeriodHours:12,equilibriumTemperatureKelvin:120,referenceBondAlbedo01:.42,retainedMeanMolarMassGramsPerMole:2.4,retainedGasComposition:[{gas:'HYDROGEN',moleFraction01:.76},{gas:'HELIUM',moleFraction01:.18},{gas:'METHANE',moleFraction01:.06}]});
const regimes=['GAS_GIANT','ICE_GIANT','MINI_NEPTUNE'];
equal(version,4);equal(sizes.distant.width,256);equal(sizes.closeSystem.width,512);equal(sizes.scientificPreview.width,1024);
const counts=[];const gasMetrics={};
for(const regime of regimes){
  const a=sample(regime),snapshot=JSON.stringify(a),hist=new Map();
  for(let seed=0;seed<8192;seed++){
    const f=familyOf(a,seed);hist.set(f,(hist.get(f)??0)+1);equal(f,familyOf(a,seed));
  }
  equal(hist.size,12);ok(Math.max(...hist.values())<8192*.26,'ninguna familia dominante');
  counts.push(hist.get('SMOOTH')+hist.get('SMOOTH_STORM')+hist.get('SMOOTH_CLOUDS'));
  for(const family of families){
    const input={systemIdentity:'gasvis/hf2/audit',planetId:'p',atmosphere:a,visualSeedUint32:seedFor(a,family)};
    const base=texture(input),original=base.albedoRgba.slice(),m=measure(base.albedoRgba,256);
    equal(base.width,256);equal(base.height,128);equal(familyOf(a,base.seedUint32),family);ok(seam(base.albedoRgba,256),'costura base');
    if(regime==='GAS_GIANT')gasMetrics[family]=m;
    const source={albedo:{width:256,height:128,pixels:base.albedoRgba},...(base.upperHazeRgba?{cloud:{width:256,height:128,pixels:base.upperHazeRgba}}:{})};
    const worker=buildLod({type:'planet',generation:1,bodyId:'p',seed:base.seedUint32,solidSeed:0,giantAtmosphere:a,solidSource:null,source});
    for(const width of [512,1024]){
      const high=texture({...input,width,height:width/2});
      const direct=refine(base.albedoRgba,256,128,width,base.seedUint32,a,'CLOUD_TOPS');
      equal(high.albedoRgba,direct);equal(high.albedoRgba.length,width*width*2);ok(seam(direct,width),'costura');
      ok(direct.every((value,i)=>i%4!==3||value===255),'alpha opaca');
      const e=error(base.albedoRgba,256,direct,width),mh=measure(direct,width);
      ok(e.max<=(detail(family)===0?1:9),'detalle acotado');ok(e.mean<4,'identidad cromática');equal(e.alphaMax,0);
      ok(Math.abs(m.zonal-mh.zonal)<5,'morfología zonal estable');ok(Math.abs(m.longitudinal-mh.longitudinal)<5,'morfología longitudinal estable');ok(Math.abs(m.perturbed-mh.perturbed)<.12,'cobertura estable');
      if(family==='SMOOTH'){ok(mh.longitudinal<.01,'liso sin manchas');ok(mh.contrast<5,'liso sin bandas');}
      if(family==='STRONG_BANDS'||family==='TURBULENT')ok(e.changed>100,'detalle adicional efectivo');
      if(base.upperHazeRgba){const haze=refine(base.upperHazeRgba,256,128,width,base.seedUint32,a,'UPPER_HAZE');equal(haze,high.upperHazeRgba);ok(seam(haze,width),'costura de velo');}
      if(width===512){equal(worker.maps.albedo,high.albedoRgba);equal(worker.maps.cloud??null,high.upperHazeRgba);}
    }
    equal(base.albedoRgba,original);equal(JSON.stringify(a),snapshot);
  }
}
ok(counts[1]>counts[0]&&counts[2]>counts[0],'ponderación de familias lisas');
const f=gasMetrics.SMOOTH,j=gasMetrics.STRONG_BANDS,s=gasMetrics.SOFT_BANDS,w=gasMetrics.WIDE_BANDS,n=gasMetrics.SMOOTH_STORM,c=gasMetrics.SMOOTH_CLOUDS,b=gasMetrics.BICOLOR,t=gasMetrics.TURBULENT;
ok(f.contrast<4&&f.longitudinal<.01&&f.edges===0,'liso');ok(j.zonal>15&&j.edges>25,'joviano');ok(s.zonal<j.zonal*.7&&s.edges>8,'saturniano suave');ok(w.edges<j.edges*.65&&w.zonal>12,'bandas anchas');ok(n.longitudinal>2&&n.perturbed>.005&&n.perturbed<.2,'tormenta localizada');ok(c.longitudinal>2&&c.perturbed<.25,'nubes aisladas');ok(b.zonal>15&&b.edges<12,'bicolor');ok(t.longitudinal>10&&t.perturbed>.18,'turbulencia');
// Same GASVIS.1 palette index AND modifier, different morphology.
const a=sample('GAS_GIANT'),flat=new Map(),strong=new Map();
for(let seed=1;seed<4096;seed++){
  const key=`${Math.floor(unit(seed,3)*10)}:${Math.floor(unit(seed,411)*9)}`;
  if(familyOf(a,seed)==='SMOOTH')flat.set(key,seed);
  if(familyOf(a,seed)==='STRONG_BANDS')strong.set(key,seed);
}
const k=[...flat.keys()].find(key=>strong.has(key));ok(k!==undefined,'paleta compartida');
const shape=seed=>measure(texture({systemIdentity:'qa',planetId:'p',atmosphere:a,visualSeedUint32:seed}).albedoRgba,256);
const low=shape(flat.get(k)),high=shape(strong.get(k));ok(low.edges===0&&high.edges>20&&high.zonal>low.zonal+10,'diversidad sin cambiar de paleta');
// Zero/constant sources must remain so, regardless of selected family.
for(const family of families){
  const seed=seedFor(a,family),zero=new Uint8Array(256*128*4),solid=new Uint8Array(zero.length);
  for(let i=0;i<solid.length;i+=4){solid[i]=55;solid[i+1]=132;solid[i+2]=230;solid[i+3]=255;}
  ok(refine(zero,256,128,512,seed,a,'UPPER_HAZE').every(v=>v===0),'sin bruma inventada');
  ok(refine(solid,256,128,512,seed,a,'CLOUD_TOPS').every((v,i)=>v===solid[i%4]),'sin textura inventada en campo constante');
}
// Exact workload of the three timed-out HF1 tests; same 15 s ceiling,
// no mocks and exhaustive equality. CPU timing, not Angular or FPS.
for(const regime of regimes){
 const atm=sample(regime),input={systemIdentity:'gasvis.1/hf1',planetId:'regression',atmosphere:atm};
 const start=performance.now(),base=texture(input);
 for(const size of Object.values(sizes)){
  const expected=texture({...input,...size});
  const rgba=size.width===base.width?base.albedoRgba:refine(base.albedoRgba,256,128,size.width,base.seedUint32,atm,'CLOUD_TOPS');
  equal(rgba,expected.albedoRgba);
  if(base.upperHazeRgba){const haze=size.width===base.width?base.upperHazeRgba:refine(base.upperHazeRgba,256,128,size.width,base.seedUint32,atm,'UPPER_HAZE');equal(haze,expected.upperHazeRgba);}
  else equal(expected.upperHazeRgba,null);
 }
 const elapsed=performance.now()-start;ok(elapsed<15000,'timeout HF1');console.log(`${regime}: contrato completo 256/512/1024, ${elapsed.toFixed(1)} ms CPU`);
}
console.log(`GASVIS.1-HF2: ${checks} comprobaciones; 36 combinaciones de régimen/familia, 24576 semillas, paridad del constructor LODGRP y refinado. No valida WebGL.`);
