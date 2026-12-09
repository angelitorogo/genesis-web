/** GENESIS 39.3-HF2R2 — Actual D.3 catalogue, lunar datum and relief audit.
 * CPU only. Optional argv[2] is the unmodified HF2R1 geology TS for direct
 * comparison, not included in the incremental ZIP. No WebGL claims. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),ts=require('typescript');
const root='src/app/presentation/',cache=new Map();let count=0;
const ok=(b,msg)=>{assert.ok(b,msg);count++;},eq=(a,b)=>{assert.deepEqual(a,b);count++;},near=(a,b,t=1e-8)=>ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const transpile=s=>ts.transpileModule(s,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,experimentalDecorators:true},reportDiagnostics:true});
function load(file){file=path.resolve(file);if(cache.has(file))return cache.get(file).exports;const r=transpile(fs.readFileSync(file,'utf8'));eq(r.diagnostics.length,0);const m={exports:{}};cache.set(file,m);new Function('require','exports','module',r.outputText)(p=>p.startsWith('.')?load(path.resolve(path.dirname(file),p+'.ts')):require(p),m.exports,m);return m.exports;}
const g=load(root+'infrastructure/surface-global-geology-39.ts');
const {createLunarOrbitalSampler39}=load(root+'scientific-body-preview/surface-lunar-orbital-39.ts');
const {buildMoonSurfaceMorphologyD}= load(root+'system/system-scene-moon-geomorphology.ts');
const {buildSystemSceneMoonPresentationV1}=load(root+'system/system-scene-moon-presentation.ts');
const planetInput={identity:'planet-regression',variant:145632,radiusEarth:1,gravityMps2:9.80665,activity01:.6,volcanism01:.3,ice01:.1,liquid01:.35,temperatureK:290,pressurePa:101325,style:'ROCKY',moon:false};
const planet=g.surfaceGeologyProfile39(planetInput);eq(planet.lunar39,undefined);eq(g.surfaceGeologyVisualGain39(planet),3.5);
const coord=(lat,lon)=>[-Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
const direction=i=>{const y=1-2*(i+.5)/5000,a=i*2.399963229728653,r=Math.sqrt(1-y*y);return [r*Math.cos(a),y,r*Math.sin(a)];};
const fixture=(id,radius,activity,ice,tides,volcanic=false)=>buildSystemSceneMoonPresentationV1({moonIdentity:id,hostPlanetType:'TERRESTRIAL',radiusEarth:radius,massEarth:Math.max(.0000001,radius**3*.6),meanDensityGramsPerCubicCentimeter:ice>.6?1.6:3.2,surfaceGravityEarth:Math.max(.001,radius*.65),atmosphereRetentionIndex01:0,atmosphereRegime:'NONE',atmosphereScenarioPressurePascal:null,atmosphereScenarioSpecies:[],waterInventoryIndex01:ice,inferredIceRichnessIndex01:ice,subsurfaceOceanPotentialIndex01:ice>.6?.7:0,surfaceLiquidWaterPotentialIndex01:0,waterRegime:ice>.6?'ICE_AND_SUBSURFACE_OCEAN':'NONE',estimatedSurfaceTemperatureKelvin:ice>.6?120:volcanic?340:195,geologicalActivityIndex01:activity,tidalHeatingIndex01:tides,geologyRegime:volcanic?'EXTREME':activity>.3?'ACTIVE':'INERT',overallHabitabilityIndex01:0,isPotentiallyHabitable:false,giantHostSpecialization:false,giantCompositionRegime:ice>.6?'ICE_RICH':'ROCK_RICH',isLargeGiantMoon:false,isTidallyActiveGiantMoon:tides>.6,isOceanBearingGiantMoonCandidate:ice>.6});
const cases=[['old-rock',.27,.02,.03,0,false,.0140],['active-rock',.4,.65,.1,.3,false,.0142],['ice-ocean',.18,.25,.91,.6,false,.0115],['volcanic',.28,.97,.01,.95,true,.0205],['small-regular',.04,.02,.05,0,false,.0374],['tiny',.001,.01,.05,0,false,.0428]];

const before=process.argv[2]?load(process.argv[2]):null;
const qp=(a,p)=>a.sort((x,y)=>x-y)[Math.floor(a.length*p)];
const advance=(d,km,r)=>{const a=km/r,c=Math.cos(a),s=Math.sin(a),l=Math.hypot(d[0],d[2]),e=[-d[2]/l,0,d[0]/l];return d.map((v,j)=>v*c+e[j]*s);};
let centres=0;
for(const [id,radius,activity,ice,tides,volc] of cases){
 const moon=fixture(id,radius,activity,ice,tides,volc),catalogue=buildMoonSurfaceMorphologyD(moon),snapshot=JSON.stringify(catalogue);
 const sampler=createLunarOrbitalSampler39(moon,1024,512,true),low=createLunarOrbitalSampler39(moon,192,96,true);
 const input={identity:id,variant:moon.presentationSeedUint32,radiusEarth:radius,gravityMps2:moon.sourceSurfaceGravityEarth*9.80665,activity01:activity,volcanism01:moon.presentationVolcanicCoverage01,ice01:moon.presentationIceCoverage01,liquid01:moon.presentationLiquidCoverage01,temperatureK:moon.sourceEstimatedSurfaceTemperatureKelvin,pressurePa:0,style:moon.surfaceStyle,moon:true,lunarOrbitalSampler39:sampler};
 const p=g.surfaceGeologyProfile39(input),gain=g.surfaceGeologyVisualGain39(p),prior=before?.surfaceGeologyProfile39(input),slopes=[],oldSlopes=[],fine=[];
 const scale=g.lunarUnresolvedImpactScale39(p.radiusKm);
 ok(.793*scale/p.radiusKm<2*Math.PI/1024,'all local-only impact supports below the fixed angular budget');
 ok(gain<=1.75,'no new optical amplification');
 if(prior)eq(p.seed,prior.seed);
 for(let i=0;i<5000;i++){
  const d=direction(i),s=g.sampleSurfaceGeology39(p,...d),km=Math.min(5,p.radiusKm*.01),fm=Math.min(.25,p.radiusKm*.001),n=advance(d,km,p.radiusKm),f=advance(d,fm,p.radiusKm);
  ok(Object.values(s).every(Number.isFinite),'finite terrain');eq(g.sampleSurfaceGeology39(p,...d),s);near(g.sampleSurfaceGeology39(p,...d.map(v=>v*3)).elevationMeters,s.elevationMeters,1e-6);
  slopes.push(Math.abs(g.sampleSurfaceGeology39(p,...n).elevationMeters-s.elevationMeters)*gain/(km*1000));
  fine.push(Math.abs(g.sampleSurfaceGeology39(p,...f).elevationMeters-s.elevationMeters)*gain/(fm*1000));
  if(prior){const a=before.sampleSurfaceGeology39(prior,...d),b=before.sampleSurfaceGeology39(prior,...n);oldSlopes.push(Math.abs(b.elevationMeters-a.elevationMeters)*before.surfaceGeologyVisualGain39(prior)/(km*1000));}
 }
 const p95=qp(slopes,.95),p10=qp(slopes,.10),fine95=qp(fine,.95);
 ok(p95<.16&&fine95<.22&&p10<.015,'keep quiet plains and bounded mesorelief');
 if(prior){const old95=qp(oldSlopes,.95);if(radius>=.1)ok(p95>old95,'increase relief on regular moons');else ok(p95>=old95*.85&&p95<.08,'small bodies retain modest relief without oversized local impacts');}
 console.log(`${id}: HF2R1 ${prior?(qp(oldSlopes,.95)*100).toFixed(2):'not loaded'}%; HF2R2 P95 ${(p95*100).toFixed(2)}%, P10 ${(p10*100).toFixed(2)}%, fine P95 ${(fine95*100).toFixed(2)}%`);
 for(const c of catalogue.impactCenters){const d=[-c.center.x,c.center.y,c.center.z],a=sampler(...d),b=low(...d);ok(a.impactRelief01<0,'canonical impact centre remains depressed');near(a.impactRelief01,b.impactRelief01,1e-8);centres++;}
 eq(JSON.stringify(catalogue),snapshot);
}
const dry=g.surfaceGeologyProfile39({...planetInput,moon:true,liquid01:0,radiusEarth:.27}),anchor={x:1,y:0,z:0,footprintAngle:.00015};
eq(g.lunarDryDatumEnabled39(dry),true);eq(g.lunarDryDatumEnabled39(planet),false);
for(const liquid01 of [null,undefined,.001,.1,1])eq(g.lunarDryDatumEnabled39(g.surfaceGeologyProfile39({...planetInput,moon:true,liquid01})),false);
const around=(n,anchor)=>[Math.cos(n*anchor.footprintAngle),0,Math.sin(n*anchor.footprintAngle)];
// Regression: the former positive altitude multiplied by a 20..54-footprint
// clearing mask created a circular depression on a perfectly flat plateau.
for(const f of [.15,.42,.62,.83,1.15]){
 const height=dry.reliefMeters*f,sites=[{...anchor,elevationMeters:height}],datum=g.lunarBodyDatum39(dry,sites);near(datum,height);
 for(let n=0;n<=250;n++){
  const d=around(n,anchor),mask=g.surfaceGeologySettlementBlend39(...d,sites),local=g.lunarLocalDatum39(...d,datum,sites);
  near(g.lunarSignedHeightScene39(height,local,dry,1)*mask,0,1e-15);
 }
 ok(g.lunarSignedHeightScene39(height-50,datum,dry,1)<0,'signed basin');ok(g.lunarSignedHeightScene39(height+50,datum,dry,1)>0,'signed ridge');
}
const sites=[{...anchor,elevationMeters:1000},{x:0,y:0,z:1,footprintAngle:.00015,elevationMeters:1800}],rev=[...sites].reverse(),datum=g.lunarBodyDatum39(dry,sites);
eq(datum,1400);eq(g.lunarBodyDatum39(dry,rev),datum);eq(g.lunarLocalDatum39(1,0,0,datum,sites),1000);eq(g.lunarLocalDatum39(0,0,1,datum,sites),1800);eq(g.lunarLocalDatum39(0,1,0,datum,sites),datum);
for(let n=0;n<=250;n+=.1){const d=around(n,anchor),a=g.lunarLocalDatum39(...d,datum,sites),b=g.lunarLocalDatum39(...around(n+.1,anchor),datum,sites);ok(a>=1000&&a<=1400,'bounded datum');near(a,g.lunarLocalDatum39(...d,datum,rev),1e-9);ok(Math.abs(b-a)<1,'no vertical discontinuity');}
// Check the source links to both actual paths; these checks do not replace
// the delivered Three.js integration test.
const patch=fs.readFileSync(root+'infrastructure/colsurf6-native-patch.ts','utf8');
for(const key of ['lunarDryDatumEnabled39(environment.globalGeology39)','lunarBodyDatum39(worldGeology,lunarDatums39)','lunarLocalDatum39(geologyDirection.x','lunarSignedHeightScene39(global.elevationMeters','legacy&&!dryLunarDatum39','dryLunarDatum39?{...legacy,height:0}','aqua1BedHeight(aqua.level','surfaceTerrainIndices39(layout39)'])ok(patch.includes(key),key);
for(const file of ['infrastructure/colsurf6-native-patch.ts','infrastructure/surface-lunar-parity-hf2r2-39.spec.ts','scientific-body-preview/surface-lunar-orbital-39.spec.ts'])eq(transpile(fs.readFileSync(root+file,'utf8')).diagnostics.length,0);
if(before){for(const [identity,radiusEarth,gravityMps2,activity01,ice01,liquid01,volcanism01] of [['temperate',1,9.8,.4,.05,.6,.1],['desert',.6,4,.02,0,0,0],['ice',.25,2,.15,.9,0,0],['active',1.8,18,.9,0,.1,.7]]){
 const input={...planetInput,identity,radiusEarth,gravityMps2,activity01,ice01,liquid01,volcanism01},a=g.surfaceGeologyProfile39(input),b=before.surfaceGeologyProfile39(input);eq(a,b);eq(g.surfaceGeologyVisualGain39(a),before.surfaceGeologyVisualGain39(b));
 for(let i=0;i<5000;i++){const d=direction(i);eq(g.sampleSurfaceGeology39(a,...d),before.sampleSurfaceGeology39(b,...d));}
}console.log('20,000 planet samples exactly equal to HF2R1 (all fields).');}
console.log(`GENESIS 39.3-HF2R2: ${count} checks passed, ${centres} canonical impact centres. Angular/Three.js/WebGL pending.`);
