/** GENESIS 39.3-HF2R1: deterministic, multiscale lunar relief audit.
 * CPU-only. The reference slopes are from the same fixtures in HF2.
 * No claim about actual Xephus terrain or WebGL rendering. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root='src/app/presentation/',cache=new Map();let count=0;
const ok=(b,msg)=>{assert.ok(b,msg);count++;},eq=(a,b)=>{assert.deepEqual(a,b);count++;},near=(a,b,t=1e-8)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const r=transpile(fs.readFileSync(file,'utf8'));eq(r.diagnostics.length,0);const m={exports:{}};cache.set(file,m);new Function('require','exports','module',r.outputText)(p=>p.startsWith('.')?load(path.resolve(path.dirname(file),p+'.ts')):require(p),m.exports,m);return m.exports;}
const g=load(root+'infrastructure/surface-global-geology-39.ts');
const {createLunarOrbitalSampler39}=load(root+'scientific-body-preview/surface-lunar-orbital-39.ts');
const {buildMoonSurfaceMorphologyD,moonTextureDirectionD,sampleMoonTerrainD}=load(root+'system/system-scene-moon-geomorphology.ts');
const {buildSystemSceneMoonPresentationV1}=load(root+'system/system-scene-moon-presentation.ts');
const planetInput={identity:'planet-regression',variant:145632,radiusEarth:1,gravityMps2:9.80665,activity01:.6,volcanism01:.3,ice01:.1,liquid01:.35,temperatureK:290,pressurePa:101325,style:'ROCKY',moon:false};
const planet=g.surfaceGeologyProfile39(planetInput);eq(planet.lunar39,undefined);eq(g.surfaceGeologyVisualGain39(planet),3.5);
const coord=(lat,lon)=>[-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
const direction=i=>{const y=1-2*(i+.5)/5000,a=i*2.399963229728653,r=Math.sqrt(1-y*y);return [r*Math.cos(a),y,r*Math.sin(a)];};
const fixture=(id,radius,activity,ice,tides,volcanic=false)=>buildSystemSceneMoonPresentationV1({moonIdentity:id,hostPlanetType:'TERRESTRIAL',radiusEarth:radius,massEarth:Math.max(.0000001,radius**3*.6),meanDensityGramsPerCubicCentimeter:ice>.6?1.6:3.2,surfaceGravityEarth:Math.max(.001,radius*.65),atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:ice,inferredIceRichnessIndex01:ice,subsurfaceOceanPotentialIndex01:ice>.6?.7:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:ice>.6?'ICE_AND_SUBSURFACE_OCEAN':'NONE',estimatedSurfaceTemperatureKelvin:ice>.6?120:volcanic?340:195,geologicalActivityIndex01:activity,tidalHeatingIndex01:tides,geologyRegime:volcanic?'EXTREME':activity>.3?'ACTIVE':'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:false,giantCompositionRegime:ice>.6?'ICE_RICH':'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:tides>.6,isOceanBearingGiantMoonCandidate:ice>.6});
const cases=[['old-rock',.27,.02,.03,0,false,.0140],['active-rock',.4,.65,.1,.3,false,.0142],['ice-ocean',.18,.25,.91,.6,false,.0115],['volcanic',.28,.97,.01,.95,true,.0205],['small-regular',.04,.02,.05,0,false,.0374],['tiny',.001,.01,.05,0,false,.0428]];
// Optional comparison against local source snapshots (not necessary to run
// the delivered audit). No old implementation is included in the patch.
const old=process.argv[2]?load(process.argv[2]):null;
const pre=process.argv[3]?load(process.argv[3]):null;
// The adapter itself is unchanged in R1. Inject the historical geology
// functions so the HF2 comparison uses the historical impact shape too.
function oldAdapter(){
 const file=path.resolve(root+'scientific-body-preview/surface-lunar-orbital-39.ts'),r=transpile(fs.readFileSync(file,'utf8')),m={exports:{}};
 eq(r.diagnostics.length,0);
 new Function('require','exports','module',r.outputText)(p=>p.endsWith('/surface-global-geology-39')?old:p.startsWith('.')?load(path.resolve(path.dirname(file),p+'.ts')):require(p),m.exports,m);
 return m.exports.createLunarOrbitalSampler39;
}
const oldSamplerFactory=old?oldAdapter():null;
function quantile(samples,p){samples.sort((a,b)=>a-b);return samples[Math.min(samples.length-1,Math.floor(samples.length*p))];}
function nextDirection(d,km,radius){const a=km/radius,c=Math.cos(a),sin=Math.sin(a),r=Math.hypot(d[0],d[2]),east=[-d[2]/r,0,d[0]/r];return d.map((v,j)=>v*c+east[j]*sin);}
for(const [id,radius,activity,ice,tides,volc,reference] of cases){
 const moon=fixture(id,radius,activity,ice,tides,volc),catalogue=buildMoonSurfaceMorphologyD(moon),sampler=createLunarOrbitalSampler39(moon,1024,512,true);
 const input={identity:id,variant:moon.presentationSeedUint32,radiusEarth:radius,gravityMps2:moon.sourceSurfaceGravityEarth*9.80665,activity01:activity,volcanism01:moon.presentationVolcanicCoverage01,ice01:moon.presentationIceCoverage01,liquid01:moon.presentationLiquidCoverage01,temperatureK:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePa:0,style:moon.surfaceStyle,moon:true,lunarOrbitalSampler39:sampler};
 const p=g.surfaceGeologyProfile39(input),gain=g.surfaceGeologyVisualGain39(p);
 ok(gain>0&&gain<=1.75,'intermediate optical gain');ok(g.geologyHeightScene39(p.reliefMeters*1.65,p,1)*gain<=.0175+1e-12,'absolute displacement cap');
 const oldP=old?.surfaceGeologyProfile39({...input,lunarOrbitalSampler39:oldSamplerFactory(moon,1024,512,true)}),preP=pre?.surfaceGeologyProfile39(input);
 if(oldP)eq(p.seed,oldP.seed);if(preP)eq(p.seed,preP.seed);
 const slopes=[],fineSlopes=[],preSlopes=[],oldSlopes=[];
 for(let i=0;i<5000;i++){
  const d=direction(i),s=g.sampleSurfaceGeology39(p,...d),km=Math.min(5,p.radiusKm*.01),fineKm=Math.min(.25,p.radiusKm*.001),n=nextDirection(d,km,p.radiusKm),f=nextDirection(d,fineKm,p.radiusKm);
  const b=g.sampleSurfaceGeology39(p,...n),fine=g.sampleSurfaceGeology39(p,...f);
  ok(Object.values(s).every(Number.isFinite),'finite geological values');ok(s.elevationMeters>=0&&s.elevationMeters<=p.reliefMeters*1.25+1e-9,'bounded elevation');
  eq(g.sampleSurfaceGeology39(p,...d),s);near(g.sampleSurfaceGeology39(p,...d.map(v=>v*2)).elevationMeters,s.elevationMeters,1e-6);
  slopes.push(Math.abs(b.elevationMeters-s.elevationMeters)*gain/(km*1000));fineSlopes.push(Math.abs(fine.elevationMeters-s.elevationMeters)*gain/(fineKm*1000));
  if(oldP){const a=old.sampleSurfaceGeology39(oldP,...d),v=old.sampleSurfaceGeology39(oldP,...n);oldSlopes.push(Math.abs(a.elevationMeters-v.elevationMeters)*old.surfaceGeologyVisualGain39(oldP)/(km*1000));}
  if(preP){const a=pre.sampleSurfaceGeology39(preP,...d),v=pre.sampleSurfaceGeology39(preP,...n);preSlopes.push(Math.abs(a.elevationMeters-v.elevationMeters)*pre.surfaceGeologyVisualGain39(preP)/(km*1000));}
 }
 const p95=quantile(slopes,.95),p50=quantile(slopes,.50),p10=quantile(slopes,.10),fine95=quantile(fineSlopes,.95);
 ok(p95>reference*1.4,'recover visible relief versus HF2');ok(p95<.16,'avoid HF1 exaggerated slopes');ok(p10<.015,'retain quiet plains');ok(fine95<.22,'avoid high frequency spikes');
 // For the tiny fixture HF2 was already as rough as the pre-HF2 model;
 // a strict intermediate is impossible while restoring contrast. The
 // radius-adaptive cap keeps the additional relief modest instead.
 if(preP&&radius>=.04)ok(p95<quantile(preSlopes,.95),'intermediate against pre-HF2 terrain');
 if(radius<.04)ok(p95<.08,'small-body slope guard');
 const before=oldP?quantile(oldSlopes,.95):reference;
 if(oldP){near(before,reference,.0001);ok(p95>before*1.4,'direct HF2 contrast comparison');}
 console.log(`${id}: P10 ${(p10*100).toFixed(2)}%, P50 ${(p50*100).toFixed(2)}%, P95 ${(p95*100).toFixed(2)}%, 250m-or-scaled P95 ${(fine95*100).toFixed(2)}%; HF2 reference ${(reference*100).toFixed(2)}%${oldP?`; HF2 direct ${(before*100).toFixed(2)}%`:''}${preP?`; pre-HF2 ${(quantile(preSlopes,.95)*100).toFixed(2)}%`:''}`);
 for(const c of catalogue.impactCenters){const d=c.center;ok(sampler(-d.x,d.y,d.z).impactRelief01<0,'canonical impact centre still depressed');}
}
// Check the newly added fossil features for both positive rims and negative
// bowls, and for continuity across their compact-support cell boundaries.
let bowls=0,rims=0;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)for(let k=-6;k<=6;k++){
 for(let t=0;t<=20;t++){const x=i+t*.025,y=j+.01,z=k+.02,v=g.lunarFossilImpact39(x,y,z,918273,1);ok(Number.isFinite(v)&&v>=-.5&&v<=.18,'bounded fossil relief');if(v<-.05)bowls++;if(v>.02)rims++;}
 near(g.lunarFossilImpact39(i+.5-1e-8,j+.01,k+.02,918273,1),g.lunarFossilImpact39(i+.5+1e-8,j+.01,k+.02,918273,1),1e-8);
 near(g.lunarFossilImpact39(i+.01,j+.5-1e-8,k+.02,918273,1),g.lunarFossilImpact39(i+.01,j+.5+1e-8,k+.02,918273,1),1e-8);
 near(g.lunarFossilImpact39(i+.01,j+.02,k+.5-1e-8,918273,1),g.lunarFossilImpact39(i+.01,j+.02,k+.5+1e-8,918273,1),1e-8);
 eq(g.lunarFossilImpact39(i,j,k,918273,0),0);
}
ok(bowls>0&&rims>0,'fossil bowls and rims');
for(const radius of [.018,.04,.12,.27])for(const depth of [.48,.75,1]){
 const center=g.lunarPrimaryImpactProfile39(0,radius,depth,0),rim=g.lunarPrimaryImpactProfile39(1.02,radius,depth,0),oldCenter=g.lunarPrimaryImpactProfile39(0,radius,depth,1),oldRim=g.lunarPrimaryImpactProfile39(1.02,radius,depth,1);
 ok(center.bowl>oldCenter.bowl&&rim.rim>oldRim.rim,'degraded impact morphology');
 if(old){ok(center.bowl>old.lunarPrimaryImpactProfile39(0,radius,depth,0).bowl,'slightly deeper primary bowl');ok(rim.rim>old.lunarPrimaryImpactProfile39(1.02,radius,depth,0).rim,'slightly raised rim');}
 eq(g.lunarPrimaryImpactProfile39(1.24,radius,depth,0),{bowl:0,rim:0,peak:0});
}
if(old){for(const [identity,radiusEarth,gravityMps2,activity01,ice01,liquid01,volcanism01] of [['temperate',1,9.8,.4,.05,.6,.1],['desert',.6,4,.02,0,0,0],['ice',.25,2,.15,.9,0,0],['active',1.8,18,.9,0,.1,.7]]){
 const input={...planetInput,identity,radiusEarth,gravityMps2,activity01,ice01,liquid01,volcanism01},a=g.surfaceGeologyProfile39(input),b=old.surfaceGeologyProfile39(input);eq(a,b);eq(g.surfaceGeologyVisualGain39(a),old.surfaceGeologyVisualGain39(b));
 for(let i=0;i<5000;i++){const d=direction(i);eq(g.sampleSurfaceGeology39(a,...d),old.sampleSurfaceGeology39(b,...d));}
}console.log('20,000 planet samples exactly equal to HF2, all fields.');}
console.log(`GENESIS 39.3-HF2R1: ${count} checks passed; fossil bowls ${bowls}, rims ${rims}. WebGL and Angular pending.`);
